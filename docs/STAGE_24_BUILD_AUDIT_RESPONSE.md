# Stage 24 — response to the Windows build audit

Source: "ULTRA v19 — Production Build Audit & Migration Report" (30 November 2026), run against an older Stage 11 archive. This stage is built on Stage 23.

## What applies to the current tree

| Finding | Status in this tree | What changed |
|---|---|---|
| F-1 `@/*` alias fails in `next build` | **Not reproduced and not explained.** All 139 `@/` imports in `apps/web` resolve through the tsconfig `paths` mapping, so the imports are correct. The audit's TypeScript 7 install (F-3) is the likeliest cause, because Next.js reads the tsconfig through the `typescript` package; this is a hypothesis, not a finding | `pnpm check:aliases` (run in CI) separates a wrong import from a bundler that is not applying the alias. **Do not merge the relative-import rewrite.** Re-test on a clean Stage 24 tree with TypeScript pinned |
| F-2 `next.config.js` has no `webpack` function | By design: Next applies tsconfig `paths` itself | Comment added to `next.config.js`; `check:aliases` fails if a hand-written alias is added |
| F-3 TypeScript 7.0.2 | The manifests here said `^5.5.4`, which cannot resolve to 7.x, so the audit archive differed or the install was not from these manifests | All manifests `~5.7.2`, plus a root `pnpm.overrides` so no dependency can pull another version. `pnpm check:toolchain` (run in CI) fails with a plain message on any TypeScript outside 5.x or on mixed versions |
| F-4 `verify-migration.sh` needs WSL with node/pnpm | Fixed | Script loads nvm if present and stops with a clear message if `node`, `pnpm` or `docker` is missing; the script already uses paths relative to itself |
| F-5 port conflicts | Environment issue | Redis and test-Postgres host ports configurable (`REDIS_PORT`, `POSTGRES_TEST_PORT`, existing `POSTGRES_PORT`), documented |
| F-6 WSL to Docker networking | Environment issue | Documented in `docs/LOCAL_SETUP_WINDOWS.md` |
| Stage 08/09 history query | Result "0 rows" is valid for that one database only | Query kept in `docs/LOCAL_SETUP_WINDOWS.md`; run it on every shared database first |

## Also from the audit

- The audit ran 4 migrations. This tree has 5: `20261130100000_service_price_support_escalation` is new, so run `prisma migrate deploy` again.
- The seed now creates 11 providers (not 1) and the seeded realtor is "Robert James Realty".
- `pnpm install` succeeded in the audit, so a lockfile exists on that machine. Commit it (generated with pnpm 9.7.0). CI uses `--frozen-lockfile` and fails without it.
- The audit did not run unit, integration, e2e, lint or workspace typecheck. They remain the open items from the Stage 22 report.

## Verification of this stage

- `scripts/toolchain-checks.test.mjs`: 6 tests, passing (TypeScript 7 rejected, mixed versions rejected, nothing installed reported, unresolved alias reported, hand-written webpack alias rejected).
- `node scripts/check-aliases.mjs` on the real tree: passes (139 imports in 111 files).
- Not run: `pnpm install`, the real toolchain check (needs installed dependencies), `next build`, the changed shell script, the CI workflow.
