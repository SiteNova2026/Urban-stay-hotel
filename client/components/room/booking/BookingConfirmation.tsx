import { useState } from "react";
import contact from "@/utils/json/contact.json";
import type { Booking, PaymentReceipt, Room } from "./types";

const formatDate = (date: string) => new Date(date + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const money = (amount: number) => "₹" + Math.round(amount).toLocaleString("en-IN");

const htmlEscapes: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (character) => htmlEscapes[character]);

export async function downloadPaymentReceipt(receipt: PaymentReceipt) {
  const logoResponse = await fetch("/images/logo.jpg");
  if (!logoResponse.ok) {
    throw new Error("Could not load the Urban Stay logo for the receipt.");
  }
  const logoBlob = await logoResponse.blob();
  const logoDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Could not prepare the Urban Stay logo for the receipt."));
      }
    };
    reader.onerror = () => reject(new Error("Could not read the Urban Stay logo."));
    reader.readAsDataURL(logoBlob);
  });

  const roomRows = receipt.rooms.map((item) =>
    `<tr><td>${escapeHtml(item.name)} × ${item.quantity}</td><td>${money(item.amount)}</td></tr>`
  ).join("");
  const html = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>Payment receipt ${escapeHtml(receipt.bookingNumber)}</title>
<style>
body{font:16px/1.5 Arial,sans-serif;color:#202124;max-width:760px;margin:40px auto;padding:0 24px}
header{display:flex;align-items:center;gap:20px;border-bottom:2px solid #174a3a;padding-bottom:18px}
header img{width:180px;height:auto;object-fit:contain}h1{color:#174a3a;margin:0}
table{width:100%;border-collapse:collapse;margin:24px 0}
th,td{text-align:left;padding:10px;border-bottom:1px solid #ddd}td:last-child,th:last-child{text-align:right}
.total{font-size:20px;font-weight:bold}.muted{color:#5f6368}
@media print{body{margin:0 auto}}
</style></head>
<body>
<header><img src="${logoDataUrl}" alt="Urban Stay logo"><div>
<h1>Urban Stay</h1><p>${escapeHtml(contact.address)}</p></div></header>
<h2>${receipt.paymentStatus === "PAID" ? "Payment Receipt" : "Booking Receipt"}</h2>
<p class="muted">Booking ${escapeHtml(receipt.bookingNumber)}</p>
<p><strong>Guest:</strong> ${escapeHtml(receipt.guestName)}<br>
<strong>Email:</strong> ${escapeHtml(receipt.guestEmail)}<br>
<strong>Check-in:</strong> ${escapeHtml(formatDate(receipt.checkIn))}<br>
<strong>Check-out:</strong> ${escapeHtml(formatDate(receipt.checkOut))}</p>
<table><thead><tr><th>Room</th><th>Amount</th></tr></thead><tbody>${roomRows}
<tr><td>Subtotal</td><td>${money(receipt.subtotal)}</td></tr>
${receipt.discountAmount > 0 ? `<tr><td>Discount</td><td>-${money(receipt.discountAmount)}</td></tr>` : ""}
${receipt.taxAmount > 0 ? `<tr><td>GST</td><td>${money(receipt.taxAmount)}</td></tr>` : ""}
<tr><td><strong>Total amount</strong></td><td><strong>${money(receipt.totalAmount)}</strong></td></tr>
<tr><td>Amount paid</td><td>${money(receipt.paidAmount)}</td></tr>
<tr><td><strong>Balance due</strong></td><td><strong>${money(receipt.balanceDue)}</strong></td></tr>
</tbody></table>
<p><strong>Payment method:</strong> ${escapeHtml(receipt.paymentMethod)}<br>
${receipt.paymentId ? `<strong>Payment reference:</strong> ${escapeHtml(receipt.paymentId)}<br>` : ""}
${receipt.paidAt ? `<strong>Paid at:</strong> ${escapeHtml(new Date(receipt.paidAt).toLocaleString("en-IN"))}` : ""}</p>
<p class="muted">${receipt.paymentStatus === "PAID" ? "This receipt confirms payment." : "This receipt confirms your booking; payment is due at the hotel."} It is not a GST tax invoice.</p>
</body></html>`;
  const file = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = `urban-stay-receipt-${receipt.bookingNumber.replace(/[^\w-]/g, "")}.html`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function BookingConfirmation({ booking, room, receipt, receiptEmailSent, onView }: { booking: Booking; room: Room; receipt?: PaymentReceipt | null; receiptEmailSent?: boolean | null; onView: () => void }) {
  const isPaid = booking.paymentStatus === "PAID";
  const [receiptError, setReceiptError] = useState("");

  const handleReceiptDownload = async () => {
    if (!receipt) return;
    setReceiptError("");
    try {
      await downloadPaymentReceipt(receipt);
    } catch (error) {
      console.error("Receipt download failed:", error);
      setReceiptError(
        error instanceof Error ? error.message : "Could not download the receipt."
      );
    }
  };

  return (
    <section className="confirmation">
      <div className="confirmation-tick">{isPaid ? "✓" : "!"}</div>
      <h2>{isPaid ? "Booking Confirmed!" : "Booking Request Received"}</h2>
      <p>{isPaid ? "Your payment was verified and your booking is confirmed." : "Your room is reserved. Payment is due at the hotel."}</p>
      <p className="payment-note">You’ll be redirected to the room listing in five minutes.</p>
      <div className="confirmation-card">
        <div><span>Booking ID</span><b>{booking.id}</b></div><div><span>Guest</span><b>{booking.name}</b></div><div><span>Email</span><b>{booking.email}</b></div><div><span>Room</span><b>{room.name} × {booking.rooms}</b></div>
        <div><span>Check-in</span><b>{formatDate(booking.checkIn)}</b></div><div><span>Check-out</span><b>{formatDate(booking.checkOut)}</b></div><div><span>Guests</span><b>{booking.adults} Adult{booking.adults === 1 ? "" : "s"}{booking.children > 0 && `, ${booking.children} Child${booking.children === 1 ? "" : "ren"}`}</b></div>
        {booking.gstin && <><div><span>GSTIN</span><b>{booking.gstin}</b></div><div><span>Business</span><b>{booking.businessName}</b></div></>}
        <div><span>Payment</span><b>{isPaid ? "Paid and verified" : "Pay at Hotel"}</b></div>
        <div><span>Amount Paid</span><b>{money(receipt?.paidAmount ?? 0)}</b></div>
        <div><span>Pending Balance</span><b>{money(receipt?.balanceDue ?? booking.total)}</b></div>
        <div className="confirmation-total"><span>Total Amount</span><strong>{money(booking.total)}</strong></div>
      </div>
      {receipt && (
        <button type="button" className="continue-btn" onClick={handleReceiptDownload}>
          Download {isPaid ? "Payment" : "Booking"} Receipt
        </button>
      )}
      {receiptEmailSent !== null && receiptEmailSent !== undefined && (
        <p role="status">
          {receiptEmailSent
            ? `${isPaid ? "Payment" : "Booking"} receipt emailed to ${booking.email}.`
            : `We could not email the ${isPaid ? "payment" : "booking"} receipt. You can download it here.`}
        </p>
      )}
      {receiptError && <p role="alert" className="warn">{receiptError}</p>}
      <button type="button" className="continue-btn" onClick={onView}>View My Booking</button>
    </section>
  );
}
