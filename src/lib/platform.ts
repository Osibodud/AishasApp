export interface A2hsInput {
  userAgent: string
  isStandalone: boolean
  isDismissed: boolean
}

export type A2hsKind = 'ios' | 'android'

/** Phones and tablets only; desktop browsers get no banner. (iPadOS can report a desktop UA; knowingly ignored.) */
export function a2hsKind(userAgent: string): A2hsKind | null {
  if (/iPhone|iPad|iPod/.test(userAgent)) return 'ios'
  if (/Android/.test(userAgent)) return 'android'
  return null
}

export function shouldShowA2hs({ userAgent, isStandalone, isDismissed }: A2hsInput): boolean {
  return a2hsKind(userAgent) !== null && !isStandalone && !isDismissed
}
