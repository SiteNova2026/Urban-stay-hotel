
"use client";

import { useState } from "react";
import { loadRazorpayScript } from "@/lib/razorpay-checkout";

const BOOKING_ID = "eb96a39f-f67d-4caf-9d4c-1641ed967bef";
const IDEMPOTENCY_KEY = "urban-stay-test-001";

export default function PaymentTestPage() {
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    async function handlePayment() {
        try {
            setLoading(true);
            setMessage("");

            // 1. Load Razorpay Checkout
            const loaded = await loadRazorpayScript();

            if (!loaded) {
                throw new Error("Unable to load Razorpay Checkout");
            }

            // 2. Create Razorpay order from backend
            const response = await fetch("/api/payment/order", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    bookingId: BOOKING_ID,
                    idempotencyKey: IDEMPOTENCY_KEY,
                }),
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Order creation failed");
            }

            const order = result.data;

            // 3. Open Razorpay Checkout
            const options = {
                key: order.keyId,
                amount: order.amount,
                currency: order.currency,
                name: "Urban Stay",
                description: "Hotel Booking Payment",
                order_id: order.orderId,

                handler: async function (paymentResponse: {
                    razorpay_payment_id: string;
                    razorpay_order_id: string;
                    razorpay_signature: string;
                }) {
                    // 4. Verify payment with backend
                    const verifyResponse = await fetch("/api/payment/verify", {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                        },
                        body: JSON.stringify({
                            bookingId: BOOKING_ID,
                            ...paymentResponse,
                        }),
                    });

                    const verifyResult = await verifyResponse.json();

                    if (!verifyResponse.ok || !verifyResult.success) {
                        setMessage(
                            verifyResult.message || "Payment verification failed"
                        );
                        return;
                    }

                    setMessage("Payment successful! Booking confirmed.");
                },

                modal: {
                    ondismiss: function () {
                        setMessage("Payment checkout was closed.");
                    },
                },

                theme: {
                    color: "#2563eb",
                },
            };

            const razorpay = new window.Razorpay(options);
            razorpay.open();

        } catch (error) {
            setMessage(
                error instanceof Error
                    ? error.message
                    : "Something went wrong"
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="min-h-screen flex items-center justify-center p-6">
            <div className="w-full max-w-md rounded-xl border p-6">
                <h1 className="text-2xl font-bold">
                    Urban Stay Payment Test
                </h1>

                <p className="mt-3 text-gray-600">
                    Booking Amount: ₹5,600
                </p>

                <button
                    onClick={handlePayment}
                    disabled={loading}
                    className="mt-6 w-full rounded-lg bg-blue-600 px-4 py-3 text-white disabled:opacity-50"
                >
                    {loading ? "Processing..." : "Pay ₹5,600"}
                </button>

                {message && (
                    <p className="mt-4 text-sm">
                        {message}
                    </p>
                )}
            </div>
        </main>
    );
}
