# Stage 21 — Public experience design foundation and pilot alignment

## Scope

Implements the supplied five-phase public-experience direction against the Stage 20 working copy. The supplied source archive did not contain a separate pilot CSS/theme package, so the implementation uses the existing ULTRA brand asset and documented palette values (navy `#0B2A5A`, blue `#1055EA`, gold `#D2A03E`, trust blue `#2563EB`) and the requested DM Sans/Manrope typography. It should be visually compared with the final pilot reference before sign-off; exact pixel parity is not asserted.

## Phase 1 — Design system foundation

- Web body font: DM Sans; display/headings: Manrope; IBM Plex Mono retained for utility labels.
- Added semantic OKLCH CSS variables for background, foreground, card, popover, primary, secondary, muted, accent, destructive, border, input and ring, with a `.dark` variable set.
- Added brand variables `--brand-navy`, `--brand-gold`, `--brand-blue` and `--trust`.
- Tailwind exposes semantic token utilities and brand colors while retaining the existing emerald/teal compatibility aliases for legacy screens.
- Added `.ultra-container`, `.ultra-card`, `.ultra-card-hover`, `.ultra-badge`, `.ultra-preview-note` and primary/secondary/outline button classes.
- Added base input styling and keyboard-visible focus treatment.

## Phase 2 — Site shell

- Added `UltraSiteShell` and applied it to the public route-group layout.
- Reused the existing ULTRA wordmark asset from the mobile brand package.
- Added sticky responsive navigation for Buy, To Let, Land, Mortgage and Services.
- Added saved-property count, conditional Compare count, auth-aware Account/Sign in, List with us, and mobile navigation.
- Added grouped footer navigation, support links and legal links.
- Uses the existing Stage 20 local token session and tRPC client; no pilot Supabase session logic was introduced.

## Phase 3 — Core public page alignment

- Added reusable `SectionHeader`, `EmptyState`, `PreviewNotice`, `PriceDisplay`, `TrustBadge`, `ServiceDepartmentCard` and `ProviderCard` components.
- Updated homepage hero, search surface, category tiles, trust statement, developments/listings section hierarchy and preview note.
- Updated listing cards to use shared card, price and compact VR identity presentation.
- Updated listing detail realtor panel to present the public realtor profile entry point, profile label, role and measured response-time field where available.
- Updated public realtor profile and Home Services directory to use the shared components.
- Existing tRPC queries remain the data source; no demo data was introduced into public pages.
- Existing saved and compare workflows remain in place and are surfaced in the shell.

## Phase 4 — Interaction and micro-polish

- Added hover/focus transitions, consistent rounded controls, keyboard focus visibility and reduced-motion support.
- Mobile menu exposes `aria-expanded`, `aria-controls` and a named navigation landmark.
- Existing listing skeletons are retained to preserve card geometry during loading.
- Tablet/mobile header collapses to the menu at the `lg` breakpoint; visual device acceptance is still required.

## Phase 5 — Mobile alignment

- Added `packages/design-tokens/ultra.tokens.json` as a cross-platform reference.
- Mapped brand blue/navy/gold/trust and light/dark surface values into the React Native light and dark theme maps.
- Native fonts remain platform defaults because the current Expo app does not bundle DM Sans/Manrope font assets. Font parity is intentionally not claimed; licensed font files must be added to the mobile asset pipeline before changing this.

## Verification status

Executed in this environment:
- TypeScript/TSX transpile syntax pass: 138 files, zero parser diagnostics.
- JSON parse across repository config/manifests: passed.
- GitHub Actions YAML parse: 1 workflow passed.
- Pilot environment guard: passed with dummy/staging-shaped values, Home Services flags synchronized on, mortgage off and live Paystack off (this validates configuration shape only, not live credentials/connectivity).
- Source archive and copied logo integrity: checked during packaging.

Not executed:
- Dependency install and frozen-lockfile install (pnpm 9.7.0 download failed because npm registry was unreachable; no `pnpm-lock.yaml` exists in the source).
- Full TypeScript typecheck, Next build, Tailwind/PostCSS production compilation, lint, unit/integration tests, Playwright, Expo typecheck/build, physical device tests, Lighthouse or staging checks.

## Release notes

This stage is a source-level design implementation, not a staging deployment. The final pilot stylesheet/reference assets were not present in the Stage 20 archive, so exact visual parity requires comparison against those assets. Do not mark public experience or pilot acceptance complete until dependency installation, build/test suites, device acceptance and staging integration tests pass.
