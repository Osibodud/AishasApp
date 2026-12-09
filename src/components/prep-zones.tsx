import { useEffect, useRef, useState } from 'react'
import './id-card-carousel.css' // the dots below reuse the Face Card's .idc-dots styles
import './prep-zones.css'

interface ZoneLayer {
  id: string
  src: string
}
interface ZoneSlide {
  id: string
  title: string
  note: string
  layers: ZoneLayer[]
  /** A finished picture (face with the zone painted on it). The layer images then only shape the sheen. */
  photo?: string
  /** Small emoji-sized icons beside the title. */
  icons?: string[]
}

const FACE = '/zones/face.webp'
const WATER = { id: 'moisture', src: '/zones/moisture.webp' }
const OIL = { id: 'oil', src: '/zones/oil.webp' }

const PREP_SLIDES: ZoneSlide[] = [
  {
    id: 'moisture',
    title: 'Moisture zones',
    note: 'Baby blue: water-based moisturiser all over the face (and a moisture-locking balm, if you use one).',
    layers: [WATER],
    icons: ['/zones/icon-water.webp'],
  },
  {
    id: 'oil',
    title: 'Oil zones',
    note: 'Yellow: oil-controlling primer, only on the oily zones. Forehead, lid space, nose and chin for Aisha.',
    layers: [OIL],
    icons: ['/zones/icon-oil.webp'],
  },
  {
    id: 'both',
    title: 'Combined',
    note: 'Hydrate everywhere, then control oil only where it shows up.',
    layers: [WATER, OIL],
  },
]

const FOUNDATION = { id: 'foundation', src: '/zones/zone-foundation-mask.webp' }
const BRONZER = { id: 'bronzer', src: '/zones/zone-bronzer-mask.webp' }
const CONCEALER = { id: 'concealer', src: '/zones/zone-concealer-mask.webp' }

const PLACEMENT_SLIDES: ZoneSlide[] = [
  {
    id: 'foundation',
    title: '1. Foundation',
    note: 'Orange: foundation goes where shown, then blend it out.',
    photo: '/zones/zone-foundation.webp',
    layers: [FOUNDATION],
  },
  {
    id: 'bronzer',
    title: '2. Cream bronzer',
    note: 'Purple: cream bronzer sculpts your face shape. Where it goes shifts with your face shape.',
    photo: '/zones/zone-bronzer.webp',
    layers: [BRONZER],
  },
  {
    id: 'concealer',
    title: '3. Concealer',
    note: 'Pink: brightening concealer on the areas you want lifted.',
    photo: '/zones/zone-concealer.webp',
    layers: [CONCEALER],
  },
]

/** Module 1: Aisha's moisture (baby blue) and oil-control (yellow) zones. */
export function PrepZones() {
  return <ZoneSlides slides={PREP_SLIDES} label="Moisture and oil zones" />
}

/** Module 3: where the wet products go, in order. */
export function PlacementZones() {
  return <ZoneSlides slides={PLACEMENT_SLIDES} label="Wet product placement" aspect="4 / 5" />
}

/**
 * Aisha's face with colour-coded zones. Swipe, or tap the dots, to move between views. The zones
 * carry a soft satin sweep of light.
 */
function ZoneSlides({
  slides,
  label,
  aspect = '900 / 822',
}: {
  slides: ZoneSlide[]
  label: string
  aspect?: string
}) {
  const track = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const el = track.current
    if (!el) return
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const i = Math.round(el.scrollLeft / (el.clientWidth || 1))
        setActive(Math.min(slides.length - 1, Math.max(0, i)))
      })
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      el.removeEventListener('scroll', onScroll)
    }
  }, [])

  const go = (i: number) => {
    const el = track.current
    if (el) el.scrollTo({ left: i * el.clientWidth, behavior: 'smooth' })
  }

  return (
    <div className="pz" style={{ ['--pz-aspect' as string]: aspect }}>
      <div className="pz-track" ref={track} role="group" aria-roledescription="carousel" aria-label={label}>
        {slides.map((s, i) => (
          <figure key={s.id} className={`pz-slide${active === i ? ' is-active' : ''}`} aria-label={s.title}>
            <div className="pz-face">
              <img className="pz-img" src={s.photo ?? FACE} alt="" draggable={false} />
              {s.layers.map((l) => (
                <span key={l.id} className={`pz-layer pz-${l.id}`} style={{ ['--pz-src' as string]: `url(${l.src})` }}>
                  {!s.photo && <img className="pz-img" src={l.src} alt="" draggable={false} />}
                  <span className="pz-sheen" />
                </span>
              ))}
            </div>
            <figcaption>
              <strong>
                {s.icons?.map((src) => (
                  <img key={src} className="pz-ico" src={src} alt="" draggable={false} />
                ))}
                {s.title}
              </strong>
              <span>{s.note}</span>
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="idc-dots" role="tablist" aria-label="Choose a view">
        {slides.map((s, i) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={active === i}
            aria-label={s.title}
            className={active === i ? 'is-on' : undefined}
            onClick={() => go(i)}
          />
        ))}
      </div>
    </div>
  )
}
