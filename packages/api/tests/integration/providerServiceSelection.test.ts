import { describe, test, expect, beforeEach } from "vitest";
import { db } from "@ultra/db";
import { resetDatabase } from "./setup";
import { createAuthedCaller } from "./testHelpers";

describe("provider registers in one service group and one service (integration — requires real DATABASE_URL)", () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  const application = (categories: ("PAINTING" | "FURNITURE" | "PLUMBING" | "SOLAR")[]) => ({
    businessName: "Finishline Painters",
    categories,
    idDocumentUrl: "verification-doc/test-user/id.pdf",
  });

  test("one service in one group is accepted and stored", async () => {
    const { caller, user } = await createAuthedCaller({ role: "PROVIDER", phone: "+2348035550001" });
    await caller.providers.applyForVerification(application(["PAINTING"]));
    const profile = await db.providerProfile.findUniqueOrThrow({ where: { userId: user.id } });
    expect(profile.categories).toEqual(["PAINTING"]);
    expect(profile.verificationStatus).toBe("PENDING_REVIEW");
  });

  test("services from two groups are rejected", async () => {
    const { caller, user } = await createAuthedCaller({ role: "PROVIDER", phone: "+2348035550002" });
    await expect(caller.providers.applyForVerification(application(["PAINTING", "PLUMBING"]))).rejects.toMatchObject({ code: "BAD_REQUEST" });
    expect(await db.providerProfile.count({ where: { userId: user.id } })).toBe(0);
  });

  test("two services in the same group are rejected while the limit is one", async () => {
    const { caller } = await createAuthedCaller({ role: "PROVIDER", phone: "+2348035550003" });
    await expect(caller.providers.applyForVerification(application(["PAINTING", "FURNITURE"]))).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });
});
