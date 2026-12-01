type Props = {
  payment: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
  upi: string;
  total: number;
  onPaymentChange: (value: string) => void;
  onCardNumberChange: (value: string) => void;
  onExpiryChange: (value: string) => void;
  onCvvChange: (value: string) => void;
  onUpiChange: (value: string) => void;
  money: (amount: number) => string;
};

const paymentOptions = [
  ["card", "Credit / Debit Card", "VISA · RuPay"],
  ["upi", "UPI", ""],
  ["net", "Net Banking", ""],
  ["wal", "Wallets", ""],
  ["hotel", "Pay at Hotel", ""],
];

export default function BookingPaymentStep({
  payment,
  cardNumber,
  expiry,
  cvv,
  upi,
  total,
  onPaymentChange,
  onCardNumberChange,
  onExpiryChange,
  onCvvChange,
  onUpiChange,
  money,
}: Props) {
  return (
    <section className="next-step">
      <h3>Choose Payment Method</h3>

      {paymentOptions.map(([value, label, detail]) => (
        <button
          type="button"
          key={value}
          className={`payment-option ${payment === value ? "selected" : ""}`}
          onClick={() => onPaymentChange(value)}
        >
          {payment === value ? "☑" : "○"} {label}
          <span>{detail}</span>
        </button>
      ))}

      {payment === "card" && (
        <>
          <div className="box form-box">
            <label>Card Number</label>
            <input
              inputMode="numeric"
              maxLength={19}
              value={cardNumber}
              onChange={(event) => onCardNumberChange(event.target.value.replace(/[^\d ]/g, ""))}
              placeholder="1234 5678 9012 3456"
            />
          </div>

          <div className="payment-grid">
            <div className="box form-box">
              <label>Expiry (MM/YY)</label>
              <input maxLength={5} value={expiry} onChange={(event) => onExpiryChange(event.target.value)} placeholder="08/28" />
            </div>

            <div className="box form-box">
              <label>CVV</label>
              <input type="password" maxLength={4} value={cvv} onChange={(event) => onCvvChange(event.target.value)} placeholder="CVV" />
            </div>
          </div>
        </>
      )}

      {payment === "upi" && (
        <div className="box form-box">
          <label>UPI ID</label>
          <input value={upi} onChange={(event) => onUpiChange(event.target.value)} placeholder="name@bank" />
        </div>
      )}

      <div className="payment-total">
        <span>Total Amount</span>
        <strong>{money(total)}</strong>
      </div>

      <p className="payment-note">
        This is a booking-flow demonstration. Connect a secure payment gateway before accepting real payments.
      </p>
    </section>
  );
}
