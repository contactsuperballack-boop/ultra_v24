# Stage 23 — role-page headers, Ultra Pro, services with providers, buyer view

Built on the Stage 22 working copy (Stage 21 public experience, Stage 22 verification).

## What changed

1. **Dropdown headers.** The ULTRA REALTOR and ULTRA PARTNER (service provider) areas now use one shared `PortalHeader`. Section links sit in a dropdown labelled with the current page; Notifications, the signed-in name and a way back to ULTRA stay visible. It closes on navigation, outside click and Escape. The ULTRA AGENCY header was not changed.
2. **Subscription pages (realtor and provider).**
   - Plan is called **Ultra Pro**; the price sits beneath it as a smaller line and now comes from the configured subscription price (`subscriptionStatus.priceNaira`) instead of a number typed into the page.
   - **Ultra AI Studio included** is listed as a Pro feature.
   - Button reads **Subscribe**.
   - Root cause of the garbled price (`\u20a6...`): the escape was written as plain JSX text, which renders literally. The same bug was fixed in 11 other places (loading text, placeholders, admin labels) on web and mobile.
3. **Blue tick, no VR.** The "VR" monogram is gone on web and mobile. A single blue tick (`VerifiedTick`) marks reviewed identity. It opens an explanation on tap, keyboard or hover, and the explanation still says it is not a property-title guarantee.
4. **Buyer view.** The header shows the signed-in name (first name on the button, full name in the menu). Listing cards show the realtor's name with the tick. A listing page shows "Listed by <realtor> ✓" near the top and a "Visit realtor page" link in the realtor panel, and the name links to the realtor page.
5. **Services have providers.**
   - Rule: a provider registers in **one service group and one service** (for example Luxury, then Painting), then adds offers under Offerings. Enforced in the API (`specialtySelectionError`) and in the verification screen (group first, then a single service). `MAX_SPECIALTIES_PER_PROVIDER` in `packages/db/src/services.ts` is 1; raise it to let a provider take several services inside their group.
   - Demo data: the seed now creates 11 providers, one per service, so every group has providers: Smart Home Installations (Solar, CCTV, Security systems), Luxury (Painting, Furniture), Electrical & Plumbing, Cleaning & Move-In, Fumigation & Pest Control. Each has one or two offers. The seed refuses to run in production.
6. **Seed realtor label.** The seeded realtor's public name is now "Robert James Realty" instead of "Nora Danjuma", so a signed-in buyer (Nora Danjuma) and the realtor no longer share a name.

## How it was verified

- All changed TypeScript/TSX files parse without syntax errors; trust-wording guardrail and its tests pass; `node --check` over scripts.
- New unit tests: `packages/db/tests/unit/serviceSelection.test.ts` (run and passing in the sandbox).
- Written but not run (need Postgres, dependencies): `providerServiceSelection.test.ts` (3 tests).

## Not verified, and what you need to do

- **Production has no demo providers by design.** The Services pages fill from real providers approved through verification. To populate them before launch, approve real providers (one per service) or onboard them manually. Seeded providers only exist in dev and staging databases where the seed is run.
- **Existing providers who already registered across groups** are not changed. The rule applies to new applications; review any existing multi-group provider by hand.
- **Ultra AI Studio** is listed on the Pro plan page. Confirm it exists and is gated to Pro; nothing in this stage builds or gates it.
- Typecheck, lint, build, Playwright, device testing and every item in the Stage 22 blocker list remain open.
