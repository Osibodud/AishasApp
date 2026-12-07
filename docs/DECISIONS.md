# DECISIONS

Format: decision · why · alternatives rejected (≤6 lines each).

## D1 — Stack locked

Vite + React + TS strict SPA, Zustand, zod, Cloudflare Pages, Supabase, Stripe Payment Link.
Why: free tiers, no native code, installable PWA. Rejected: Next.js/SSR, Expo/native, Tailwind/UI kits.

## D2 — OTP-only inline login

Why: Google/magic links redirect and break iOS standalone mode. Rejected: social login, passwords.

## D3 — Shell-only service-worker caching

Why: protected content must never be cached. Rejected: caching Supabase responses.

## D4 — Two free Supabase projects (dev + prod)

Why: safe migrations/testing. Cost: keep-alive cron for both at Phase 7.

## D5 — Quiz tie-breaks

Undertone tie → Neutral + "confirm with the swatch test". Face shape tie → closest + mirror-comparison note.

## D6 — Video facade library

Pending (Phase 5): hand-rolled (preferred) vs `react-lite-youtube-embed`.

## D7 — TypeScript pinned to 6.0.3

Vite template shipped TS 7; typescript-eslint 8.74 peers `<6.1.0`. Pinned TS 6.0.3 rather than `--force`. Revisit when typescript-eslint supports 7.

## D8 — Linting: ESLint, not the template's oxlint

Contract requires ESLint. Removed oxlint. Added `eslint-config-prettier` (turns off rules that fight Prettier) — small addition to §11, flag if unwanted.

## D9 — PWA update strategy: `registerType: 'prompt'`

New builds never swap silently; a small Refresh prompt shows (matches §17 stale-SW fix). SW precaches shell only.

## D10: Quiz tie-breaks not specified by the contract (assumptions)

Skin type tie → Combination (mixed signals). Face shape tie → tied shape answered first, others listed with a mirror-check note. Both are deterministic and unit-tested; change in `src/lib/quizzes.ts` if you disagree.

## D11: Quiz questions are data, scoring is generic

Quiz blocks carry questions and option values (enum-validated per quiz kind); `src/lib/quizzes.ts` only tallies. Real question text therefore lives in Supabase, not the bundle.

## D12: Feature barrels

Each feature exposes only `index.ts`; the guide renderer imports features through those, so features never reach into each other's internals (§6).

## D13: OTP code length is 8 digits

Supabase is sending 8-digit codes and the setting wasn't changed, so the app follows it. The real login form will use a single `OTP_LENGTH = 8` constant and `maxLength`. Changing Supabase to 6 later means editing that one number. Contract §8 said 6; this overrides it for now.

## D14: Auth gate states and non-buyer detection

`error` (can't verify, e.g. offline) is a separate state from `blocked` (verified non-buyer) so a paying buyer is never told they didn't buy. The hook rejects with message `not_a_buyer`; the client matches that text. Unverified whether it survives to the client; the post-sign-in `is_paid` RPC is the backstop and shows the same message.

## D15: Profile sync deferred

`user_profiles` table + RLS ship in Phase 3, but reading/saving profile data is not wired yet (not in the Phase 3 acceptance criteria). Profile stays in-memory until it is.
