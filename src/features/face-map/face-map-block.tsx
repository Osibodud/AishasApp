import { useState } from 'react'
import type { FaceZoneId } from '../../types/enums'
import type { BlockOf } from '../../lib/validation'
import { useProfileStore } from '../../store/profile-store'

interface Ellipse {
  cx: number
  cy: number
  rx: number
  ry: number
}

// Placeholder geometry; a real illustration swaps these shapes later.
const ZONE_SHAPES: Record<FaceZoneId, Ellipse[]> = {
  forehead: [{ cx: 100, cy: 68, rx: 48, ry: 22 }],
  'under-eye': [
    { cx: 72, cy: 120, rx: 20, ry: 8 },
    { cx: 128, cy: 120, rx: 20, ry: 8 },
  ],
  cheeks: [
    { cx: 62, cy: 155, rx: 22, ry: 20 },
    { cx: 138, cy: 155, rx: 22, ry: 20 },
  ],
  nose: [{ cx: 100, cy: 150, rx: 12, ry: 30 }],
  jaw: [
    { cx: 65, cy: 205, rx: 18, ry: 14 },
    { cx: 135, cy: 205, rx: 18, ry: 14 },
  ],
  chin: [{ cx: 100, cy: 225, rx: 22, ry: 12 }],
}

export function FaceMapBlock({ block }: { block: BlockOf<'faceMap'> }) {
  const faceShape = useProfileStore((s) => s.faceShape)
  const [active, setActive] = useState<FaceZoneId | null>(null)
  const activeZone = block.zones.find((z) => z.id === active)

  return (
    <section className="card">
      <p className="guide-text">
        {faceShape
          ? `Your saved face shape: ${faceShape}`
          : 'Take the face shape finder to see your shape here.'}
      </p>
      {/* Shape-specific overlay slot: filled with real artwork later. */}
      <svg viewBox="0 0 200 260" className="face-map" aria-hidden="true">
        <ellipse cx="100" cy="135" rx="70" ry="110" className="face-outline" />
        {block.zones.map((zone) =>
          ZONE_SHAPES[zone.id].map((shape, i) => (
            <ellipse
              key={`${zone.id}-${i}`}
              {...shape}
              className={zone.id === active ? 'zone zone-active' : 'zone'}
              onClick={() => setActive(zone.id)}
            />
          )),
        )}
      </svg>
      <div className="row wrap">
        {block.zones.map((zone) => (
          <button
            key={zone.id}
            type="button"
            aria-pressed={zone.id === active}
            onClick={() => setActive(zone.id)}
          >
            {zone.label}
          </button>
        ))}
      </div>
      {activeZone && (
        <div role="status" className="guide-text">
          <h3>{activeZone.label}</h3>
          <p>{activeZone.note}</p>
        </div>
      )}
    </section>
  )
}
