# PROGRESS

**Current phase:** 4 code complete locally (webhook deployed + test purchase passed; single-device + watermark built, not pushed/tested on device). Phase 3 device ticks still pending (installed-app force-quit, next-day reopen).
**Contract:** `beatforus.md` (kickoff prompts call it BEAT-FOR-US.md)

## Phase checklist

- [x] 0 Contract + docs skeleton
- [~] 1 Scaffold + PWA + deploy (live at aishasapp.beat-for-us.workers.dev via Workers Builds; installed-PWA check done only via Safari tab)
- [x] 2 Content system on placeholder fixtures
- [~] 3 Supabase + auth: code done; DB setup + device QA pending
- [~] 4 Stripe test pipeline + single-device + watermark (webhook verified end-to-end; single-device + watermark need two-device QA)
- [ ] 5 Video facade + offline pill
- [ ] 6 Polish / a11y / perf
- [ ] 7 Ship (ask before every paid/live action)

## Where we left off

Spike passed in desktop browser + iPhone Safari tab (8-digit OTP via Resend). NOT yet verified in the installed home-screen app, and not next-day.
Phase 3 built: splash, inline OTP login (8 digits), A2HS banner, non-buyer screen, paid check on every start/sign-in, guide fetched from Supabase after auth, sign-out clears guide + profile. `/spike` removed.

## DB setup still to do (by you, Supabase dashboard)

1. SQL editor: run `supabase/migrations/0001_init.sql`, then `supabase/seed/seed.sql`.
2. Authentication → Hooks → Before User Created → Postgres function → `public.hook_before_user_created`.
3. Add yourself as a buyer: `insert into public.paid_users (email, purchase_platform) values ('<your email>', 'manual');`
4. Optional: Cloudflare env `VITE_CHECKOUT_URL` (Stripe link, Phase 4).

## Works / stubbed

- Untested on device: the whole auth gate. Verified: bouncer rejects a non-buyer email with the branded message (hook fires for OTP signups). Still unverified: buyer flow on the installed app, force-quit, next-day.
- Not built: profile sync to `user_profiles` (profile still in-memory; table + RLS exist), single-device (Phase 4), videos (Phase 5).
- Fixtures are no longer imported by app code (tests + seed generator only); dist has 0 placeholder content.

## Phase 4 webhook: to deploy (by you)

1. SQL editor: run `supabase/migrations/0002_stripe_payment_intent.sql`.
2. `npx supabase@latest login`, then `npx supabase@latest functions deploy stripe-webhook --no-verify-jwt --use-api --remote=yskxzxqrvdhsofjhyztf`.
3. Stripe (TEST mode) → Developers → Webhooks → add endpoint `https://yskxzxqrvdhsofjhyztf.supabase.co/functions/v1/stripe-webhook` with events: checkout.session.completed, charge.refunded, charge.dispute.created.
4. Copy that endpoint's signing secret (whsec_…) and run it yourself: `npx supabase@latest secrets set STRIPE_WEBHOOK_SECRET=whsec_… --remote=yskxzxqrvdhsofjhyztf`. Never paste it in chat.
5. Unverified: `SUPABASE_SERVICE_ROLE_KEY` may not be auto-injected on new-style API-key projects; if the function logs 'missing … service key', set `APP_SECRET_KEY` to the project secret key the same way.

## Phase 7 reminder

Stripe sends no buyer confirmation/receipt email in test mode (seen in Phase 4). Check the live-mode receipt settings and the post-purchase message so buyers know to sign in with the same email.

The guide is sold non-refundable. Non-refundable terms must be shown at Stripe checkout and in-app (terms page) before the first real buyer.

## Open question (parked 2026-12-07)

Offline reading: owner wants the app usable offline, but the contract says shell-only (never persist guide content, §4/§7). Currently offline cold start shows the access-check error and no guide. Decision deferred; options were cache-with-safeguards, shell + graceful offline banner, or cache with no re-check limit.

## Next action

Run the DB setup above, push, then do the Phase 3 QA ticks in MANUAL-QA.md on the installed app. Then Phase 4.

## Known bugs

None known.

## Deps pinned (exact)

See package.json. react 19.3.1, react-router 8.5.3, zustand 5.1.0, zod 4.6.7, supabase-js 2.120.0, vite 8.4.x, typescript 6.0.3.
Env: Node v26.13.1, npm 11.20.0.
