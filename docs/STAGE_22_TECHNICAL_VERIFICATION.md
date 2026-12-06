# Stage 22 — Technical Verification Report

Date: 2026-11-30
Source: Stage 21 public-experience working copy

## Summary

This pass ran all checks that are possible without installing project dependencies or connecting to external infrastructure. It also corrected one trust-language allowlist defect found by executing the repository guardrail.

**Result: static verification partially passed; full technical and staging acceptance is blocked.** This is not a pilot release approval.

## Source correction

- `Verified Property Marketplace` is an owner-approved brand phrase.
- The footer already displays the phrase, but the trust-wording allowlist only permitted it in `apps/web/app/layout.tsx`.
- Added `apps/web/components/SiteFooter.tsx` as an approved location. No new phrase or broader regex exception was introduced.

## Checks executed

| Check | Result | Evidence |
|---|---|---|
| Trust wording unit tests | PASS | 4/4 Node test cases |
| Trust wording repository scan | PASS | `node scripts/check-trust-wording.mjs` |
| TypeScript/TSX syntax parsing | PASS | 258 files, 0 parser diagnostics using the globally available TypeScript compiler API |
| JavaScript/MJS/CJS syntax | PASS | `node --check` over repository JS files |
| JSON parsing | PASS | 14 JSON files, 0 errors |
| CI YAML parsing | PASS | `.github/workflows/ci.yml` parsed with PyYAML |
| Shell syntax | PASS | `bash -n` over repository shell scripts |
| Global CSS parse | PASS | `postcss.parse` on `apps/web/app/globals.css` |
| Pilot environment guard | PASS with synthetic values | Confirms required keys/paired Home Services flags/disabled mortgage and live Paystack rules; does not validate real credentials or connectivity |
| Baseline checksum | PASS | Matches supplied baseline SHA-256 `f921e3959833744807577be98777349b4f9e4bf7334b7635947f95b5db6d5fad` |

## Blocked checks

| Check | Status | Reason |
|---|---|---|
| Frozen dependency installation | BLOCKED | `pnpm-lock.yaml` is absent; registry request for pnpm 9.7.0 failed with DNS `EAI_AGAIN` |
| Full TypeScript typecheck | NOT RUN | Workspace dependencies and generated Prisma client are not installed |
| ESLint | NOT RUN | Workspace dependencies are not installed |
| Prisma schema validation/client generation | NOT RUN | Prisma CLI unavailable in this environment |
| PostgreSQL migration deploy/status/drift | NOT RUN | No Docker daemon or PostgreSQL client/server available |
| DB/API unit and integration suites | NOT RUN | `tsx`, Prisma client and other workspace dependencies are not installed |
| Next.js production build | NOT RUN | Next.js workspace dependencies are not installed |
| Playwright E2E | NOT RUN | Playwright/browser dependencies and running app/database are unavailable |
| Expo typecheck/EAS builds/device tests | NOT RUN | Expo dependencies, EAS credentials and physical devices unavailable |
| Termii/Paystack/R2/FCM/APNs live staging checks | NOT RUN | No staging credentials or connected provider environments supplied |
| Backup/restore and alert drill | NOT RUN | Requires staging infrastructure and operational contacts |

## Environment/release blockers

1. Generate and commit the authentic `pnpm-lock.yaml` from the intended repository using pnpm 9.7.0. Do not fabricate a lockfile.
2. Supply the finalized production/staging app domain and monitored support email. The support email is still blank in `.env.example` and the pilot guard requires both server and public values.
3. Populate actual environment secrets in the deployment provider. The synthetic environment-guard pass is not evidence that provider credentials work.
4. Keep Paystack live mode disabled. Home Services source flags are enabled for the supervised pilot, but enablement in a real environment requires both API and web flags to be set together and all service-price acceptance tests to pass.
5. Apply migrations to a disposable empty PostgreSQL database, confirm status and shadow-database drift, seed it, and separately verify each shared environment's migration history before deployment.
6. Run all web/API/mobile test and build jobs in CI; complete real device and provider staging acceptance.

## Commands for the repository owner / CI environment

```bash
corepack enable
corepack prepare pnpm@9.7.0 --activate
pnpm install
pnpm db:generate
pnpm verify:migration
pnpm lint
pnpm typecheck
pnpm test:unit
pnpm test:integration
pnpm test:e2e
pnpm build
```

Then complete staging checks for Termii on MTN/Airtel/Glo/9mobile, Paystack test transactions and webhook retries, private/public R2 access, push notifications, Sentry alerts, PostHog funnels, backup/restore, and mobile device acceptance.

## Release decision

**NO-GO for pilot release at this point.** Static checks are useful evidence but do not substitute for dependency installation, database execution, full automated suites, live integration tests, legal approval, or staging operations.
