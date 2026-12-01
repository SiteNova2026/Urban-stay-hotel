
import { NextRequest } from "next/server";
import { paymentController } from "./../../../../modules/payment/payment.controller";

export async function POST(request: NextRequest) {
    return paymentController.verifyPayment(request);
}
