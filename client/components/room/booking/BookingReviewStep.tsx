import type { Room } from "./types";
import { BookingPriceSummary } from "./BookingSteps";

const formatDate = (date: string) =>
  new Date(date + "T00:00:00").toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

type Props = {
  room: Room;
  nights: number;
  adults: number;
  children: number;
  rooms: number;
  checkIn: string;
  checkOut: string;
  fullName: string;
  email: string;
  phone: string;
  needGST: boolean;
  gstin: string;
  businessName: string;
  rate: number;
  subtotal: number;
  discount: number;
  discountAmount: number;
  gstRate: number;
  gst: number;
  total: number;
  couponInput: string;
  couponMessage: string;
  onCouponInputChange: (value: string) => void;
  onApplyCoupon: () => void;
};

export default function BookingReviewStep(props: Props) {
  return (
    <section className="next-step">
      <h3>Booking Summary</h3>

      <div className="review-card">
        <div className="review-image"></div>
        <div>
          <b>{props.room.name}</b>
          <small>{props.nights} Nights · {props.adults} Adults · {props.children} Children · {props.rooms} Rooms</small>
          <small>{formatDate(props.checkIn)} – {formatDate(props.checkOut)}</small>
        </div>
      </div>

      <div className="review-details">
        <div><span>Guest Name</span><b>{props.fullName}</b></div>
        <div><span>Email</span><b>{props.email}</b></div>
        <div><span>Phone</span><b>{props.phone}</b></div>
        <div><span>Check-in</span><b>{formatDate(props.checkIn)}</b></div>
        <div><span>Check-out</span><b>{formatDate(props.checkOut)}</b></div>
        {props.needGST && (
          <>
            <div><span>GSTIN</span><b>{props.gstin}</b></div>
            <div><span>Business</span><b>{props.businessName}</b></div>
          </>
        )}
      </div>

      <BookingPriceSummary
        rate={props.rate}
        nights={props.nights}
        rooms={props.rooms}
        subtotal={props.subtotal}
        discount={props.discount}
        discountAmount={props.discountAmount}
        gstRate={props.gstRate}
        gst={props.gst}
        total={props.total}
      />

      <div className="coupon-box">
        <input
          value={props.couponInput}
          onChange={(event) => props.onCouponInputChange(event.target.value)}
          placeholder="Coupon code (try URBAN10)"
        />
        <button type="button" onClick={props.onApplyCoupon}>Apply</button>
      </div>

      {props.couponMessage && (
        <p className={props.discount > 0 ? "coupon-success" : "coupon-error"}>{props.couponMessage}</p>
      )}
    </section>
  );
}
