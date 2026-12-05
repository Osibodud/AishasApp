# PROGRESS

**Current phase:** 1 (scaffold) — code done, awaiting deploy + iPhone install check
**Contract:** `beatforus.md` (kickoff prompts call it BEAT-FOR-US.md)

## Phase checklist

- [x] 0 Contract + docs skeleton
- [ ] 1 Scaffold + PWA + Cloudflare Pages deploy (code done; deploy + device install pending)
- [ ] 2 Content system on placeholder fixtures
- [ ] 3 Supabase + auth (iPhone session spike first)
- [ ] 4 Stripe test pipeline + single-device + watermark
- [ ] 5 Video facade + offline pill
- [ ] 6 Polish / a11y / perf
- [ ] 7 Ship (ask before every paid/live action)

## Where we left off

Phase 1 scaffold complete locally: tsc, lint, build green; vitest has no tests yet (passes via `--passWithNoTests`).
Router skeleton (home + 404), tokens.css, PWA manifest + shell-only SW (update prompt), placeholder PNG icons.

## Works / stubbed

- Works: dev/build, router, PWA precache, update prompt.
- Stubbed: icons are solid-colour placeholders; home page is placeholder text.
- Not done: Cloudflare Pages deploy (needs your Cloudflare login), iPhone install test.

## Next action

Deploy to Cloudflare Pages (`npx wrangler login` then `npx wrangler pages deploy dist`, or connect the Git repo), open on iPhone, run Phase 1 ticks in MANUAL-QA.md. Then Phase 2.

## Known bugs

None known. Untested on device.

## Deps pinned (exact)

react 19.3.1 · react-router 8.5.3 · zustand 5.1.0 · zod 4.6.7 · supabase-js 2.120.0 · vite 8.4.x · vite-plugin-pwa 2.0.0 · vitest 5.1.2 · typescript 6.0.3 · eslint 10.16.0 · typescript-eslint 8.74.0 (see package.json).
Env: Node v26.13.1, npm 11.20.0.
