/** Timing rules for customer-controlled Home Services final-price confirmation. */
export const SERVICE_PRICE_REMINDER_AFTER_HOURS = 48;
export const SERVICE_PRICE_ESCALATE_AFTER_DAYS = 7;
const HOUR_MS = 60 * 60 * 1000;
export const SERVICE_PRICE_REMINDER_AFTER_MS = SERVICE_PRICE_REMINDER_AFTER_HOURS * HOUR_MS;
export const SERVICE_PRICE_ESCALATE_AFTER_MS = SERVICE_PRICE_ESCALATE_AFTER_DAYS * 24 * HOUR_MS;

/** Support escalation point; this is NOT a price-acceptance deadline. */
export function supportEscalationAt(proposedAt: Date): Date {
  return new Date(proposedAt.getTime() + SERVICE_PRICE_ESCALATE_AFTER_MS);
}

export function formatSupportEscalationDate(proposedAt: Date): string {
  return supportEscalationAt(proposedAt).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Lagos" });
}
