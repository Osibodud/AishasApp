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

## Phase 4

- [ ] Test purchase → login → content
- [ ] Second device kicks the first
- [ ] Refund locks out on next check
- [ ] Watermark visible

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

- [ ] Real purchase → real email code → installed PWA → content
