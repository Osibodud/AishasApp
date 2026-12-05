import { z } from 'zod'
import { FACE_SHAPES, FACE_ZONE_IDS, SKIN_TYPES, UNDERTONES } from '../types/enums'

const optionalTitle = z.string().optional()

const quizSchema = <const K extends string, const V extends readonly [string, ...string[]]>(
  kind: K,
  values: V,
) =>
  z.object({
    type: z.literal('quiz'),
    kind: z.literal(kind),
    title: optionalTitle,
    questions: z
      .array(
        z.object({
          prompt: z.string(),
          options: z.array(z.object({ label: z.string(), value: z.enum(values) })).min(2),
        }),
      )
      .min(1),
  })

const contentBlockSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('text'), title: optionalTitle, body: z.string() }),
  z.object({
    type: z.literal('steps'),
    title: optionalTitle,
    steps: z.array(z.object({ title: z.string(), body: z.string() })).min(1),
  }),
  z.discriminatedUnion('kind', [
    quizSchema('undertone', UNDERTONES),
    quizSchema('skinType', SKIN_TYPES),
    quizSchema('faceShape', FACE_SHAPES),
  ]),
  // Video blocks carry a key only; the YouTube ID is fetched from the DB (Phase 5).
  z.object({ type: z.literal('video'), key: z.string() }),
  z.object({
    type: z.literal('faceMap'),
    zones: z
      .array(z.object({ id: z.enum(FACE_ZONE_IDS), label: z.string(), note: z.string() }))
      .min(1),
  }),
  z.object({
    type: z.literal('checklist'),
    title: optionalTitle,
    store: z.enum(['checklist', 'prep']).default('checklist'),
    items: z.array(z.object({ id: z.string(), label: z.string() })).min(1),
  }),
  z.object({ type: z.literal('shadeNotes'), title: optionalTitle }),
  z.object({
    type: z.literal('slider'),
    title: optionalTitle,
    wrongLabel: z.string(),
    rightLabel: z.string(),
    wrongText: z.string(),
    rightText: z.string(),
  }),
])

export type ContentBlock = z.infer<typeof contentBlockSchema>
export type BlockOf<T extends ContentBlock['type']> = Extract<ContentBlock, { type: T }>

const KNOWN_TYPES: ReadonlySet<string> = new Set([
  'text',
  'steps',
  'quiz',
  'video',
  'faceMap',
  'checklist',
  'shadeNotes',
  'slider',
])

export type Logger = (message: string) => void
const defaultLog: Logger = (message) => console.warn(message)

/** Never throws: corrupt or unknown blocks are skipped and logged so one bad block can't crash a module. */
export function parseBlocks(raw: unknown, log: Logger = defaultLog): ContentBlock[] {
  if (!Array.isArray(raw)) {
    log('content: body is not an array, rendering nothing')
    return []
  }
  const blocks: ContentBlock[] = []
  raw.forEach((item: unknown, index) => {
    const type =
      typeof item === 'object' && item !== null && 'type' in item
        ? (item as { type: unknown }).type
        : undefined
    if (typeof type !== 'string' || !KNOWN_TYPES.has(type)) {
      log(`content: skipped block ${index}, unknown type`)
      return
    }
    const parsed = contentBlockSchema.safeParse(item)
    if (parsed.success) blocks.push(parsed.data)
    else
      log(
        `content: skipped corrupt "${type}" block ${index}: ${parsed.error.issues[0]?.message ?? 'invalid'}`,
      )
  })
  return blocks
}

const moduleRowSchema = z.object({
  slug: z.string(),
  title: z.string(),
  sort_order: z.number(),
  body: z.unknown(),
})

export interface GuideModule {
  slug: string
  title: string
  sortOrder: number
  blocks: ContentBlock[]
}

export function parseModule(raw: unknown, log: Logger = defaultLog): GuideModule | null {
  const row = moduleRowSchema.safeParse(raw)
  if (!row.success) {
    log('content: skipped module with invalid row shape')
    return null
  }
  const { slug, title, sort_order, body } = row.data
  return { slug, title, sortOrder: sort_order, blocks: parseBlocks(body, log) }
}

export function parseModules(raw: unknown, log: Logger = defaultLog): GuideModule[] {
  if (!Array.isArray(raw)) return []
  return raw
    .map((row: unknown) => parseModule(row, log))
    .filter((m): m is GuideModule => m !== null)
    .sort((a, b) => a.sortOrder - b.sortOrder)
}
