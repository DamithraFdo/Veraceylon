'use client'

import Image from 'next/image'
import Lenis from 'lenis'
import { getProductPricing } from '@/lib/pricing'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useEffect, useRef, useState } from 'react'
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  Leaf,
  Minus,
  Moon,
  Plus,
  ShoppingBag,
  Sun,
  Sparkles,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'

type Product = {
  name: string
  description: string
  image: string
  weight: string
  price: number
  note: string
  category: 'brine' | 'achcharu' | 'juice' | 'kombucha' | 'wine'
  priceIsDraft?: boolean
}

type SiteContent = {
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

type ProductShowcaseProps = { products: Product[]; content: SiteContent }
type Cart = Record<number, number>
type ColorTheme = 'light' | 'dark'

const currency = (amount: number) => `LKR ${amount.toLocaleString('en-LK')}`

function AmbientCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    let points: Array<{ x: number; y: number; radius: number; speed: number; phase: number; kind: string }> = []
    let pointCount = 0
    let width = 0
    let height = 0
    let frame = 0
    let pointerX = 0
    let pointerY = 0

    const resize = () => {
      const bounds = canvas.getBoundingClientRect()
      width = bounds.width
      height = bounds.height
      const nextPointCount = window.innerWidth < 768 ? 12 : window.innerWidth < 1024 ? 24 : 44
      if (nextPointCount !== pointCount) {
        pointCount = nextPointCount
        points = Array.from({ length: pointCount }, (_, index) => ({
          x: Math.random(),
          y: Math.random(),
          radius: index % 9 === 0 ? 2.1 : Math.random() * 1.2 + 0.35,
          speed: Math.random() * 0.00022 + 0.00008,
          phase: Math.random() * Math.PI * 2,
          kind: index % 19 === 0 ? 'blossom' : index % 11 === 0 ? 'drop' : index % 13 === 0 ? 'leaf' : 'dust',
        }))
      }
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
    }
    const onPointerMove = (event: PointerEvent) => {
      pointerX = event.clientX / window.innerWidth - 0.5
      pointerY = event.clientY / window.innerHeight - 0.5
    }
    const draw = (time: number) => {
      context.clearRect(0, 0, width, height)
      points.forEach((point, index) => {
        const drift = reduceMotion ? 0 : Math.sin(time * point.speed + point.phase) * 8
        const x = point.x * width + pointerX * (index % 4) * 5 + drift
        const y = point.y * height + pointerY * (index % 3) * 4 - drift
        context.save()
        context.translate(x, y)
        context.globalAlpha = 0.24 + (Math.sin(time * 0.0007 + point.phase) + 1) * 0.2
        context.fillStyle = point.kind === 'blossom' ? '#f5f0e3' : point.kind === 'leaf' ? '#c7c69b' : '#d4af37'
        if (point.kind === 'blossom') {
          for (let petal = 0; petal < 5; petal += 1) {
            const angle = (petal / 5) * Math.PI * 2
            context.beginPath()
            context.arc(Math.cos(angle) * point.radius, Math.sin(angle) * point.radius, point.radius * 0.8, 0, Math.PI * 2)
            context.fill()
          }
          context.fillStyle = '#d4af37'
          context.beginPath()
          context.arc(0, 0, point.radius * 0.42, 0, Math.PI * 2)
          context.fill()
        } else if (point.kind === 'leaf') {
          context.rotate(Math.sin(time * 0.0003 + point.phase) * 0.4)
          context.beginPath()
          context.ellipse(0, 0, point.radius * 2.4, point.radius, 0, 0, Math.PI * 2)
          context.fill()
          context.strokeStyle = 'rgba(244,239,226,.45)'
          context.lineWidth = 0.5
          context.beginPath()
          context.moveTo(-point.radius * 1.7, 0)
          context.lineTo(point.radius * 1.7, 0)
          context.stroke()
        } else if (point.kind === 'drop') {
          context.beginPath()
          context.moveTo(0, -point.radius * 1.5)
          context.bezierCurveTo(point.radius * 1.35, -point.radius * 0.15, point.radius * 0.95, point.radius * 1.25, 0, point.radius * 1.4)
          context.bezierCurveTo(-point.radius * 0.95, point.radius * 1.25, -point.radius * 1.35, -point.radius * 0.15, 0, -point.radius * 1.5)
          context.fill()
        } else {
          context.beginPath()
          context.arc(0, 0, point.radius, 0, Math.PI * 2)
          context.fill()
        }
        context.restore()
      })
      if (!reduceMotion) frame = window.requestAnimationFrame(draw)
    }

    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    resize()
    draw(0)
    if (reduceMotion) return () => {
      observer.disconnect()
      window.removeEventListener('pointermove', onPointerMove)
    }
    frame = window.requestAnimationFrame(draw)
    return () => {
      window.cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('pointermove', onPointerMove)
    }
  }, [])

  return <canvas ref={canvasRef} className="ambient-canvas" aria-hidden="true" />
}

export function ProductShowcase({ products, content }: ProductShowcaseProps) {
  const [active, setActive] = useState(0)
  const [activePin, setActivePin] = useState<number | null>(null)
  const [zoomed, setZoomed] = useState(false)
  const lastActivity = useRef(Date.now())
  const [cart, setCart] = useState<Cart>({})
  const [cartOpen, setCartOpen] = useState(false)
  const [theme, setTheme] = useState<ColorTheme>('light')
  const [customerInfo, setCustomerInfo] = useState({ firstName: '', lastName: '', contactNumber: '' })
  const [sendingOrder, setSendingOrder] = useState(false)
  const [orderError, setOrderError] = useState('')
  const product = products[active]
  const cartCount = Object.values(cart).reduce((sum, count) => sum + count, 0)
  const cartTotal = Object.entries(cart).reduce((sum, [index, count]) => {
    const item = products[Number(index)]
    return sum + getProductPricing(item.price, item.priceIsDraft).currentPrice * count
  }, 0)
  const cartHasDraftPrice = Object.keys(cart).some((index) => products[Number(index)]?.priceIsDraft)

  useEffect(() => {
    const systemTheme = window.matchMedia('(prefers-color-scheme: dark)')
    const savedTheme = () => document.cookie.split('; ').find((cookie) => cookie.startsWith('veracylon-theme='))?.split('=')[1]
    const applyTheme = (nextTheme: ColorTheme) => {
      document.documentElement.dataset.theme = nextTheme
      setTheme(nextTheme)
    }
    const saved = savedTheme()
    applyTheme(saved === 'dark' || saved === 'light' ? saved : systemTheme.matches ? 'dark' : 'light')

    const followSystemTheme = () => {
      if (!savedTheme()) applyTheme(systemTheme.matches ? 'dark' : 'light')
    }
    systemTheme.addEventListener('change', followSystemTheme)
    return () => systemTheme.removeEventListener('change', followSystemTheme)
  }, [])

  const toggleTheme = () => {
    const nextTheme: ColorTheme = theme === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = nextTheme
    document.cookie = `veracylon-theme=${nextTheme}; Path=/; Max-Age=31536000; SameSite=Lax`
    setTheme(nextTheme)
  }

  const markActivity = () => {
    lastActivity.current = Date.now()
  }

  const selectProduct = (index: number) => {
    markActivity()
    setActive(index)
    setZoomed(false)
  }

  useEffect(() => {
    const onActivity = () => markActivity()
    window.addEventListener('scroll', onActivity, { passive: true })
    window.addEventListener('pointerdown', onActivity, { passive: true })
    window.addEventListener('keydown', onActivity)
    const autoplay = window.setInterval(() => {
      if (products.length > 1 && Date.now() - lastActivity.current >= 30_000) {
        setActive((current) => (current + 1) % products.length)
        setZoomed(false)
      }
    }, 10_000)
    return () => {
      window.clearInterval(autoplay)
      window.removeEventListener('scroll', onActivity)
      window.removeEventListener('pointerdown', onActivity)
      window.removeEventListener('keydown', onActivity)
    }
  }, [products.length])

  useEffect(() => {
    if (!cartOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setCartOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [cartOpen])

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)
    const media = gsap.matchMedia()

    media.add(
      {
        desktop: '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
        tablet: '(min-width: 768px) and (max-width: 1023px) and (prefers-reduced-motion: no-preference)',
        mobile: '(max-width: 767px) and (prefers-reduced-motion: no-preference)',
        reduce: '(prefers-reduced-motion: reduce)',
      },
      ({ conditions }) => {
        const { desktop, tablet, mobile, reduce } = conditions as {
          desktop: boolean
          tablet: boolean
          mobile: boolean
          reduce: boolean
        }
        if (reduce) return

        const lenis = desktop || tablet
          ? new Lenis({
              autoRaf: false,
              smoothWheel: true,
              syncTouch: false,
              lerp: desktop ? 0.075 : 0.11,
              wheelMultiplier: desktop ? 0.82 : 1,
              touchMultiplier: 1,
            })
          : null
        const onLenisScroll = () => ScrollTrigger.update()
        const updateLenis = (time: number) => lenis?.raf(time * 1000)

        if (lenis) {
          lenis.on('scroll', onLenisScroll)
          gsap.ticker.add(updateLenis)
          gsap.ticker.lagSmoothing(0)
        }

        const hero = document.querySelector<HTMLElement>('.hero')
        const visual = hero?.querySelector<HTMLElement>('.hero-visual')
        const stage = hero?.querySelector<HTMLElement>('.product-stage')
        if (hero && visual && stage) {
          const storyCards = gsap.utils.toArray<HTMLElement>('.story-card', hero)
          storyCards.forEach((card) => {
            gsap.fromTo(card, { autoAlpha: 0.55, x: -18 }, {
              autoAlpha: 1,
              x: 0,
              ease: 'none',
              scrollTrigger: { trigger: card, start: 'top 82%', end: 'center 55%', scrub: 0.6 },
            })
          })

          if (desktop) {
            gsap.fromTo(stage, {
              '--scroll-tilt-y': '-6deg',
              '--scroll-rotate-z': '-2deg',
              '--scroll-scale': 0.94,
            }, {
              '--scroll-tilt-y': '6deg',
              '--scroll-rotate-z': '2deg',
              '--scroll-scale': 1.04,
              ease: 'none',
              scrollTrigger: { trigger: hero, start: 'top top+=64', end: 'bottom bottom', scrub: 1 },
            })
            gsap.to(hero.querySelectorAll('.stage-leaf, .stage-orbit'), {
              yPercent: -18,
              xPercent: 8,
              ease: 'none',
              stagger: 0.08,
              scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom bottom', scrub: 1.2 },
            })
          } else if (tablet) {
            gsap.fromTo(stage, {
              '--scroll-tilt-y': '-3deg',
              '--scroll-rotate-z': '-1deg',
              '--scroll-scale': 0.97,
            }, {
              '--scroll-tilt-y': '3deg',
              '--scroll-rotate-z': '1deg',
              '--scroll-scale': 1.02,
              ease: 'none',
              scrollTrigger: { trigger: hero, start: 'top top+=64', end: '+=100%', scrub: 1 },
            })
          } else if (mobile) {
            gsap.fromTo(stage, {
              '--scroll-y-offset': '12px',
              '--scroll-scale': 0.94,
            }, {
              '--scroll-y-offset': '-12px',
              '--scroll-scale': 1.02,
              ease: 'none',
              scrollTrigger: { trigger: visual, start: 'top 95%', end: 'bottom 10%', scrub: 0.65 },
            })
          }
        }

        return () => {
          if (lenis) {
            lenis.off('scroll', onLenisScroll)
            gsap.ticker.remove(updateLenis)
            lenis.destroy()
          }
        }
      },
    )

    return () => media.revert()
  }, [])

  const handlePointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (event.pointerType === 'touch' && event.buttons === 0) return
    const bounds = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - bounds.left) / bounds.width - 0.5
    const y = (event.clientY - bounds.top) / bounds.height - 0.5
    const touch = event.pointerType === 'touch'
    event.currentTarget.style.setProperty('--tilt-x', `${x * (touch ? 4 : 9)}deg`)
    event.currentTarget.style.setProperty('--tilt-y', `${y * (touch ? -4 : -8)}deg`)
  }

  const resetPointer = (event: React.PointerEvent<HTMLElement>) => {
    event.currentTarget.style.setProperty('--tilt-x', '0deg')
    event.currentTarget.style.setProperty('--tilt-y', '0deg')
  }

  const addToCart = (index: number) => setCart((current) => ({ ...current, [index]: (current[index] ?? 0) + 1 }))
  const changeQuantity = (index: number, amount: number) => {
    setCart((current) => {
      const next = { ...current }
      const quantity = (next[index] ?? 0) + amount
      if (quantity <= 0) delete next[index]
      else next[index] = quantity
      return next
    })
  }

  const submitOrder = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSendingOrder(true)
    setOrderError('')

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer: customerInfo,
          items: Object.entries(cart).map(([productIndex, quantity]) => ({ productIndex: Number(productIndex), quantity })),
        }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'We could not send your order. Please try again.')

      setCart({})
      setCustomerInfo({ firstName: '', lastName: '', contactNumber: '' })
      setCartOpen(false)
    } catch (error) {
      setOrderError(error instanceof Error ? error.message : 'We could not send your order. Please try again.')
    } finally {
      setSendingOrder(false)
    }
  }

  return (
    <main className="site-shell">
      <header className="topbar">
        <a className="brand" href="#experience" aria-label="Veracylon home">
          <Image src={theme === 'dark' ? 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/logogold-BMvkauDXLKq5hrCvE7KI8HI7AhDxtj.png' : 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/logogreen-Zzwq5vvJix34dP9cdsNE5DAG88Ya9Y.png'} alt="" width={40} height={40} priority className="brand-mark" />
          <span className="brand-copy"><strong>VERACEYLON<sup>®</sup></strong><small>AUTHENTIC CEYLON FOODS</small></span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <a href="#experience" className="nav-current">Interactive stage</a>
          <a href="#harvest">The harvest</a>
          <a href="#collection">Collection</a>
          <a href="#heritage">Heritage</a>
          <a href="#labs">Labs</a>
        </nav>
        <div className="header-actions">
          <button
            className={`theme-toggle ${theme === 'dark' ? 'is-dark' : ''}`}
            type="button"
            role="switch"
            aria-checked={theme === 'dark'}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            onClick={toggleTheme}
          >
            <span className="theme-toggle-track" aria-hidden="true"><span className="theme-toggle-thumb">{theme === 'dark' ? <Moon size={12} /> : <Sun size={12} />}</span></span>
          </button>
          <button className="cart-trigger" type="button" onClick={() => setCartOpen(true)} aria-label={`Open cart, ${cartCount} items`}>
            <ShoppingBag size={15} /><span>{String(cartCount).padStart(2, '0')}</span>
          </button>
          <a className="header-cta" href="#collection">Explore <ArrowUpRight size={14} /></a>
        </div>
      </header>

      <section id="experience" className="hero">
        <div className="hero-grid" aria-hidden="true" />
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line" /> SIGNATURE CEYLON COLLECTION</div>
          <h1 className="font-serif">VERA<br />CEYLON</h1>
          <p className="hero-kicker">AUTHENTIC CEYLON FOODS</p>
          <p className="hero-description">{content.heroDescription}</p>
          <div className="hero-buttons">
            <a className="button-text" href="#harvest">Explore ingredients <ArrowDown size={14} /></a>
          </div>
          <div className="origin-note"><Leaf size={16} /><span>Sri Lanka’s indigenous wild olive <small>Elaeocarpus serratus · Hand gathered</small></span></div>
        </div>

        <article className="story-card">
          <div className="story-overline"><span className="eyebrow-line" /> OUR STORY · 01</div>
          <h2>{content.storyHeading}</h2>
          <p>{content.storyCopy}</p>
          <div className="story-specs"><span><strong>BOTANICAL</strong> Elaeocarpus serratus</span><span><strong>ORIGIN</strong> {content.countryOfOrigin}</span></div>
        </article>
        <article className="story-card">
          <div className="story-overline"><span className="eyebrow-line" /> OUR PHILOSOPHY · 02</div>
          <h2>{content.philosophyHeading}</h2>
          <p>{content.philosophyCopy}</p>
          <div className="story-specs"><span><strong>MADE</strong> With care</span><span><strong>INSPIRED BY</strong> Sri Lankan food culture</span></div>
        </article>

        <div className="hero-visual" onPointerMove={handlePointerMove} onPointerLeave={resetPointer} aria-label={`Product showcase: ${product.name}`}>
          <div className="stage-coordinate coordinate-y">Y <span>01.20</span></div>
          <div className="stage-coordinate coordinate-x">X <span>00.88</span></div>
          <div className="stage-grid" aria-hidden="true" />
          <AmbientCanvas />
          <div className="stage-glow" />
          <div className="stage-orbit orbit-one" /><div className="stage-orbit orbit-two" />
          <div className="stage-leaf leaf-one"><Leaf size={21} /></div>
          <div className="stage-leaf leaf-two"><Leaf size={15} /></div>
          <div className="stage-leaf leaf-three"><Sparkles size={13} /></div>
          <div key={product.image} className={`product-stage ${['juice', 'kombucha', 'wine'].includes(product.category) ? 'is-bottle' : ''} ${zoomed ? 'is-zoomed' : ''}`}>
            <Image src={product.image} alt={`${product.name} package`} fill loading="eager" fetchPriority="high" sizes="(max-width: 700px) 70vw, 38vw" className={`product-stage-image ${['juice', 'kombucha', 'wine'].includes(product.category) ? 'is-bottle' : ''}`} />
          </div>
          <button className="stage-zoom" type="button" aria-label={zoomed ? 'Zoom out of product' : 'Zoom in on product'} aria-pressed={zoomed} onClick={() => { markActivity(); setZoomed((current) => !current) }}>
            {zoomed ? <ZoomOut size={16} /> : <ZoomIn size={16} />}<span>{zoomed ? 'ZOOM OUT' : 'ZOOM IN'}</span>
          </button>
          <button className={`stage-label label-origin ${activePin === 0 ? 'pin-active' : ''}`} type="button" aria-pressed={activePin === 0} onClick={() => setActivePin(activePin === 0 ? null : 0)}><span className="pulse-dot" /> ROOTED IN SRI LANKA</button>
          <button className={`stage-label label-brine ${activePin === 1 ? 'pin-active' : ''}`} type="button" aria-pressed={activePin === 1} onClick={() => setActivePin(activePin === 1 ? null : 1)}><span className="pulse-dot" /> {product.category === 'achcharu' ? 'SRI LANKAN SPICE' : product.category === 'juice' ? 'ISLAND-FRESH JUICE' : product.category === 'kombucha' ? 'BOTANICAL FERMENT' : product.category === 'wine' ? 'ARTISANAL WINE' : 'NATURAL BRINE'}</button>
          <button className={`stage-label label-cure ${activePin === 2 ? 'pin-active' : ''}`} type="button" aria-pressed={activePin === 2} onClick={() => setActivePin(activePin === 2 ? null : 2)}><span className="pulse-dot" /> TRADITIONAL CURE</button>
          <div className="stage-caption"><span>0{active + 1}</span> / 0{products.length} <i /> {product.note}</div>
        </div>

        <div className="collection-dock">
          <div className="dock-heading"><span>EXPLORE THE COLLECTION</span><small>HOVER OR TAP TO SWITCH</small></div>
          <div className="dock-products" role="tablist" aria-label="Choose a featured Veracylon product">
            {products.map((item, index) => (
              <button className={`dock-card ${active === index ? 'is-active' : ''}`} role="tab" aria-selected={active === index} key={item.image} onFocus={() => selectProduct(index)} onClick={() => selectProduct(index)}>
                <span className="dock-thumb"><Image src={item.image} alt="" fill sizes="54px" /></span>
                <span className="dock-copy"><strong>{item.name}</strong><small>{item.weight} · {currency(getProductPricing(item.price, item.priceIsDraft).currentPrice)}{item.priceIsDraft && ' · DRAFT'}</small></span>
              </button>
            ))}
          </div>
        </div>
        <div className="hero-foot"><span>01 — {String(products.length).padStart(2, '0')}</span><span className="foot-rule" /><span>SCROLL TO EXPLORE</span><ArrowDown size={12} /></div>
      </section>

      <section className="collection-film" aria-label="The Veracylon collection">
        <div className="collection-film-copy"><span>THE ISLAND, IN EVERY BOTTLE</span><p>From the orchard<br />to your table.</p><a href="#collection">Explore all {products.length} creations <ArrowRight size={14} /></a></div>
        <div className="collection-film-visual"><Image src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/all%20products-JXxgLPLqHUKNk0D8EZASSSx4dPTftc.jpeg" alt="The Veracylon collection of Ceylon olive preserves, juice, kombucha, and artisanal wines" fill sizes="(max-width: 700px) 100vw, 58vw" /></div>
      </section>

      <section id="harvest" className="harvest-section">
        <div className="section-overline"><span className="eyebrow-line" /> DISCOVER VERALU · ELAEOCARPUS SERRATUS</div>
        <div className="harvest-content"><div><h2>A little fruit.<br /><em>A big island story.</em></h2><p>{content.fruitDescription}</p><a className="text-link" href="#heritage">Discover our vision <ArrowRight size={14} /></a></div><div className="harvest-note"><Leaf size={22} /><span>THE GOODNESS OF VERALU</span><p>{content.goodnessCopy}</p></div></div>
      </section>

      <section id="collection" className="editions-section">
        <div className="section-title"><div><div className="section-overline"><span className="eyebrow-line" /> THE VERACEYLON COLLECTION</div><h2>{products.length} island <em>originals.</em></h2></div><p>Discover the full expression of Ceylon: traditional preserves, botanical brews, and small-batch wines.</p></div>
        <div className="edition-grid">
          {products.map((item, index) => (
            <article className="edition-card" key={item.image}>
              <button className="edition-image" type="button" onClick={() => { selectProduct(index); document.querySelector('#experience')?.scrollIntoView({ behavior: 'smooth' }) }} aria-label={`Feature ${item.name} in the interactive stage`} aria-pressed={active === index}>
                <Image src={item.image} alt={`${item.name} by Veracylon`} fill sizes="(max-width: 700px) 90vw, 24vw" />
              </button>
              <div className="edition-meta"><span>0{index + 1} / {item.category.toUpperCase()}</span><strong>{item.weight}</strong></div>
              <div className="edition-details">
                <h3>{item.name}</h3>
                <p>{item.description || item.note}</p>
                <div className="edition-bottom">
                  <div className="edition-pricing">
                    {!item.priceIsDraft && <span className="edition-discount">10% OFF</span>}
                    <div className="edition-price-values">
                      {!item.priceIsDraft && <del>{currency(getProductPricing(item.price).compareAtPrice ?? item.price)}</del>}
                      <strong>{currency(getProductPricing(item.price, item.priceIsDraft).currentPrice)}</strong>
                    </div>
                    {item.priceIsDraft && <small className="draft-price">DRAFT PRICE</small>}
                  </div>
                  <button type="button" onClick={() => addToCart(index)} aria-label={`Add ${item.name} to cart`}><Plus size={15} /><span>ADD TO CART</span></button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="heritage" className="heritage-section"><div className="heritage-mark">V</div><div><div className="section-overline"><span className="eyebrow-line" /> OUR VISION</div><h2>{content.visionHeading}</h2><p>{content.visionCopy}</p><a className="text-link" href="#labs">Connect with Veracylon <ArrowRight size={14} /></a></div><div className="heritage-stamp">AUTHENTIC<br />CEYLON<br /><span>✳</span><br />FOODS</div></section>

      <section id="labs" className="labs-section"><div><div className="section-overline"><span className="eyebrow-line" /> CONTACT US · COUNTRY OF ORIGIN: {content.countryOfOrigin}</div><h2>Let&apos;s connect.<br /><em>From Ceylon to you.</em></h2></div><div className="labs-info"><span>{content.contactCompany}</span><p>{content.contactAddress}<br />Telephone / WhatsApp: {content.contactPhone}</p><a href="https://wa.me/94716507322" target="_blank" rel="noreferrer">Contact us on WhatsApp <ArrowUpRight size={13} /></a></div></section>

      <footer className="footer"><a href="#experience">VERACEYLON<sup>®</sup></a><span>AUTHENTIC CEYLON FOODS</span><span>Made with care in Sri Lanka</span><a href="#experience" className="back-top">BACK TO TOP ↑</a></footer>

      {cartOpen && <div className="cart-layer" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setCartOpen(false) }}>
        <aside className="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title">
          <div className="cart-header"><div><span className="cart-overline">YOUR ISLAND SELECTION</span><h2 id="cart-title">Your cart <span>({cartCount})</span></h2></div><button className="cart-close" type="button" onClick={() => setCartOpen(false)} aria-label="Close cart"><X size={20} /></button></div>
          {cartCount === 0 ? <div className="cart-empty"><ShoppingBag size={28} /><h3>A little room for Ceylon?</h3><p>Your collection is waiting to be discovered.</p><button type="button" onClick={() => setCartOpen(false)}>Explore the collection <ArrowRight size={14} /></button></div> : <>
            <div className="cart-items">{Object.entries(cart).map(([key, quantity]) => {
              const index = Number(key)
              const item = products[index]
              const pricing = getProductPricing(item.price, item.priceIsDraft)
              return <div className="cart-item" key={key}><div className="cart-item-thumb"><Image src={item.image} alt="" fill sizes="68px" /></div><div className="cart-item-info"><strong>{item.name}</strong><small>{item.weight} · {pricing.compareAtPrice && <del>{currency(pricing.compareAtPrice)} · </del>}{currency(pricing.currentPrice)}{item.priceIsDraft && <b className="draft-price">DRAFT PRICE</b>}</small><div className="quantity-control"><button type="button" onClick={() => changeQuantity(index, -1)} aria-label={`Remove one ${item.name}`}><Minus size={12} /></button><span>{quantity}</span><button type="button" onClick={() => changeQuantity(index, 1)} aria-label={`Add one ${item.name}`}><Plus size={12} /></button></div></div><strong className="cart-line-total">{currency(pricing.currentPrice * quantity)}</strong></div>
            })}</div>
            <div className="cart-total"><span>SUBTOTAL{cartHasDraftPrice && <small className="draft-price">DRAFT ESTIMATE</small>}</span><strong>{currency(cartTotal)}</strong></div>
            <p className="cart-note">Share your details and our team will receive your order by WhatsApp. Shipping can be confirmed with you directly.{cartHasDraftPrice && ' Draft prices are for preview only; these items cannot be ordered until final prices are published.'}</p>
            <form className="cart-checkout-form" onSubmit={submitOrder}>
              <label>First name<input autoComplete="given-name" maxLength={60} required value={customerInfo.firstName} onChange={(event) => setCustomerInfo((current) => ({ ...current, firstName: event.target.value }))} /></label>
              <label>Last name<input autoComplete="family-name" maxLength={60} required value={customerInfo.lastName} onChange={(event) => setCustomerInfo((current) => ({ ...current, lastName: event.target.value }))} /></label>
              <label className="contact-field">Contact number<input type="tel" autoComplete="tel" maxLength={24} pattern="[+]?[0-9\\s()\\-]{7,24}" required value={customerInfo.contactNumber} onChange={(event) => setCustomerInfo((current) => ({ ...current, contactNumber: event.target.value }))} /></label>
              {orderError && <p className="order-error" role="alert">{orderError}</p>}
              <button className="cart-continue" type="submit" disabled={sendingOrder || cartHasDraftPrice}>{sendingOrder ? 'Sending order…' : 'Send order via WhatsApp'} <ArrowRight size={15} /></button>
            </form>
          </>}
        </aside>
      </div>}
    </main>
  )
}
