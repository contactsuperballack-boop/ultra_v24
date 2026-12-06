import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { SERVICE_PRICE_ESCALATE_AFTER_DAYS, SERVICE_PRICE_ESCALATE_AFTER_MS, SERVICE_PRICE_REMINDER_AFTER_HOURS, SERVICE_PRICE_REMINDER_AFTER_MS, supportEscalationAt, formatSupportEscalationDate } from "../../src/servicePriceTiming";

const proposedAt = new Date("2026-12-01T09:00:00.000Z");

describe("service price follow-up timing", () => {
  test("one reminder after 48 hours and support escalation after 7 days", () => {
    assert.equal(SERVICE_PRICE_REMINDER_AFTER_HOURS, 48);
    assert.equal(SERVICE_PRICE_ESCALATE_AFTER_DAYS, 7);
    assert.equal(SERVICE_PRICE_REMINDER_AFTER_MS, 48 * 3_600_000);
    assert.equal(SERVICE_PRICE_ESCALATE_AFTER_MS, 7 * 24 * 3_600_000);
    assert.ok(SERVICE_PRICE_REMINDER_AFTER_MS < SERVICE_PRICE_ESCALATE_AFTER_MS);
  });
  test("support escalation is seven days after proposal and is not an acceptance deadline", () => {
    assert.equal(supportEscalationAt(proposedAt).toISOString(), "2026-12-08T09:00:00.000Z");
  });
  test("customer-facing escalation date uses the Lagos calendar", () => {
    assert.match(formatSupportEscalationDate(new Date("2026-12-01T23:30:00.000Z")), /9/);
  });
});
