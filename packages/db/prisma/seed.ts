import { PrismaClient, ListingType, ListingStatus, VerificationStatus, UserRole, ServiceCategory, OfferingPriceType } from "@prisma/client";
import { checkPriceBand } from "../src/priceBand";
import { assertSeedAllowed } from "../src/seedGuard";
import "dotenv/config";

// Demo identities and sample listings must never enter a production database.
// This guard runs before PrismaClient is constructed or any DB connection opens.
assertSeedAllowed(process.env.NODE_ENV);

const db = new PrismaClient();

async function main() {
  console.log("Seeding ULTRA dev database...");

  // ── Buyer (profile order 1) ──
  const buyer = await db.user.upsert({
    where: { phone: "+2348099999999" },
    update: { name: "Nora Danjuma", role: UserRole.BUYER },
    create: { phone: "+2348099999999", phoneVerified: true, name: "Nora Danjuma", role: UserRole.BUYER },
  });

  // ── Realtor (profile order 2) ──
  const realtorUser = await db.user.upsert({
    where: { phone: "+2348012345678" },
    update: { name: "Robert James", role: UserRole.REALTOR },
    create: {
      phone: "+2348012345678",
      phoneVerified: true,
      name: "Robert James",
      role: UserRole.REALTOR,
      realtorProfile: {
        create: {
          agencyName: "Robert James Realty",
          cacRegistrationNo: "RC-1234567",
          verificationStatus: VerificationStatus.VERIFIED,
          identityVerified: true,
          businessVerified: true,
          verifiedAt: new Date(),
          responseTimeMins: 126,
        },
      },
    },
    include: { realtorProfile: true },
  });

  const realtorProfileId = realtorUser.realtorProfile!.id;
  await db.realtorProfile.update({ where: { id: realtorProfileId }, data: { agencyName: "Robert James Realty", identityVerified: true, businessVerified: true, verificationStatus: VerificationStatus.VERIFIED } });

  // ── Listings — mirrors the seed data used in the HomeApp prototype.
  // Status and flagReason are DERIVED from the real checkPriceBand logic
  // below rather than hand-written, specifically because a hand-written
  // flagReason for the Guzape listing previously drifted out of sync with
  // what the actual price-band math computes (caught by
  // packages/api/tests/unit/priceBand.test.ts — see that file's last case).
  const listings = [
    { title: "4-Bed Detached Duplex", area: "Maitama", priceNaira: 185_000_000n, bedrooms: 4, bathrooms: 5, sizeSqm: 420, type: ListingType.SALE, features: ["ENSUITE_ROOMS","FITTED_KITCHEN","BOYS_QUARTERS","COVERED_PARKING","SECURITY_24_7","INVERTER"] },
    { title: "3-Bed Terrace with BQ", area: "Jabi", priceNaira: 95_000_000n, bedrooms: 3, bathrooms: 4, sizeSqm: 260, type: ListingType.SALE, features: ["BOYS_QUARTERS","COVERED_PARKING","GATED_ESTATE"] },
    { title: "2-Bed Flat, Furnished", area: "Wuse 2", priceNaira: 4_500_000n, bedrooms: 2, bathrooms: 2, sizeSqm: 110, type: ListingType.RENT, features: ["FITTED_KITCHEN","AC_PREINSTALL","SECURITY_24_7"] },
    { title: "5-Bed Mansion, Pool", area: "Asokoro", priceNaira: 420_000_000n, bedrooms: 5, bathrooms: 6, sizeSqm: 680, type: ListingType.SALE, features: ["ENSUITE_ROOMS","SWIMMING_POOL","BOREHOLE","CCTV","SECURITY_24_7"] },
    // Deliberately priced well below Guzape's band (₦80,000–250,000/m²) —
    // ~₦54,167/m² — so this listing demonstrates the UNDER_REVIEW path with
    // a real, computed flag reason rather than a scripted one. A
    // suspiciously cheap plot is also a realistic fraud signal in its own
    // right (Blueprint §5's duplicate-plot / title-fraud risk).
    { title: "Serviced Plot, Fenced", area: "Guzape", priceNaira: 65_000_000n, bedrooms: null, bathrooms: null, sizeSqm: 1200, type: ListingType.LAND, features: ["FENCED","TARRED_ROAD","GATED_ESTATE"] },
    { title: "3-Bed Bungalow", area: "Gwarinpa", priceNaira: 3_200_000n, bedrooms: 3, bathrooms: 3, sizeSqm: 180, type: ListingType.RENT, features: ["COVERED_PARKING","BOREHOLE"] },
  ];

  for (const l of listings) {
    const flagReason = checkPriceBand(l.area, Number(l.priceNaira), l.sizeSqm);
    const status = flagReason ? ListingStatus.UNDER_REVIEW : ListingStatus.LIVE;
    const listingData = {
      ...l,
      realtorProfileId,
      status,
      flagReason,
      description: `A well-finished property in ${l.area}, one of Abuja's most sought-after districts. Listed by a realtor.`,
      publishedAt: status === ListingStatus.LIVE ? new Date() : null,
    };
    const existingListing = await db.listing.findFirst({ where: { realtorProfileId, title: l.title }, select: { id: true } });
    if (existingListing) await db.listing.update({ where: { id: existingListing.id }, data: listingData });
    else await db.listing.create({ data: listingData });
  }

  console.log(`Seeded: Robert James (realtor; public profile Robert James Realty), Nora Danjuma (buyer), ${listings.length} listings.`);

  // ── Phase 2 — demo service providers. One per service, so every group on
  // /services has providers to show: Smart Home Installations (Solar, CCTV,
  // Security), Luxury (Painting, Furniture), Electrical & Plumbing,
  // Cleaning & Move-In, Fumigation & Pest Control. A provider registers in one
  // group and one service. These are dev-only demo businesses; the seed guard
  // keeps them out of production, where real providers come through verification.
  type DemoProvider = {
    phone: string;
    name: string;
    businessName: string;
    category: ServiceCategory;
    bio: string;
    offerings: { title: string; description: string; priceType: OfferingPriceType; priceNaira: bigint | null }[];
  };
  const demoProviders: DemoProvider[] = [
    { phone: "+2348033330001", name: "Ibrahim Lawal", businessName: "SunGrid Solar Abuja", category: ServiceCategory.SOLAR, bio: "Solar and inverter installations for homes and small offices across Abuja.", offerings: [
      { title: "3.5kVA solar inverter installation", description: "Supply and install a 3.5kVA inverter with batteries and panels, wiring and commissioning included.", priceType: OfferingPriceType.FIXED, priceNaira: 2_400_000n },
      { title: "Solar site survey and quote", description: "On-site assessment of your roof, load and budget, followed by a written quote.", priceType: OfferingPriceType.QUOTE, priceNaira: null } ] },
    { phone: "+2348033330002", name: "Chiamaka Eze", businessName: "SafeView CCTV Systems", category: ServiceCategory.CCTV, bio: "CCTV camera supply, installation and remote-viewing setup for homes and estates.", offerings: [
      { title: "4-camera CCTV installation", description: "Four HD cameras, recorder and phone viewing, installed and tested.", priceType: OfferingPriceType.FIXED, priceNaira: 350_000n },
      { title: "Camera maintenance callout", description: "Cleaning, realignment and fault-finding on existing systems. Billed hourly plus parts.", priceType: OfferingPriceType.HOURLY, priceNaira: 7_500n } ] },
    { phone: "+2348033330003", name: "Samuel Adeyemi", businessName: "Bastion Security Systems", category: ServiceCategory.SECURITY_SYSTEMS, bio: "Alarms, access control and electric-fence installations for residential properties.", offerings: [
      { title: "Home alarm and sensor installation", description: "Door and motion sensors, siren and keypad for a standard apartment.", priceType: OfferingPriceType.FIXED, priceNaira: 280_000n },
      { title: "Gate and access-control setup", description: "Quoted after a site visit.", priceType: OfferingPriceType.QUOTE, priceNaira: null } ] },
    { phone: "+2348033330004", name: "Maryam Bello", businessName: "Finishline Painters", category: ServiceCategory.PAINTING, bio: "Interior and exterior painting for apartments and duplexes, with clean, on-time finishes.", offerings: [
      { title: "Standard 3-bedroom interior painting", description: "Full interior repaint, walls, ceilings and trim. Washable paint included, two coats.", priceType: OfferingPriceType.FIXED, priceNaira: 180_000n },
      { title: "Exterior wall repaint", description: "Quoted per surface area after inspection.", priceType: OfferingPriceType.QUOTE, priceNaira: null } ] },
    { phone: "+2348033330005", name: "Tunde Ogunleye", businessName: "Heritage Furniture Works", category: ServiceCategory.FURNITURE, bio: "Made-to-order wardrobes, kitchen cabinets and living-room furniture.", offerings: [
      { title: "Fitted wardrobe, standard bedroom", description: "Built-in wardrobe with sliding or hinged doors, finished and installed.", priceType: OfferingPriceType.FIXED, priceNaira: 450_000n },
      { title: "Custom furniture design and build", description: "Quoted from your measurements and preferred finish.", priceType: OfferingPriceType.QUOTE, priceNaira: null } ] },
    { phone: "+2348033334444", name: "Umar Sani", businessName: "Umar Sani Home Services", category: ServiceCategory.PLUMBING, bio: "Ten years fixing homes across Abuja. Plumbing done right the first time.", offerings: [
      { title: "General plumbing callout", description: "Leak repairs, tap and fixture replacement, blocked drains. Billed hourly plus parts.", priceType: OfferingPriceType.HOURLY, priceNaira: 8_000n } ] },
    { phone: "+2348033330006", name: "Emeka Nwosu", businessName: "BrightWire Electricals", category: ServiceCategory.ELECTRICAL, bio: "Quality wiring, fault-finding and distribution-board upgrades for homes and shops.", offerings: [
      { title: "Full house rewiring", description: "Complete rewire for older properties, quoted after an on-site assessment.", priceType: OfferingPriceType.QUOTE, priceNaira: null },
      { title: "Electrical fault-finding callout", description: "Diagnosis and repair of tripping, sparking or dead circuits. Billed hourly plus parts.", priceType: OfferingPriceType.HOURLY, priceNaira: 9_000n } ] },
    { phone: "+2348033330007", name: "Hauwa Yusuf", businessName: "SparkleNest Cleaning", category: ServiceCategory.CLEANING, bio: "Deep cleaning and regular home cleaning with trained, vetted staff.", offerings: [
      { title: "Deep clean, 3-bedroom apartment", description: "Floors, kitchen, bathrooms, windows and surfaces. Supplies included.", priceType: OfferingPriceType.FIXED, priceNaira: 60_000n },
      { title: "Weekly home cleaning", description: "Recurring visits at an agreed day and scope. Quoted per property.", priceType: OfferingPriceType.QUOTE, priceNaira: null } ] },
    { phone: "+2348033330008", name: "Peter Okoro", businessName: "EasyMove-In Services", category: ServiceCategory.MOVE_IN, bio: "Move-in cleaning, set-up and unpacking so a new home is ready on day one.", offerings: [
      { title: "Move-in clean and set-up", description: "Pre-move cleaning, appliance check and basic set-up for a 2-bedroom flat.", priceType: OfferingPriceType.FIXED, priceNaira: 75_000n } ] },
    { phone: "+2348033330009", name: "Grace Obi", businessName: "ClearAir Fumigation", category: ServiceCategory.FUMIGATION, bio: "Whole-property fumigation using approved products, with safe re-entry guidance.", offerings: [
      { title: "Standard 3-bedroom fumigation", description: "Full-property treatment for crawling and flying insects, with safe re-entry advice.", priceType: OfferingPriceType.FIXED, priceNaira: 55_000n } ] },
    { phone: "+2348033330010", name: "Daniel Musa", businessName: "PestGuard Control", category: ServiceCategory.PEST_CONTROL, bio: "Targeted rodent, termite and cockroach control with follow-up visits.", offerings: [
      { title: "Termite treatment", description: "Inspection and treatment of affected areas. Quoted after inspection.", priceType: OfferingPriceType.QUOTE, priceNaira: null },
      { title: "Rodent control, standard home", description: "Baiting, proofing advice and a follow-up visit.", priceType: OfferingPriceType.FIXED, priceNaira: 45_000n } ] },
  ];

  for (const demo of demoProviders) {
    const user = await db.user.upsert({
      where: { phone: demo.phone },
      update: { name: demo.name, role: UserRole.PROVIDER },
      create: { phone: demo.phone, phoneVerified: true, name: demo.name, role: UserRole.PROVIDER },
    });
    const profileData = {
      businessName: demo.businessName,
      categories: [demo.category], // exactly one service, so exactly one group
      verificationStatus: VerificationStatus.VERIFIED,
      identityVerified: true,
      businessVerified: true,
      verifiedAt: new Date(),
      bio: demo.bio,
      serviceArea: "Abuja",
      freeUntil: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
    };
    const profile = await db.providerProfile.upsert({
      where: { userId: user.id },
      update: profileData,
      create: { userId: user.id, cacRegistrationNo: "RC-DEMO-" + demo.phone.slice(-4), ...profileData },
    });
    // Older dev databases had providers spanning groups; pause anything outside the provider's one service.
    await db.offering.updateMany({ where: { providerProfileId: profile.id, category: { not: demo.category } }, data: { active: false } });
    for (const o of demo.offerings) {
      const existing = await db.offering.findFirst({ where: { providerProfileId: profile.id, title: o.title }, select: { id: true } });
      const data = { ...o, category: demo.category, active: true };
      if (existing) await db.offering.update({ where: { id: existing.id }, data });
      else await db.offering.create({ data: { ...data, providerProfileId: profile.id } });
    }
  }

  // ── Admin & Super Admin (profile order 4 and 5) ──
  await db.user.upsert({
    where: { phone: "+2348011110000" },
    update: { name: "Ops Admin", role: UserRole.ADMIN },
    create: { phone: "+2348011110000", phoneVerified: true, name: "Ops Admin", role: UserRole.ADMIN },
  });
  await db.user.upsert({
    where: { phone: "+2348022220000" },
    update: { name: "Founder", role: UserRole.SUPER_ADMIN },
    create: { phone: "+2348022220000", phoneVerified: true, name: "Founder", role: UserRole.SUPER_ADMIN },
  });

  console.log(`Seeded: ${demoProviders.length} demo service providers (one per service, every service group covered).`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
