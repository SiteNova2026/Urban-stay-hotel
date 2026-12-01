/*
  Warnings:

  - You are about to drop the column `children` on the `booking_rooms` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "booking_rooms" DROP COLUMN "children",
ADD COLUMN     "child_ages" INTEGER[] DEFAULT ARRAY[]::INTEGER[];
