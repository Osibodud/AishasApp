# DECISIONS

Format: decision Â· why Â· alternatives rejected (â‰¤6 lines each).

## D1 â€” Stack locked

Vite + React + TS strict SPA, Zustand, zod, Cloudflare Pages, Supabase, Stripe Payment Link.
Why: free tiers, no native code, installable PWA. Rejected: Next.js/SSR, Expo/native, Tailwind/UI kits.

## D2 â€” OTP-only inline login

Why: Google/magic links redirect and break iOS standalone mode. Rejected: social login, passwords.

## D3 â€” Shell-only service-worker caching

Why: protected content must never be cached. Rejected: caching Supabase responses.

## D4 â€” Two free Supabase projects (dev + prod)

Why: safe migrations/testing. Cost: keep-alive cron for both at Phase 7.

## D5 â€” Quiz tie-breaks

Undertone tie â†’ Neutral + "confirm with the swatch test". Face shape tie â†’ closest + mirror-comparison note.

## D6 â€” Video facade library

Pending (Phase 5): hand-rolled (preferred) vs `react-lite-youtube-embed`.

## D7 â€” TypeScript pinned to 6.0.3

Vite template shipped TS 7; typescript-eslint 8.74 peers `<6.1.0`. Pinned TS 6.0.3 rather than `--force`. Revisit when typescript-eslint supports 7.

## D8 â€” Linting: ESLint, not the template's oxlint

Contract requires ESLint. Removed oxlint. Added `eslint-config-prettier` (turns off rules that fight Prettier) â€” small addition to Â§11, flag if unwanted.

## D9 â€” PWA update strategy: `registerType: 'prompt'`

New builds never swap silently; a small Refresh prompt shows (matches Â§17 stale-SW fix). SW precaches shell only.

## D10: Quiz tie-breaks not specified by the contract (assumptions)

Skin type tie â†’ Combination (mixed signals). Face shape tie â†’ tied shape answered first, others listed with a mirror-check note. Both are deterministic and unit-tested; change in `src/lib/quizzes.ts` if you disagree.

## D11: Quiz questions are data, scoring is generic

Quiz blocks carry questions and option values (enum-validated per quiz kind); `src/lib/quizzes.ts` only tallies. Real question text therefore lives in Supabase, not the bundle.

## D12: Feature barrels

Each feature exposes only `index.ts`; the guide renderer imports features through those, so features never reach into each other's internals (Â§6).

## D13: OTP code length is 8 digits

Supabase is sending 8-digit codes and the setting wasn't changed, so the app follows it. The real login form will use a single `OTP_LENGTH = 8` constant and `maxLength`. Changing Supabase to 6 later means editing that one number. Contract Â§8 said 6; this overrides it for now.

## D14: Auth gate states and non-buyer detection

`error` (can't verify, e.g. offline) is a separate state from `blocked` (verified non-buyer) so a paying buyer is never told they didn't buy. The hook rejects with message `not_a_buyer`; the client matches that text. Verified on device (2026-12-07): a non-buyer email gets the branded message, so the hook fires for OTP signups and its message reaches the client. The post-sign-in `is_paid` RPC stays as a backstop.

## D15: Profile sync deferred

`user_profiles` table + RLS ship in Phase 3, but reading/saving profile data is not wired yet (not in the Phase 3 acceptance criteria). Profile stays in-memory until it is.

## D16: Webhook design (Phase 4)

Signature verified by hand (HMAC-SHA256 over `t.rawBody`, 5-min tolerance, constant-time compare) instead of the `stripe` SDK: no dependency, runs in Node tests. Refund/dispute map to a buyer via `paid_users.stripe_payment_intent` (migration 0002) since charges don't reliably carry an email. Full refunds only revoke (`charge.refunded` fires for partial too; `refunded` is true only when full). Known limit: a buyer who re-purchases with the same email keeps one row holding the latest payment intent. Email normaliser moved to `supabase/functions/_shared/email.ts`, re-exported by `src/lib/email.ts`, so client, bouncer and webhook share one function.

## D17: Guide is non-refundable; refund/dispute handlers stay as a safety net

The guide is sold as non-refundable. `charge.refunded` and `charge.dispute.created` handlers stay anyway: disputes (chargebacks) and goodwill/legal refunds can happen despite the policy, and access should follow the money. Treat revocation as an edge case, not a normal path (MANUAL-QA reworded). This softens contract §3/§20 "refunds auto-revoke" from a feature to defensive behaviour; code is unchanged. Phase 7: non-refundable terms must appear at checkout and in-app.

## D18: Single-device mechanics

Only an OTP login claims the device (`markFreshLogin` before `verifyOtp`); restored sessions just compare tokens. A session from before this feature (no token anywhere) claims on first load. Missing local token while another device is registered signs out. Offline or a failed token fetch is grace (deterrent, fails open). Re-checks run on app start, tab focus and reconnect, quietly (no splash), together with the paid check. A kicked device shows an explanation screen and keeps the user signed out until they choose to sign in again. The token is client-written; this is a deterrent for casual sharing, not DRM.
