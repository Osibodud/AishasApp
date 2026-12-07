export interface A2hsInput {
  userAgent: string
  isStandalone: boolean
  isDismissed: boolean
}

/** iPhone/iPad Safari tab only. (iPadOS can report a desktop UA; that case is knowingly ignored.) */
export function shouldShowA2hs({ userAgent, isStandalone, isDismissed }: A2hsInput): boolean {
  const isIos = /iPhone|iPad|iPod/.test(userAgent)
  return isIos && !isStandalone && !isDismissed
}
