import type { FaceShape } from '../../types/enums'

/**
 * Aisha's colour-coded placement zones, drawn over the face photo.
 * Coordinates are in the photo's own units (200 x 236, see public/aisha-face.webp), so the
 * zones stay on the face at any screen size. Names and colours are the UI's colour code;
 * the teaching text for each step comes from the guide content, not from here.
 */

export const LAYERS = [
  { id: 'prep', label: 'Prep' },
  { id: 'wet', label: 'Wet Base' },
  { id: 'powder', label: 'Powder Set' },
] as const
export type LayerId = (typeof LAYERS)[number]['id']

export type ZoneColour = 'pink' | 'yellow' | 'orange' | 'purple' | 'blue'

export type ZoneShape =
  { d: string } | { cx: number; cy: number; rx: number; ry: number; rotate?: number }

export interface Zone {
  id: string
  layer: LayerId
  colour: ZoneColour
  colourName: string
  name: string
  area: string
  label: { x: number; y: number; lines: string[] }
  shapes: (faceShape: FaceShape) => ZoneShape[]
}

export const PHOTO = { src: '/aisha-face.webp', width: 200, height: 236 }

const UNDER_EYES: ZoneShape[] = [
  { d: 'M60 104 C70 99 92 99 100 104 C98 114 86 120 76 118 C66 116 60 110 60 104Z' },
  { d: 'M126 106 C134 101 156 101 163 106 C161 116 149 121 141 119 C131 117 126 112 126 106Z' },
]

const HOLLOWS: ZoneShape[] = [
  { d: 'M38 112 C52 110 66 122 66 138 C66 156 52 166 42 160 C32 152 28 128 38 112Z' },
  { d: 'M156 112 C162 122 162 150 152 160 C142 166 132 156 132 140 C132 124 142 112 156 112Z' },
]
const TEMPLES: ZoneShape[] = [
  { cx: 45, cy: 70, rx: 7, ry: 15, rotate: 10 },
  { cx: 160, cy: 70, rx: 7, ry: 15, rotate: -10 },
]
const JAW_CORNERS: ZoneShape[] = [
  { cx: 50, cy: 184, rx: 13, ry: 7, rotate: 38 },
  { cx: 152, cy: 182, rx: 12, ry: 7, rotate: -38 },
]

/** Where the cream bronzer sculpts, by face shape. */
const BRONZER: Record<FaceShape, ZoneShape[]> = {
  Oval: HOLLOWS,
  Heart: [...HOLLOWS, ...TEMPLES],
  Round: [
    { cx: 38, cy: 138, rx: 9, ry: 28, rotate: -6 },
    { cx: 156, cy: 138, rx: 9, ry: 28, rotate: 6 },
  ],
  Square: [...HOLLOWS, ...JAW_CORNERS],
  Long: [...HOLLOWS, { cx: 105, cy: 22, rx: 42, ry: 7 }, { cx: 115, cy: 207, rx: 22, ry: 6 }],
  Diamond: [...TEMPLES, ...JAW_CORNERS],
}

export const ZONES: Zone[] = [
  {
    id: 'prep-pink',
    layer: 'prep',
    colour: 'pink',
    colourName: 'Pink',
    name: 'Moisture Repair Balm',
    area: 'Drier areas',
    label: { x: 105, y: 40, lines: ['Prep:', 'Pink Zone'] },
    shapes: () => [
      {
        d: 'M58 40 C68 22 142 20 152 38 C158 52 140 62 122 64 C114 66 110 78 105 78 C100 78 96 66 88 64 C68 62 52 54 58 40Z',
      },
      { cx: 50, cy: 58, rx: 13, ry: 12, rotate: -20 },
    ],
  },
  {
    id: 'prep-yellow',
    layer: 'prep',
    colour: 'yellow',
    colourName: 'Yellow',
    name: 'Blurring Balm',
    area: 'Oily areas',
    label: { x: 148, y: 52, lines: ['Oil', 'Control'] },
    shapes: () => [{ cx: 148, cy: 53, rx: 13, ry: 15, rotate: 15 }],
  },
  {
    id: 'wet-orange',
    layer: 'wet',
    colour: 'orange',
    colourName: 'Orange',
    name: 'Foundation',
    area: 'Centre of the face, blended out',
    label: { x: 113, y: 120, lines: ['Foundation'] },
    shapes: () => [
      {
        d: 'M104 80 C110 76 118 77 121 84 L126 118 C129 128 121 134 112 133 C103 133 97 127 100 118 Z',
      },
    ],
  },
  {
    id: 'wet-purple',
    layer: 'wet',
    colour: 'purple',
    colourName: 'Purple',
    name: 'Cream Bronzer',
    area: 'Sculpts your face shape',
    label: { x: 48, y: 134, lines: ['Cream', 'Bronzer'] },
    shapes: (faceShape) => BRONZER[faceShape],
  },
  {
    id: 'wet-blue',
    layer: 'wet',
    colour: 'blue',
    colourName: 'Blue',
    name: 'Brightening Concealer',
    area: 'Under the eyes',
    label: { x: 80, y: 111, lines: ['Brightening'] },
    shapes: () => UNDER_EYES,
  },
  {
    id: 'powder-yellow',
    layer: 'powder',
    colour: 'yellow',
    colourName: 'Yellow',
    name: 'Setting Powder',
    area: 'Under-eyes and T-zone',
    label: { x: 105, y: 54, lines: ['Set &', 'Control'] },
    shapes: () => [
      ...UNDER_EYES,
      { cx: 105, cy: 52, rx: 22, ry: 11 },
      { cx: 115, cy: 196, rx: 14, ry: 7 },
    ],
  },
]

/** 'together' is prep and wet base on one face; powder sits on top of those, so it shows alone. */
export function zonesFor(layer: LayerId | 'together' | 'every'): Zone[] {
  if (layer === 'every') return ZONES
  if (layer === 'together') return ZONES.filter((z) => z.layer !== 'powder')
  return ZONES.filter((z) => z.layer === layer)
}

export const GUIDES = [
  { id: 'base', label: 'Base & Placement', isReady: true },
  { id: 'eyeshadow', label: 'Eyeshadow', isReady: false },
  { id: 'everyday', label: 'Everyday Beat', isReady: false },
] as const
