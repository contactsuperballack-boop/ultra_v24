import { PrismaClient } from "@prisma/client";

// Standard Next.js-safe singleton pattern — prevents exhausting DB
// connections from hot-reload spawning a new PrismaClient per request.
//
// The client is created lazily via a Proxy so that importing this module
// (e.g. during `next build` page-data collection) does NOT open a
// connection or validate DATABASE_URL. Creation happens on first actual
// query at request time.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createPrismaClient(): PrismaClient {
  return new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
  });
}

function getPrisma(): PrismaClient {
  if (!globalForPrisma.prisma) {
    globalForPrisma.prisma = createPrismaClient();
  }
  return globalForPrisma.prisma;
}

export const db = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const client = getPrisma();
    const value = Reflect.get(client, prop, client);
    return typeof value === "function" ? value.bind(client) : value;
  },
});

export * from "@prisma/client";
export * from "./priceBand";
export * from "./commission";
export * from "./duplicateDetection";
export * from "./platformConfig";
export * from "./listingTransitions";
export * from "./mortgage";
export * from "./listingFeatures";
export * from "./youtube";
export * from "./servicePriceTiming";
export * from "./modelAsset";
export * from "./searchFilters";
export * from "./inspection";
export * from "./development";
export * from "./textLists";
export * from "./phone";
export * from "./redirect";

export * from "./services";