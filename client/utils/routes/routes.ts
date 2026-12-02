export const ROUTES = {
//Booking Api Routes

ROOMLISTING : "/api/rooms",
SEARCH_BOOKING: "/api/booking/availability",
GET_BOOKING_BY_ID : (id: string) => `/api/bookings/${id}`,
GET_BOOKING_BY_NUMBER : (bookingNumber: string) => `/api/bookings/booking-number/${bookingNumber}`,






}