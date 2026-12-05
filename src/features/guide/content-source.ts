import { PLACEHOLDER_MODULES } from '../../fixtures/placeholder-modules'
import { parseModules, type GuideModule } from '../../lib/validation'

let cache: GuideModule[] | null = null

/** Parse once and reuse (the renderer relies on stable block references). Phase 3 swaps this for an RLS fetch. */
export function getModules(): GuideModule[] {
  cache ??= parseModules(PLACEHOLDER_MODULES)
  return cache
}
