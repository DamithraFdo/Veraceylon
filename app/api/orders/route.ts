import { NextResponse } from 'next/server'
import { cms } from '@/lib/cms'
import { getProductPricing } from '@/lib/pricing'

type ProductEntry = {
  title: string
  data: {
    status: string
    weight: string
    price: number
    order: number
    priceIsDraft?: boolean
  }
}

type OrderRequest = {
  customer?: {
    firstName?: unknown
    lastName?: unknown
    contactNumber?: unknown
  }
  items?: Array<{
    productIndex?: unknown
    quantity?: unknown
  }>
}

const cleanText = (value: unknown, maxLength: number) =>
  typeof value === 'string' ? value.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, maxLength) : ''

export async function POST(request: Request) {
  const apiKey = process.env.CALLMEBOT_API_KEY?.trim() || ''
  if (!apiKey) {
    return NextResponse.json({ error: 'Order messaging is not configured yet. Please contact us directly.' }, { status: 503 })
  }

  let body: OrderRequest
  try {
    body = (await request.json()) as OrderRequest
  } catch {
    return NextResponse.json({ error: 'Invalid order details.' }, { status: 400 })
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return NextResponse.json({ error: 'Invalid order details.' }, { status: 400 })
  }

  const firstName = cleanText(body.customer?.firstName, 60)
  const lastName = cleanText(body.customer?.lastName, 60)
  const contactNumber = cleanText(body.customer?.contactNumber, 24)
  const items = body.items

  if (!firstName || !lastName || !/^\+?[\d\s()-]{7,24}$/.test(contactNumber)) {
    return NextResponse.json({ error: 'Enter your name and a valid contact number.' }, { status: 400 })
  }
  if (!Array.isArray(items) || items.length < 1 || items.length > 8) {
    return NextResponse.json({ error: 'Your cart is empty or contains too many different items.' }, { status: 400 })
  }

  const quantities = new Map<number, number>()
  for (const item of items) {
    if (!item || typeof item !== 'object') {
      return NextResponse.json({ error: 'One or more cart items are invalid.' }, { status: 400 })
    }
    const index = item.productIndex
    const quantity = item.quantity
    if (!Number.isInteger(index) || typeof index !== 'number' || index < 0 || index >= 8 ||
        !Number.isInteger(quantity) || typeof quantity !== 'number' || quantity < 1 || quantity > 20 || quantities.has(index)) {
      return NextResponse.json({ error: 'One or more cart quantities are invalid.' }, { status: 400 })
    }
    quantities.set(index, quantity)
  }

  try {
    const entries = (await cms.getEntries('products')) as unknown as ProductEntry[]
    const products = entries
      .filter((entry) => entry.data.status === 'published')
      .sort((first, second) => first.data.order - second.data.order)
    if ([...quantities.keys()].some((index) => !products[index])) {
      return NextResponse.json({ error: 'A product in your cart is no longer available.' }, { status: 409 })
    }
    if ([...quantities.keys()].some((index) => products[index].data.priceIsDraft)) {
      return NextResponse.json({ error: 'Draft prices cannot be used for orders. Please check back once final prices are published.' }, { status: 409 })
    }

    const orderLines = [...quantities.entries()].map(([index, quantity]) => {
      const product = products[index]
      const { currentPrice } = getProductPricing(product.data.price)
      return `${product.title} (${product.data.weight}) × ${quantity} — LKR ${(currentPrice * quantity).toLocaleString('en-LK')} (10% off)`
    })
    const total = [...quantities.entries()].reduce((sum, [index, quantity]) => {
      const { currentPrice } = getProductPricing(products[index].data.price)
      return sum + currentPrice * quantity
    }, 0)
    const message = [
      'New Veracylon order',
      `Customer: ${firstName} ${lastName}`,
      `Contact: ${contactNumber}`,
      ...orderLines,
      `Subtotal: LKR ${total.toLocaleString('en-LK')}`,
    ].join('\n')

    const query = new URLSearchParams({
      phone: '94716507322',
      text: message,
      apikey: apiKey,
    })
    const response = await fetch(`https://api.callmebot.com/whatsapp.php?${query.toString()}`, {
      method: 'GET',
      signal: AbortSignal.timeout(12_000),
      cache: 'no-store',
    })
    const responseText = (await response.text()).replace(/\s+/g, ' ').trim().slice(0, 1000)
    const invalidApiKey = /api\s*key.{0,40}(invalid|not valid|unauthori[sz]ed)|(?:invalid|not valid).{0,30}api\s*key/i.test(responseText)
    const rateLimited = /rate.?limit|message limit|quota|too many messages|maximum messages/i.test(responseText)
    const providerRejected = /\b(error|invalid|failed|failure|not authorized|limit reached|quota)\b/i.test(responseText)

    if (!response.ok || invalidApiKey || rateLimited || providerRejected) {
      const error = invalidApiKey
        ? 'CallMeBot rejected the API key. Check that CALLMEBOT_API_KEY contains the active key in your Vercel project settings.'
        : rateLimited
          ? 'CallMeBot has reached its message limit. Please try again later.'
          : 'CallMeBot could not accept the order message. Please try again.'
      return NextResponse.json({ error }, { status: 502 })
    }

    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'We could not send your order. Please try again.' }, { status: 502 })
  }
}
