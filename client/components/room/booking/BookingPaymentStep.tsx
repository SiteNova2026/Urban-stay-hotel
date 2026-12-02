type Props = {
  payment: string;
  onPaymentChange: (value: string) => void;
};

const paymentOptions = [
  ["online", "Online Payment", "Secure checkout by Razorpay"],
  ["hotel", "Pay at Hotel", ""],
];

export default function BookingPaymentStep({
  payment,
  onPaymentChange,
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

      <p className="payment-note">
        Online payments are completed securely in Razorpay Checkout. Card and UPI details are never entered on this site.
      </p>
      {payment !== "hotel" && (
        <p className="payment-note">
          The final payable amount saved with your booking will be shown in Razorpay Checkout.
        </p>
      )}
    </section>
  );
}
