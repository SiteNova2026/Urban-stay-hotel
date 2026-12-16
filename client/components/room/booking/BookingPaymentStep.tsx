type Props = {
  payment: string;
  onPaymentChange: (value: string) => void;
};

const paymentOptions = [
  ["online", "Online Payment", "Temporarily unavailable"],
  ["hotel", "Pay at Hotel", ""],
];

export default function BookingPaymentStep({
  payment,
  onPaymentChange,
}: Props) {
  return (
    <section className="next-step payment-step">
      <h3>Choose Payment Method</h3>

      {paymentOptions.map(([value, label, detail]) => (
        <button
          type="button"
          key={value}
          className={`payment-option ${payment === value ? "selected" : ""}`}
          disabled={value === "online"}
          onClick={() => onPaymentChange(value)}
        >
          {payment === value ? "☑" : "○"} {label}
          <span>{detail}</span>
        </button>
      ))}

      <p className="payment-note">
        Online payment is temporarily unavailable. Please choose Pay at Hotel.
      </p>
    </section>
  );
}
