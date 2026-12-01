export function BookingStepIndicator({ step }: { step: number }) {
  const stepNames = ["Dates", "Guests", "Review", "Payment"];

  return (
    <div className="booking-steps">
      {stepNames.map((item, index) => {
        const number = index + 1;
        return (
          <div key={item} className={`step ${step === number ? "active" : step > number ? "completed" : ""}`}>
            <span>{step > number ? "✓" : number}</span>
            <small>{item}</small>
          </div>
        );
      })}
    </div>
  );
}

export function BookingPriceSummary({ rate, nights, rooms, subtotal, discount, discountAmount, gstRate, gst, total }: {
  rate: number; nights: number; rooms: number; subtotal: number; discount: number;
  discountAmount: number; gstRate: number; gst: number; total: number;
}) {
  const money = (amount: number) => "₹" + Math.round(amount).toLocaleString("en-IN");

  return (
    <div className="price-summary">
      <h3>Price Summary</h3>
      <div><span>{money(rate)} × {nights} Nights{rooms > 1 ? ` × ${rooms} Rooms` : ""}</span><span>{money(subtotal)}</span></div>
      {discount > 0 && <div><span>Coupon ({discount * 100}% off)</span><span>-{money(discountAmount)}</span></div>}
      <div><span>GST ({gstRate * 100}%)</span><span>{money(gst)}</span></div>
      <div className="total-row"><strong>Total Amount</strong><strong>{money(total)}</strong></div>
    </div>
  );
}
