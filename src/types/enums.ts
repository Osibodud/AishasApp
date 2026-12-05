export const UNDERTONES = ['Warm', 'Cool', 'Neutral', 'Olive'] as const
export type Undertone = (typeof UNDERTONES)[number]

export const SKIN_TYPES = ['Dry', 'Oily', 'Combination', 'Normal'] as const
export type SkinType = (typeof SKIN_TYPES)[number]

export const FACE_SHAPES = ['Round', 'Square', 'Heart', 'Oval', 'Long', 'Diamond'] as const
export type FaceShape = (typeof FACE_SHAPES)[number]

export const FACE_ZONE_IDS = ['forehead', 'under-eye', 'cheeks', 'nose', 'jaw', 'chin'] as const
export type FaceZoneId = (typeof FACE_ZONE_IDS)[number]
