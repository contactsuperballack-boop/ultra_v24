# Local setup on a Windows workstation

Written from a full Windows 11 build and migration audit (30 November 2026). None of this is needed on Linux or macOS.

## Prerequisites

- Node 22 (nvm-windows works), pnpm 9.7.0 (`corepack enable`), Docker Desktop.
- WSL2 with an Ubuntu distribution **only if you want `pnpm verify:migration`**. Everything else runs from PowerShell.

## Before you start the Docker stack

Check that nothing already owns the ports:

```powershell
netstat -ano | findstr :5432
netstat -ano | findstr :6379
```

Common culprits: a locally installed PostgreSQL service (stop it in Services) and `wslrelay.exe` holding 6379 from an earlier Docker session (`wsl --shutdown`, then restart Docker Desktop). Or move ULTRA instead. In `.env`:

```
POSTGRES_PORT=5433
REDIS_PORT=6380
DATABASE_URL="postgresql://ultra:ultra_dev_password@localhost:5433/ultra_dev"
REDIS_URL="redis://localhost:6380"
```

(`POSTGRES_TEST_PORT` moves the integration-test database the same way; keep the test `DATABASE_URL` in step.)

## `pnpm verify:migration` (needs WSL)

The script runs in `bash`, so on Windows it runs in your default WSL distribution.

1. `wsl --install -d Ubuntu`, then in Docker Desktop turn on Settings, Resources, WSL integration for Ubuntu.
2. Inside Ubuntu install Node 22 and pnpm (for example with nvm). The script loads nvm itself, so you do not need to symlink `node` and `pnpm` into `/usr/local/bin`.
3. Keep the repository on a path that is the same in Windows and WSL, and use one casing for it. Do not move it between lowercase and mixed-case paths.
4. If Ubuntu cannot reach the database (`nc -zv localhost 55432` fails), either run the Windows-side commands (`prisma migrate status`, `next build`) from PowerShell, or put `networkingMode=mirrored` and `hostAddressLoopback=true` under `[wsl2]` / `[experimental]` in `%UserProfile%\.wslconfig` and run `wsl --shutdown`.

## Build failures and what they usually mean

| Symptom | Cause | What to do |
|---|---|---|
| "The \"id\" argument must be of type string" during `next build`, at the type-check stage | A TypeScript major Next.js 14 does not know (7.x) | `pnpm check:toolchain`. The repository pins `~5.7.2` and forces it with a pnpm override; reinstall after deleting `node_modules` |
| `Module not found: Can't resolve '@/lib/...'` in `next build` | Either a wrong import, or the bundler is not applying the tsconfig alias | `pnpm check:aliases` separates the two. Do not add a webpack alias, and do not rewrite imports to relative paths |
| `pnpm verify:migration`: `node: not found` | Non-interactive WSL shell without nvm | Fixed in the script; if it still happens, Node is not installed inside WSL |

## Before applying the migration baseline to a shared database

Run this against every staging or shared database that may have had an earlier deployment:

```sql
SELECT migration_name, finished_at, rolled_back_at, logs
FROM "_prisma_migrations"
WHERE migration_name LIKE '%stage_08_messaging_preferences%'
   OR migration_name LIKE '%stage_09_admin_operations_support%';
```

No rows: the baseline replacement is safe. A row with `finished_at` set: keep that history and reconcile forward. A row with `finished_at IS NULL`: a failed migration; read `logs`, then use `prisma migrate resolve --rolled-back` or `--applied`.
