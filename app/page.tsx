import { ProductShowcase } from '@/components/product-showcase'
import { cms } from '@/lib/cms'

type ProductEntry = {
  title: string
  description: string
  data: {
    status: string
    productImage: string
    weight: string
    price: number
    order: number
    note: string
    category: 'brine' | 'achcharu' | 'juice' | 'kombucha' | 'wine'
    priceIsDraft?: boolean
  }
}

type SiteEntry = {
  data: {
    status: string
    heroDescription: string
    storyHeading: string
    storyCopy: string
    philosophyHeading: string
    philosophyCopy: string
    fruitDescription: string
    goodnessCopy: string
    visionHeading: string
    visionCopy: string
    contactCompany: string
    contactAddress: string
    contactPhone: string
    countryOfOrigin: string
  }
}

export default async function Page() {
  const [productEntries, siteEntries] = await Promise.all([
    cms.getEntries('products'),
    cms.getEntries('site'),
  ])
  const entries = productEntries as unknown as ProductEntry[]
  const site = (siteEntries as unknown as SiteEntry[]).find((entry) => entry.data.status === 'published')
  const products = entries
    .filter((entry) => entry.data.status === 'published')
    .sort((first, second) => first.data.order - second.data.order)
    .map((entry) => ({
      name: entry.title,
      description: entry.description,
      image: entry.data.productImage,
      weight: entry.data.weight,
      price: entry.data.price,
      note: entry.data.note,
      category: entry.data.category,
      priceIsDraft: entry.data.priceIsDraft,
    }))

  if (!site) throw new Error('Publish a Website Information entry in the CMS to render the homepage.')

  return <ProductShowcase products={products} content={site.data} />
}
