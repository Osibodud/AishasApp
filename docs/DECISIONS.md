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
