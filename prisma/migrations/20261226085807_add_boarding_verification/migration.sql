-- CreateEnum
CREATE TYPE "BoardingVerificationStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- AlterTable
ALTER TABLE "Boarding" ADD COLUMN     "verificationStatus" "BoardingVerificationStatus" NOT NULL DEFAULT 'PENDING';
