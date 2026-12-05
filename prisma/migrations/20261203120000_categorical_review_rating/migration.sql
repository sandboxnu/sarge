-- CreateEnum
CREATE TYPE "public"."PerformanceRating" AS ENUM ('EXCEEDING_EXPECTATIONS', 'MEETS_EXPECTATIONS', 'BELOW_EXPECTATIONS', 'NEEDS_DEVELOPMENT');

-- AlterTable
ALTER TABLE "public"."Review" ADD COLUMN "rating" "public"."PerformanceRating";

-- Backfill ratings from existing numeric scores
UPDATE "public"."Review" SET "rating" = CASE
    WHEN "score" >= 90 THEN 'EXCEEDING_EXPECTATIONS'::"public"."PerformanceRating"
    WHEN "score" >= 75 THEN 'MEETS_EXPECTATIONS'::"public"."PerformanceRating"
    WHEN "score" >= 60 THEN 'BELOW_EXPECTATIONS'::"public"."PerformanceRating"
    WHEN "score" IS NOT NULL THEN 'NEEDS_DEVELOPMENT'::"public"."PerformanceRating"
END;

-- AlterTable
ALTER TABLE "public"."Review" DROP COLUMN "score";
