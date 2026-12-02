export type Room = {
  name: string;
  price: number;
  priceForTwo: number | null;
  priceForThree: number | null;
  extraPersonCharge: number;
  guests: number;
  size: number;
  available: number;
  bed: string;
  description: string;
  amenities: string[];
};

export type Booking = {
  id: string;
  bookingId: string;
  status: string;
  paymentStatus: string;
  name: string;
  email: string;
  phone: string;
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  rooms: number;
  total: number;
  payment: string;
  gstin: string;
  businessName: string;
};

export type PaymentReceipt = {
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
