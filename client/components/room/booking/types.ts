export type Room = {
  name: string;
  price: number;
  guests: number;
  size: number;
  available: number;
  bed: string;
  description: string;
  amenities: string[];
};

export type Booking = {
  id: string;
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
