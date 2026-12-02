import nodemailer from "nodemailer";
import PDFDocument from "pdfkit";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

type PaymentReceiptEmail = {
    bookingNumber: string;
    guestName: string;
    guestEmail: string;
    checkIn: string;
    checkOut: string;
    rooms: { name: string; quantity: number; amount: number }[];
    subtotal: number;
    discountAmount: number;
    taxAmount: number;
    totalAmount: number;
    paymentStatus: "PAID" | "UNPAID";
    paymentMethod: string;
    paidAmount: number;
    balanceDue: number;
    paymentId?: string;
    paidAt?: string;
};

const escapeHtml = (value: string) =>
    value.replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
    })[character] ?? character);

const money = (amount: number) => `₹${Math.round(amount).toLocaleString("en-IN")}`;
const pdfMoney = (amount: number) => `INR ${Math.round(amount).toLocaleString("en-IN")}`;

const createReceiptPdf = (receipt: PaymentReceiptEmail, logo: Buffer) =>
    new Promise<Buffer>((resolve, reject) => {
        const document = new PDFDocument({
            size: "A4", margin: 50, info: {
                Title: `Urban Stay Receipt ${receipt.bookingNumber}`,
                Author: "Urban Stay",
                Subject: receipt.paymentStatus === "PAID" ? "Payment receipt" : "Booking receipt",
            }
        });
        const chunks: Buffer[] = [];

        document.on("data", (chunk: Buffer) => chunks.push(chunk));
        document.on("end", () => resolve(Buffer.concat(chunks)));
        document.on("error", reject);

        const brown = "#4A3525";
        const gold = "#C7A45B";
        const muted = "#766653";
        const pageWidth = document.page.width - document.page.margins.left - document.page.margins.right;

        document.rect(0, 0, document.page.width, 8).fill(gold);
        document.image(logo, 50, 38, { width: 150 });
        document.moveDown(3);
        document.fillColor(muted).font("Helvetica-Bold").fontSize(10)
            .text("URBAN STAY · MADURAI", 50, 150);

        const isPaid = receipt.paymentStatus === "PAID";
        document.fillColor(brown).font("Helvetica").fontSize(26)
            .text(isPaid ? "Payment Receipt" : "Booking Receipt", 50, 172);

        document.roundedRect(50, 210, pageWidth, 62, 4).fill("#F7F1E7");
        document.fillColor(muted).font("Helvetica").fontSize(10);
        document.text("BOOKING REFERENCE", 68, 224, { continued: false });
        document.fillColor(brown).font("Helvetica-Bold").fontSize(15)
            .text(receipt.bookingNumber, 68, 242);
        document.fillColor(muted).font("Helvetica").fontSize(10)
            .text("STATUS", 390, 224);
        document.fillColor(gold).font("Helvetica-Bold").fontSize(12)
            .text(isPaid ? "PAID" : "PAY AT HOTEL", 390, 242);

        document.fillColor(brown).font("Helvetica-Bold").fontSize(11)
            .text("Guest", 50, 300);
        document.font("Helvetica").fillColor(muted).text(receipt.guestName, 120, 300);
        document.fillColor(brown).font("Helvetica-Bold").text("Stay", 50, 322);
        document.font("Helvetica").fillColor(muted)
            .text(`${receipt.checkIn} to ${receipt.checkOut}`, 120, 322);
        document.fillColor(brown).font("Helvetica-Bold").text("Payment method", 50, 344);
        document.font("Helvetica").fillColor(muted).text(receipt.paymentMethod, 150, 344);

        let y = 390;
        document.moveTo(50, y - 12).lineTo(545, y - 12).strokeColor(gold).stroke();
        document.fillColor(brown).font("Helvetica-Bold").fontSize(11)
            .text("Stay details", 50, y);
        document.text("Amount", 480, y, { width: 65, align: "right" });
        y += 25;

        document.font("Helvetica").fontSize(10).fillColor(brown);
        for (const room of receipt.rooms) {
            document.text(`${room.name} x ${room.quantity}`, 50, y, { width: 370 });
            document.text(pdfMoney(room.amount), 450, y, { width: 95, align: "right" });
            y += 22;
        }

        const totals: Array<[string, number, boolean]> = [
            ["Subtotal", receipt.subtotal, false],
            ...(receipt.discountAmount > 0 ? [["Discount", -receipt.discountAmount, false] as [string, number, boolean]] : []),
            ...(receipt.taxAmount > 0 ? [["GST", receipt.taxAmount, false] as [string, number, boolean]] : []),
            ["Total amount", receipt.totalAmount, true],
            ["Amount paid", receipt.paidAmount, false],
            ["Balance due", receipt.balanceDue, true],
        ];

        y += 8;
        document.moveTo(50, y).lineTo(545, y).strokeColor("#E8DFD1").stroke();
        y += 12;
        for (const [label, amount, bold] of totals) {
            document.fillColor(bold ? brown : muted)
                .font(bold ? "Helvetica-Bold" : "Helvetica")
                .fontSize(bold ? 12 : 10)
                .text(label, 50, y);
            document.text(pdfMoney(amount), 450, y, { width: 95, align: "right" });
            y += 24;
        }

        if (receipt.paymentId || receipt.paidAt) {
            y += 8;
            document.fillColor(muted).font("Helvetica").fontSize(9);
            if (receipt.paymentId) document.text(`Payment reference: ${receipt.paymentId}`, 50, y);
            if (receipt.paidAt) document.text(`Paid at: ${receipt.paidAt}`, 50, y + 16);
        }

        document.rect(0, 742, document.page.width, 100).fill(brown);
        document.fillColor("#F7F1E7").font("Helvetica-Bold").fontSize(11)
            .text("Thank you for choosing Urban Stay", 50, 768, { align: "center", width: 495 });
        document.fillColor("#DFC58E").font("Helvetica").fontSize(9)
            .text("This receipt is not a GST tax invoice.", 50, 792, { align: "center", width: 495 });

        document.end();
    });

export async function sendBookingReceiptEmail(receipt: PaymentReceiptEmail) {
    const host = process.env.SMTP_HOST;
    const user = process.env.SMTP_USER;
    const password = process.env.SMTP_PASSWORD;
    const from = process.env.SMTP_FROM || user;

    if (!host || !user || !password || !from) {
        console.warn("Payment receipt email skipped: SMTP settings are incomplete.");
        return false;
    }

    const transport = nodemailer.createTransport({
        host,
        port: Number(process.env.SMTP_PORT) || 587,
        secure: process.env.SMTP_SECURE === "true",
        auth: { user, pass: password },
    });

    const roomRows = receipt.rooms.map((room) =>
        `<tr><td style="padding:13px 10px;border-bottom:1px solid #e8dfd1;color:#4a392b">${escapeHtml(room.name)} × ${room.quantity}</td><td align="right" style="padding:13px 10px;border-bottom:1px solid #e8dfd1;color:#4a392b;white-space:nowrap">${money(room.amount)}</td></tr>`
    ).join("");
    const isPaid = receipt.paymentStatus === "PAID";
    const subject = `Urban Stay ${isPaid ? "payment" : "booking"} receipt ${receipt.bookingNumber}`;
    const text = [
        `${isPaid ? "Payment" : "Booking"} receipt for booking ${receipt.bookingNumber}`,
        `Guest: ${receipt.guestName}`,
        `Stay: ${receipt.checkIn} to ${receipt.checkOut}`,
        `Total amount: ${money(receipt.totalAmount)}`,
        `Amount paid: ${money(receipt.paidAmount)}`,
        `Balance due: ${money(receipt.balanceDue)}`,
        ...(receipt.paymentId ? [`Payment reference: ${receipt.paymentId}`] : []),
    ].join("\n");
    const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background-color:#f4efe5;color:#45372b;font-family:Arial,Helvetica,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f4efe5;width:100%">
<tr><td align="center" style="padding:30px 12px">
<table role="presentation" width="620" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:620px;background-color:#fffdf8;border:1px solid #e4d8c6">
<tr><td align="center" style="padding:22px 24px 18px;background-color:#ffffff;border-bottom:4px solid #c7a45b">
<img src="cid:urban-stay-logo" width="180" alt="Urban Stay" style="display:block;width:180px;max-width:100%;height:auto;border:0">
</td></tr>
<tr><td style="padding:30px 34px 8px">
<p style="margin:0 0 8px;color:#98733b;font-size:12px;font-weight:bold;letter-spacing:1.5px;text-transform:uppercase">Urban Stay · Madurai</p>
<h1 style="margin:0;color:#4a3525;font-family:Georgia,'Times New Roman',serif;font-size:30px;font-weight:normal;line-height:1.2">${isPaid ? "Payment Receipt" : "Booking Receipt"}</h1>
<p style="margin:12px 0 0;color:#766653;font-size:14px;line-height:1.6">${isPaid ? "Your payment has been received. Thank you for choosing Urban Stay." : "Your room is reserved. Payment is due at the hotel."}</p>
</td></tr>
<tr><td style="padding:20px 34px 8px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f7f1e7;border-left:3px solid #c7a45b">
<tr><td style="padding:14px 16px;color:#766653;font-size:13px">BOOKING REFERENCE<br><strong style="display:inline-block;margin-top:4px;color:#4a3525;font-size:17px">${escapeHtml(receipt.bookingNumber)}</strong></td>
<td align="right" style="padding:14px 16px;color:#766653;font-size:13px">STATUS<br><strong style="display:inline-block;margin-top:4px;color:#8a6734;font-size:14px">${isPaid ? "PAID" : "PAY AT HOTEL"}</strong></td></tr>
</table>
</td></tr>
<tr><td style="padding:18px 34px 8px">
<p style="margin:0;color:#4a3525;font-size:14px;line-height:1.8"><strong>Guest</strong> &nbsp; ${escapeHtml(receipt.guestName)}<br><strong>Stay</strong> &nbsp; ${escapeHtml(receipt.checkIn)} to ${escapeHtml(receipt.checkOut)}<br><strong>Payment method</strong> &nbsp; ${escapeHtml(receipt.paymentMethod)}</p>
</td></tr>
<tr><td style="padding:16px 34px 8px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-collapse:collapse">
<tr><th align="left" style="padding:10px;border-bottom:2px solid #c7a45b;color:#765b3e;font-size:12px;letter-spacing:1px;text-transform:uppercase">Stay details</th><th align="right" style="padding:10px;border-bottom:2px solid #c7a45b;color:#765b3e;font-size:12px;letter-spacing:1px;text-transform:uppercase">Amount</th></tr>
${roomRows}
<tr><td style="padding:10px;color:#766653">Subtotal</td><td align="right" style="padding:10px;color:#4a392b">${money(receipt.subtotal)}</td></tr>
${receipt.discountAmount > 0 ? `<tr><td style="padding:8px 10px;color:#766653">Discount</td><td align="right" style="padding:8px 10px;color:#4a392b">-${money(receipt.discountAmount)}</td></tr>` : ""}
${receipt.taxAmount > 0 ? `<tr><td style="padding:8px 10px;color:#766653">GST</td><td align="right" style="padding:8px 10px;color:#4a392b">${money(receipt.taxAmount)}</td></tr>` : ""}
<tr><td style="padding:12px 10px;border-top:1px solid #e8dfd1;color:#4a3525;font-size:16px;font-weight:bold">Total amount</td><td align="right" style="padding:12px 10px;border-top:1px solid #e8dfd1;color:#4a3525;font-size:16px;font-weight:bold;white-space:nowrap">${money(receipt.totalAmount)}</td></tr>
<tr><td style="padding:8px 10px;color:#766653">Amount paid</td><td align="right" style="padding:8px 10px;color:#4a392b">${money(receipt.paidAmount)}</td></tr>
<tr><td style="padding:8px 10px 12px;color:#4a3525;font-weight:bold">Balance due</td><td align="right" style="padding:8px 10px 12px;color:#4a3525;font-weight:bold">${money(receipt.balanceDue)}</td></tr>
</table>
</td></tr>
${receipt.paymentId || receipt.paidAt ? `<tr><td style="padding:8px 34px 18px;color:#766653;font-size:12px;line-height:1.8">${receipt.paymentId ? `Payment reference: ${escapeHtml(receipt.paymentId)}<br>` : ""}${receipt.paidAt ? `Paid at: ${escapeHtml(receipt.paidAt)}` : ""}</td></tr>` : ""}
<tr><td style="padding:20px 34px;background-color:#4a3525;color:#f7f1e7;text-align:center;font-size:12px;line-height:1.7">We look forward to welcoming you.<br><span style="color:#dfc58e">This receipt is not a GST tax invoice.</span></td></tr>
</table>
</td></tr></table></body></html>`;

    const logoPath = join(process.cwd(), "public", "images", "logo.jpg");
    const logo = await readFile(logoPath);
    const receiptPdf = await createReceiptPdf(receipt, logo);

    await transport.sendMail({
        from,
        to: receipt.guestEmail,
        subject,
        text,
        html,
        attachments: [{
            filename: "urban-stay-logo.jpg",
            content: logo,
            cid: "urban-stay-logo",
        }, {
            filename: `urban-stay-receipt-${receipt.bookingNumber.replace(/[^a-zA-Z0-9_-]/g, "")}.pdf`,
            content: receiptPdf,
            contentType: "application/pdf",
        }],
    });
    return true;
}