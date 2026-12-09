import type { KeyboardEvent } from 'react'
import type { FaceShape } from '../../types/enums'
import { PHOTO, type Zone, type ZoneShape } from './zones'

interface FaceCanvasProps {
  zones: Zone[]
  faceShape: FaceShape
  activeId: string | null
  onSelect: (id: string) => void
}

// Room above the photo for the guide switcher, so the face sits below it.
const TOP = -60

function Shape({ shape }: { shape: ZoneShape }) {
  if ('d' in shape) return <path d={shape.d} />
  const { cx, cy, rx, ry, rotate = 0 } = shape
  return <ellipse cx={cx} cy={cy} rx={rx} ry={ry} transform={`rotate(${rotate} ${cx} ${cy})`} />
}

/** The face photo with the colour-coded zones on top. Tapping a zone selects its step. */
export function FaceCanvas({ zones, faceShape, activeId, onSelect }: FaceCanvasProps) {
  function onKey(e: KeyboardEvent, id: string) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onSelect(id)
    }
  }

  return (
    <svg
      className="face-svg"
      viewBox={`0 ${TOP} ${PHOTO.width} ${PHOTO.height - TOP}`}
      preserveAspectRatio="xMidYMid slice"
      role="group"
      aria-label={`Face placement map, ${faceShape} face shape`}
    >
      <defs>
        <filter id="zone-soft" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1.4" />
        </filter>
        <linearGradient id="photo-top" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3eee9" />
          <stop offset="1" stopColor="#cdbdb2" />
        </linearGradient>
      </defs>
      <rect x="0" y={TOP} width={PHOTO.width} height={-TOP + 1} fill="url(#photo-top)" />
      <image
        href={PHOTO.src}
        x="0"
        y="0"
        width={PHOTO.width}
        height={PHOTO.height}
        preserveAspectRatio="xMidYMid slice"
      />
      {zones.map((zone) => {
        const isActive = zone.id === activeId
        const { x, lines } = zone.label
        const y = zone.label.y - (lines.length - 1) * 3.5 + 2
        return (
          <g
            key={zone.id}
            className={`face-zone zone-${zone.colour}${isActive ? ' is-active' : ''}`}
            role="button"
            tabIndex={0}
            aria-pressed={isActive}
            aria-label={`${zone.colourName} zone: ${zone.name}, ${zone.area}`}
            onClick={() => onSelect(zone.id)}
            onKeyDown={(e) => onKey(e, zone.id)}
          >
            <g className="zone-fill" filter="url(#zone-soft)">
              {zone.shapes(faceShape).map((shape, i) => (
                <Shape key={i} shape={shape} />
              ))}
            </g>
            <text className="zone-label" x={x} y={y} textAnchor="middle">
              {lines.map((line, i) => (
                <tspan key={i} x={x} dy={i === 0 ? 0 : 7}>
                  {line}
                </tspan>
              ))}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
