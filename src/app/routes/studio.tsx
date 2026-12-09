import { useState } from 'react'

/** Studio Tools tab: standalone practice tools. The big ones are placeholders for now. */
export default function Studio() {
  const [isFlipped, setIsFlipped] = useState(false)

  return (
    <main className="page">
      <header className="page-head">
        <p className="page-kicker">Studio Tools</p>
        <h1 className="page-title">Practise anytime</h1>
      </header>

      <section className="tool-card">
        <div className="tool-art tool-art-swatch" aria-hidden="true">
          <span style={{ background: '#a66b45' }} />
          <span style={{ background: '#8c6a3e' }} />
          <span style={{ background: '#7d5a52' }} />
        </div>
        <div>
          <h2>Jawline Swatch Tester</h2>
          <p>Drag Warm, Olive and Cool swatches onto a jawline and see the 15-minute oxidation.</p>
          <span className="soon">Coming soon</span>
        </div>
      </section>

      <section className="tool-card">
        <div className="tool-art tool-art-zones" aria-hidden="true">
          <span className="zone-chip zone-yellow" />
          <span className="zone-chip zone-pink" />
        </div>
        <div>
          <h2>Oil Zone Painter</h2>
          <p>Tap your oily and dry areas to build your own two-column prep order.</p>
          <span className="soon">Coming soon</span>
        </div>
      </section>

      <section className="tool-card tool-card-flip">
        <button
          type="button"
          className={`flip${isFlipped ? ' is-flipped' : ''}`}
          aria-pressed={isFlipped}
          aria-label="Splurge vs High Street: tap to flip"
          onClick={() => setIsFlipped(!isFlipped)}
        >
          <span className="flip-face flip-front">
            <span className="flip-tag">Splurge</span>
            <span className="flip-name">[Splurge product]</span>
            <span className="flip-hint">Tap to see the high-street dupe</span>
          </span>
          <span className="flip-face flip-back">
            <span className="flip-tag">High Street</span>
            <span className="flip-name">[High-street alternative]</span>
            <span className="flip-hint">Tap to flip back</span>
          </span>
        </button>
        <div>
          <h2>Splurge vs High Street</h2>
          <p>Flip a product card to find Aisha’s UK high-street alternative.</p>
          <span className="soon">Products coming soon</span>
        </div>
      </section>
    </main>
  )
}
