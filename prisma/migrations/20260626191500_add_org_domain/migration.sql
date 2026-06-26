-- +goose Up
-- Add domain column to Organization (nullable, unique)
ALTER TABLE "Organization" ADD COLUMN "domain" TEXT;

-- Create unique index for Organization.domain (SQLite allows multiple NULLs)
CREATE UNIQUE INDEX "Organization_domain_key" ON "Organization"("domain");

-- Add unique constraint/index for Invoice.jobId (if not present)
CREATE UNIQUE INDEX IF NOT EXISTS "Invoice_jobId_key" ON "Invoice"("jobId");

-- Add unique constraint/index for Quotation.convertedToInvoiceId (if not present)
CREATE UNIQUE INDEX IF NOT EXISTS "Quotation_convertedToInvoiceId_key" ON "Quotation"("convertedToInvoiceId");

-- +goose Down
-- Down migration: remove constraints and column
DROP INDEX IF EXISTS "Organization_domain_key";
ALTER TABLE "Organization" DROP COLUMN "domain";

DROP INDEX IF EXISTS "Invoice_jobId_key";
DROP INDEX IF EXISTS "Quotation_convertedToInvoiceId_key";
