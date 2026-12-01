/*
  Warnings:

  - A unique constraint covering the columns `[gateway_order_id]` on the table `booking_payments` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "booking_payments_gateway_order_id_key" ON "booking_payments"("gateway_order_id");
