/*
  Warnings:

  - A unique constraint covering the columns `[idempotency_key]` on the table `booking_payments` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "booking_payments" ADD COLUMN     "idempotency_key" VARCHAR(100);

-- CreateIndex
CREATE UNIQUE INDEX "booking_payments_idempotency_key_key" ON "booking_payments"("idempotency_key");
