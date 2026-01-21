/*
  Warnings:

  - The values [DESIGN] on the enum `ProjectStage` will be removed. If these variants are still used in the database, this will fail.

*/
-- CreateEnum
CREATE TYPE "ProjectPhase" AS ENUM ('DESIGN', 'CONSTRUCTION');

-- CreateEnum
CREATE TYPE "DesignStage" AS ENUM ('MEASUREMENT', 'SCHEMATIC', 'CONSTRUCTION_DRAWING', 'QUOTATION', 'CONTRACT');

-- CreateEnum
CREATE TYPE "ConstructionStage" AS ENUM ('DEMOLITION', 'WATER_ELECTRIC', 'TILING', 'CARPENTRY', 'PAINTING', 'INSTALLATION', 'ACCEPTANCE', 'COMPLETED');

-- AlterEnum
BEGIN;
CREATE TYPE "ProjectStage_new" AS ENUM ('MEASUREMENT', 'SCHEMATIC', 'CONSTRUCTION_DRAWING', 'QUOTATION', 'CONTRACT', 'DEMOLITION', 'WATER_ELECTRIC', 'TILING', 'CARPENTRY', 'PAINTING', 'INSTALLATION', 'ACCEPTANCE', 'COMPLETED');
ALTER TABLE "DecorationProject" ALTER COLUMN "stage" DROP DEFAULT;
ALTER TABLE "DecorationProject" ALTER COLUMN "stage" TYPE "ProjectStage_new" USING ("stage"::text::"ProjectStage_new");
ALTER TABLE "ProjectProgress" ALTER COLUMN "stage" TYPE "ProjectStage_new" USING ("stage"::text::"ProjectStage_new");
ALTER TYPE "ProjectStage" RENAME TO "ProjectStage_old";
ALTER TYPE "ProjectStage_new" RENAME TO "ProjectStage";
DROP TYPE "ProjectStage_old";
ALTER TABLE "DecorationProject" ALTER COLUMN "stage" SET DEFAULT 'MEASUREMENT';
COMMIT;

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "UserRole" ADD VALUE 'DESIGNER';
ALTER TYPE "UserRole" ADD VALUE 'CONTRACTOR';

-- AlterTable
ALTER TABLE "DecorationProject" ADD COLUMN     "constructionStage" "ConstructionStage",
ADD COLUMN     "designStage" "DesignStage",
ADD COLUMN     "phase" "ProjectPhase" NOT NULL DEFAULT 'DESIGN';
