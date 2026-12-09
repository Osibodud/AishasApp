import { useEffect, useState } from 'react'
import {
  ChevronDownIcon,
  CompactIcon,
  DropIcon,
  FaceCircleIcon,
  SpongeIcon,
} from '../../components/icons'
import { FaceCanvas } from '../../features/studio/face-canvas'
import { StepStrip } from '../../features/studio/step-strip'
import { GUIDES, LAYERS, zonesFor, type LayerId } from '../../features/studio/zones'
import { useProfileStore } from '../../store/profile-store'
import { FACE_SHAPES, type FaceShape } from '../../types/enums'

const LAYER_ICONS = { prep: DropIcon, wet: SpongeIcon, powder: CompactIcon }

/** Guides tab: guide switcher, the interactive face canvas, and its step cards together. */
export default function Guides() {
  const savedShape = useProfileStore((s) => s.faceShape)
  // Opens on the saved face shape; picking another here only previews it.
  const [pickedShape, setFaceShape] = useState<FaceShape | null>(null)
  const faceShape = pickedShape ?? savedShape ?? 'Oval'
  const [isShapeMenuOpen, setIsShapeMenuOpen] = useState(false)
  const [layer, setLayer] = useState<LayerId>('prep')
  const [isAllLayers, setIsAllLayers] = useState(true)
  const zones = zonesFor(isAllLayers ? 'together' : layer)
  const [chosenId, setActiveId] = useState<string | null>(zones[0]?.id ?? null)
  // Keep the selection on a zone that is showing.
  const activeId = zones.some((z) => z.id === chosenId) ? chosenId : (zones[0]?.id ?? null)
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 2500)
    return () => clearTimeout(timer)
  }, [toast])

  function chooseLayer(id: LayerId) {
    setLayer(id)
    setIsAllLayers(false)
    setActiveId(zonesFor(id)[0]?.id ?? null)
  }

  function selectZone(id: string) {
    const zone = zonesFor('every').find((z) => z.id === id)
    if (zone && !isAllLayers) setLayer(zone.layer)
    setActiveId(id)
  }

  return (
    <div className="guides">
      <section className="face-stage" aria-label="Face canvas">
        <FaceCanvas zones={zones} faceShape={faceShape} activeId={activeId} onSelect={selectZone} />

        <div className="stage-top">
          <h1 className="stage-title">Guide Switcher</h1>
          <div className="guide-chips" role="group" aria-label="Guides">
            {GUIDES.map((g) => (
              <button
                key={g.id}
                type="button"
                className="guide-chip"
                aria-pressed={g.id === 'base'}
                onClick={() => !g.isReady && setToast(`${g.label} is coming soon`)}
              >
                {g.label}
              </button>
            ))}
          </div>
          <div className="shape-picker">
            <button
              type="button"
              className="shape-pill"
              aria-expanded={isShapeMenuOpen}
              aria-haspopup="true"
              onClick={() => setIsShapeMenuOpen(!isShapeMenuOpen)}
            >
              Face Shape: {faceShape}
              <ChevronDownIcon />
            </button>
            {isShapeMenuOpen && (
              <div className="shape-menu" role="group" aria-label="Face shape">
                {FACE_SHAPES.map((shape) => (
                  <button
                    key={shape}
                    type="button"
                    aria-pressed={shape === faceShape}
                    onClick={() => {
                      setFaceShape(shape)
                      setIsShapeMenuOpen(false)
                    }}
                  >
                    {shape}
                    {shape === savedShape && <span className="shape-saved"> · yours</span>}
                  </button>
                ))}
              </div>
            )}
          </div>
          {toast && (
            <p className="toast" role="status">
              {toast}
            </p>
          )}
        </div>

        <div className="layer-bar" role="group" aria-label="Layers">
          <button
            type="button"
            className="layer-btn"
            aria-label={`Face shape: ${faceShape}`}
            aria-expanded={isShapeMenuOpen}
            onClick={() => setIsShapeMenuOpen(!isShapeMenuOpen)}
          >
            <FaceCircleIcon />
          </button>
          {LAYERS.map((l) => {
            const Icon = LAYER_ICONS[l.id]
            return (
              <button
                key={l.id}
                type="button"
                className="layer-btn"
                aria-label={l.label}
                title={l.label}
                aria-pressed={!isAllLayers && layer === l.id}
                onClick={() => chooseLayer(l.id)}
              >
                <Icon />
              </button>
            )
          })}
          <button
            type="button"
            role="switch"
            className="switch"
            aria-checked={isAllLayers}
            aria-label="Show prep and wet base together"
            onClick={() => setIsAllLayers(!isAllLayers)}
          >
            <span className="switch-knob" />
          </button>
        </div>
      </section>

      <StepStrip zones={zones} activeId={activeId} onActiveChange={selectZone} />
    </div>
  )
}
