# Stage 20 — Pilot-readiness remediation

## Scope

Stage 20 is based on the Stage 19 merged working copy. It corrects follow-up behaviour and stale documentation, tightens the meaning of the VR identity mark, and improves the mobile customer confirmation affordance.

## 1. Home Services final-price policy

The owner rule is explicit: commission may accrue only after explicit customer confirmation or documented administrator resolution. Silence is never acceptance.

The supplied Stage 19 archive still contained an automatic-confirmation path: the follow-up worker called settlement with source `AUTO`, and the settlement helper could write `AUTO_CONFIRMED` and accrue commission after seven days. Stage 20 removes that path from the worker and settlement helper, replacing it with an idempotent support escalation. The migration guide is also corrected so it no longer describes the follow-up migration as automatic confirmation.

Stage 20 also limits the one automated reminder to the period from 48 hours up to (but not including) seven days. At seven days the request is escalated to support; it does not receive a second automated reminder in the same or a later run. The seven-day integration test now asserts `reminded: 0`, `escalated: 1`, pending customer status, no commission and one support ticket.

The legacy `AUTO_CONFIRMED` service-price enum and `SERVICE_FINAL_PRICE_AUTO_CONFIRMED` notification enum remain only for migration compatibility. Application code must not write or emit either value.

## 2. Mobile customer confirmation

The Stage 19 source already includes buyer actions for one-time requests and recurring visits in `apps/mobile/src/screens/ServiceBookingsScreen.tsx`, reachable from Services > My requests. Stage 20 adds a native confirmation dialog showing the proposed amount before either customer confirmation mutation is submitted. It also disables the relevant confirmation button while the mutation is pending and adds accessible labels.

Dispute actions remain available and continue to require a reason. The API remains the authority for ownership, status, duplicate settlement and commission calculation.

## 3. VR identity mark semantics

The VR monogram with blue check represents identity review, not general account verification, business review, listing review or title assurance. Web listing cards and mobile listing/search cards now display the VR mark from `identityVerified`, matching the tooltip and the public realtor profile's identity-specific badge. `verificationStatus` remains available for workflow and filtering semantics.

The seed already sets `identityVerified: true` and `businessVerified: true` for the seeded realtor. No additional seed mutation was needed.

## 4. Documentation corrections

- `docs/MIGRATION_GUIDE.md` now describes reminder and support-escalation metadata, not automatic confirmation.
- `docs/DEPLOYMENT.md` now describes the hourly follow-up job accurately: it reminds and escalates; it never confirms or bills on silence.
- `docs/STAGE_19_MERGE_AND_HARDENING.md` now records the existing mobile buyer actions and distinguishes source implementation from physical device acceptance.

## 5. Validation and limitations

Static source inspection confirms the reminder queries exclude already-escalated items and restrict the reminder to the 48-hour-to-seven-day window. The integration assertion was updated accordingly. The Stage 19 seed already contains the expected profile names and realtor identity flags.

Not executed in this environment: pnpm install, Prisma validation, PostgreSQL migrations, API integration tests, TypeScript typecheck, Expo/React Native typecheck, Playwright, production build, or physical iOS/Android acceptance. The repository still has no `pnpm-lock.yaml`. Do not mark the pilot ready until those checks run in the repository/staging environment.
