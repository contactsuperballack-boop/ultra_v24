import { SERVICE_PRICE_ESCALATE_AFTER_MS, SERVICE_PRICE_REMINDER_AFTER_MS, type PrismaClient } from "@ultra/db";
import { notify } from "./notify";

/**
 * Customer-controlled final-price follow-up.
 * - At 48 hours, send one reminder.
 * - At 7 days, create one support follow-up ticket and notify both parties.
 * - Never confirm a price or accrue commission on customer silence.
 * Settlement remains limited to explicit customer confirmation or documented
 * administrator resolution in servicePriceSettlement.ts.
 */
export interface FollowUpFailure {
  kind: "request" | "occurrence";
  id: string;
  message: string;
}

export interface FollowUpResult {
  reminded: number;
  escalated: number;
  skipped: number;
  errors: FollowUpFailure[];
}

const BATCH_SIZE = 100;
function money(value: bigint | null | undefined) {
  return `₦${Number(value ?? 0n).toLocaleString("en-NG")}`;
}

export async function processPendingServicePrices(db: PrismaClient, now: Date = new Date()): Promise<FollowUpResult> {
  const result: FollowUpResult = { reminded: 0, escalated: 0, skipped: 0, errors: [] };
  const reminderCutoff = new Date(now.getTime() - SERVICE_PRICE_REMINDER_AFTER_MS);
  const escalationCutoff = new Date(now.getTime() - SERVICE_PRICE_ESCALATE_AFTER_MS);

  const dueRequests = await db.serviceRequest.findMany({
    where: { finalPriceStatus: "PENDING_CUSTOMER", commissionBilled: false, finalPriceEscalatedAt: null, finalPriceProposedAt: { lte: escalationCutoff } },
    orderBy: { finalPriceProposedAt: "asc" }, take: BATCH_SIZE,
    select: { id: true, customerId: true, providerProfileId: true, finalPriceProposedNaira: true, finalPriceProposedAt: true },
  });
  for (const request of dueRequests) {
    try {
      const ticket = await db.$transaction(async (tx) => {
        const claimed = await tx.serviceRequest.updateMany({ where: { id: request.id, finalPriceStatus: "PENDING_CUSTOMER", commissionBilled: false, finalPriceEscalatedAt: null }, data: { finalPriceEscalatedAt: now } });
        if (!claimed.count) return null;
        return tx.supportTicket.create({ data: {
          requesterId: request.customerId, serviceRequestId: request.id, category: "HOME_SERVICES", priority: "HIGH",
          subject: `Unanswered final price — service ${request.id}`,
          description: `A provider-submitted final price has remained unanswered for at least ${SERVICE_PRICE_ESCALATE_AFTER_MS / 86_400_000} days. No customer confirmation has been recorded and no commission has been accrued.\nService request: ${request.id}\nProposed price: ${money(request.finalPriceProposedNaira)}\nPlease contact both parties and record any resolution.`,
        } });
      });
      if (!ticket) { result.skipped += 1; continue; }
      const provider = await db.providerProfile.findUnique({ where: { id: request.providerProfileId }, select: { userId: true } });
      await notify(db, { userId: request.customerId, type: "SERVICE_FINAL_PRICE_REMINDER", title: "Your service price needs follow-up", body: "The proposed final price is still awaiting your decision. ULTRA support has been asked to follow up. No price has been accepted and no commission has been charged.", data: { serviceRequestId: request.id, supportTicketId: ticket.id } });
      if (provider) await notify(db, { userId: provider.userId, type: "SERVICE_FINAL_PRICE_REMINDER", title: "Final price awaiting customer confirmation", body: "The customer has not confirmed the proposed price. ULTRA support will follow up. No commission has been accrued.", data: { serviceRequestId: request.id, supportTicketId: ticket.id } });
      result.escalated += 1;
    } catch (error) {
      result.errors.push({ kind: "request", id: request.id, message: error instanceof Error ? error.message : String(error) });
    }
  }

  const dueOccurrences = await db.serviceOccurrence.findMany({
    where: { finalPriceStatus: "PENDING_CUSTOMER", commissionBilled: false, finalPriceEscalatedAt: null, finalPriceProposedAt: { lte: escalationCutoff } },
    orderBy: { finalPriceProposedAt: "asc" }, take: BATCH_SIZE,
    select: { id: true, finalPriceProposedNaira: true, agreement: { select: { customerId: true, requestId: true, providerProfileId: true } } },
  });
  for (const occurrence of dueOccurrences) {
    try {
      const ticket = await db.$transaction(async (tx) => {
        const claimed = await tx.serviceOccurrence.updateMany({ where: { id: occurrence.id, finalPriceStatus: "PENDING_CUSTOMER", commissionBilled: false, finalPriceEscalatedAt: null }, data: { finalPriceEscalatedAt: now } });
        if (!claimed.count) return null;
        return tx.supportTicket.create({ data: {
          requesterId: occurrence.agreement.customerId, serviceOccurrenceId: occurrence.id, category: "HOME_SERVICES", priority: "HIGH",
          subject: `Unanswered recurring visit price — ${occurrence.id}`,
          description: `A provider-submitted recurring visit price has remained unanswered for at least ${SERVICE_PRICE_ESCALATE_AFTER_MS / 86_400_000} days. No customer confirmation has been recorded and no commission has been accrued.\nOccurrence: ${occurrence.id}\nService request: ${occurrence.agreement.requestId}\nProposed price: ${money(occurrence.finalPriceProposedNaira)}\nPlease contact both parties and record any resolution.`,
        } });
      });
      if (!ticket) { result.skipped += 1; continue; }
      const provider = await db.providerProfile.findUnique({ where: { id: occurrence.agreement.providerProfileId }, select: { userId: true } });
      await notify(db, { userId: occurrence.agreement.customerId, type: "SERVICE_FINAL_PRICE_REMINDER", title: "Your visit price needs follow-up", body: "The proposed visit price is still awaiting your decision. ULTRA support has been asked to follow up. No price has been accepted and no commission has been charged.", data: { serviceRequestId: occurrence.agreement.requestId, occurrenceId: occurrence.id, supportTicketId: ticket.id } });
      if (provider) await notify(db, { userId: provider.userId, type: "SERVICE_FINAL_PRICE_REMINDER", title: "Visit price awaiting customer confirmation", body: "The customer has not confirmed the proposed visit price. ULTRA support will follow up. No commission has been accrued.", data: { serviceRequestId: occurrence.agreement.requestId, occurrenceId: occurrence.id, supportTicketId: ticket.id } });
      result.escalated += 1;
    } catch (error) {
      result.errors.push({ kind: "occurrence", id: occurrence.id, message: error instanceof Error ? error.message : String(error) });
    }
  }

  // Send one reminder only during the 48-hour-to-seven-day window. Once a
  // proposal is escalated, support owns follow-up and we do not send a second
  // automated reminder in the same or later run.
  const requestsToRemind = await db.serviceRequest.findMany({
    where: { finalPriceStatus: "PENDING_CUSTOMER", commissionBilled: false, finalPriceReminderSentAt: null, finalPriceEscalatedAt: null, finalPriceProposedAt: { lte: reminderCutoff, gt: escalationCutoff } },
    orderBy: { finalPriceProposedAt: "asc" }, take: BATCH_SIZE,
    select: { id: true, customerId: true, finalPriceProposedNaira: true, finalPriceProposedAt: true },
  });
  for (const request of requestsToRemind) {
    try {
      const claimed = await db.serviceRequest.updateMany({ where: { id: request.id, finalPriceStatus: "PENDING_CUSTOMER", commissionBilled: false, finalPriceReminderSentAt: null, finalPriceEscalatedAt: null }, data: { finalPriceReminderSentAt: now } });
      if (!claimed.count) { result.skipped += 1; continue; }
      await notify(db, { userId: request.customerId, type: "SERVICE_FINAL_PRICE_REMINDER", title: "Reminder: confirm your service price", body: `${money(request.finalPriceProposedNaira)} is waiting for your confirmation. If the amount is incorrect, raise a dispute. If it remains unanswered for seven days, ULTRA support will follow up; it will not be accepted automatically.`, data: { serviceRequestId: request.id } });
      result.reminded += 1;
    } catch (error) { result.errors.push({ kind: "request", id: request.id, message: error instanceof Error ? error.message : String(error) }); }
  }

  const occurrencesToRemind = await db.serviceOccurrence.findMany({
    where: { finalPriceStatus: "PENDING_CUSTOMER", commissionBilled: false, finalPriceReminderSentAt: null, finalPriceEscalatedAt: null, finalPriceProposedAt: { lte: reminderCutoff, gt: escalationCutoff } },
    orderBy: { finalPriceProposedAt: "asc" }, take: BATCH_SIZE,
    select: { id: true, finalPriceProposedNaira: true, agreement: { select: { customerId: true, requestId: true } } },
  });
  for (const occurrence of occurrencesToRemind) {
    try {
      const claimed = await db.serviceOccurrence.updateMany({ where: { id: occurrence.id, finalPriceStatus: "PENDING_CUSTOMER", commissionBilled: false, finalPriceReminderSentAt: null, finalPriceEscalatedAt: null }, data: { finalPriceReminderSentAt: now } });
      if (!claimed.count) { result.skipped += 1; continue; }
      await notify(db, { userId: occurrence.agreement.customerId, type: "SERVICE_FINAL_PRICE_REMINDER", title: "Reminder: confirm your visit price", body: `${money(occurrence.finalPriceProposedNaira)} is waiting for your confirmation. If the amount is incorrect, raise a dispute. If it remains unanswered for seven days, ULTRA support will follow up; it will not be accepted automatically.`, data: { serviceRequestId: occurrence.agreement.requestId, occurrenceId: occurrence.id } });
      result.reminded += 1;
    } catch (error) { result.errors.push({ kind: "occurrence", id: occurrence.id, message: error instanceof Error ? error.message : String(error) }); }
  }

  return result;
}
