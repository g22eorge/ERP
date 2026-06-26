-- +goose Up
ALTER TABLE "Organization" ADD COLUMN "logoUrl" TEXT;
ALTER TABLE "Organization" ADD COLUMN "primaryColor" TEXT;

-- +goose Down
ALTER TABLE "Organization" DROP COLUMN IF EXISTS "logoUrl";
ALTER TABLE "Organization" DROP COLUMN IF EXISTS "primaryColor";
