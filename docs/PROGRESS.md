# PROGRESS

**Current phase:** 2 (content system) code done. Phase 1 deploy + iPhone install still pending.
**Contract:** `beatforus.md` (kickoff prompts call it BEAT-FOR-US.md)

## Phase checklist

- [x] 0 Contract + docs skeleton
- [ ] 1 Scaffold + PWA + Cloudflare Pages deploy (code done; deploy + device install pending)
- [x] 2 Content system on placeholder fixtures (code done; device QA pending)
- [ ] 3 Supabase + auth (iPhone session spike first)
- [ ] 4 Stripe test pipeline + single-device + watermark
- [ ] 5 Video facade + offline pill
- [ ] 6 Polish / a11y / perf
- [ ] 7 Ship (ask before every paid/live action)

## Where we left off

Phase 2 complete locally. tsc, lint, build green; 43 tests pass.
Routes `/` and `/module/:slug`. Block renderer for all 8 block types over zod-validated fixtures.

## Works / stubbed

- Works: undertone / skin / face-shape quizzes (pure, tested), face map (shows saved shape), slider, prep + 10-tick checklists, shade notes, steps stepper.
- In-memory only: profile state resets on refresh until Phase 3 (by design, §4).
- Stubbed: video block is a text slot (Phase 5); face map shapes + per-shape overlays are placeholders; steps use Back/Next buttons, no swipe gesture.
- Fixtures are placeholder text only (`src/fixtures/`); dist has 0 YouTube refs.

## Next action

1. Finish Phase 1: deploy to Cloudflare Pages, install on iPhone, tick MANUAL-QA Phase 1 + 2.
2. Then Phase 3. It starts with the real-iPhone session-persistence spike (§8).

## Known bugs

None known. Untested on a real device.

## Deps pinned (exact)

react 19.3.1 · react-router 8.5.3 · zustand 5.1.0 · zod 4.6.7 · supabase-js 2.120.0 (unused yet) · vite 8.4.x · vite-plugin-pwa 2.0.0 · vitest 5.1.2 · typescript 6.0.3 · eslint 10.16.0 · typescript-eslint 8.74.0. See package.json.
Env: Node v26.13.1, npm 11.20.0.
