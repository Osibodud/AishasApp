# MANUAL-QA

Run on a physical iPhone, installed PWA, on the HTTPS preview deploy. Desktop DevTools is not proof.

## Phase 1

- [ ] Preview URL loads over HTTPS
- [ ] Installs to home screen, opens standalone (no Safari bar)
- [ ] Safe areas correct on notch

## Phase 2

- [ ] All interactives work (quizzes, face map, slider, checklist, shade notes, prep builder)
- [ ] Inputs still selectable; guide text not selectable

## Phase 3

- [ ] OTP arrives + autofills; login fully inline
- [ ] Non-buyer blocked with branded message
- [ ] Session survives force-quit and next-day reopen
- [ ] Sign-out clears content
- [ ] Splash shows on cold start; login card never flashes when already signed in
- [ ] Safari tab shows the Add to Home Screen banner; installed app does not
- [ ] Non-buyer email: branded message (not a generic error)
- [ ] Airplane mode on cold start: access-check error with Try again (not the non-buyer message)

## Phase 4

- [ ] Test purchase â†’ login â†’ content
- [ ] Second device kicks the first
- [ ] Edge case (not a normal path; guide is non-refundable): a Stripe test refund or dispute locks the buyer out on the next check
- [ ] Watermark visible (faint email at the bottom; taps pass through it)
- [ ] Offline then reconnect: no kick-out for a still-active device

## Phase 5

- [ ] Zero YouTube requests before tap (network tab)
- [ ] Video plays inline, no fullscreen takeover
- [ ] Offline: thumbnail + pill

## Phase 6

- [ ] VoiceOver swipe order
- [ ] Largest text size, no clipping
- [ ] Airplane mode: shell loads + offline pill
- [ ] Lighthouse perf/PWA green

## Phase 7

- [ ] Real purchase â†’ real email code â†’ installed PWA â†’ content
