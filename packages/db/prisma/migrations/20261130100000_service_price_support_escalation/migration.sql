-- Customer silence is not price acceptance. These timestamps make the 7-day
-- support escalation idempotent without settling or billing the proposal.
ALTER TABLE "ServiceRequest" ADD COLUMN "finalPriceEscalatedAt" TIMESTAMP(3);
ALTER TABLE "ServiceOccurrence" ADD COLUMN "finalPriceEscalatedAt" TIMESTAMP(3);
