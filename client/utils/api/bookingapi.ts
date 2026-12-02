import { bookingApi } from "../axios/axios"
import { ROUTES } from "../routes/routes"
import type { ApiRoom, RoomSearchInput, RoomListingResponse, RoomAvailability, RoomSearchResponse } from "../../modules/room/room.types"
import type { CreateBookingInput, CreateBookingResponse } from "../../modules/booking/booking.types";

export const roomListing = async (): Promise<ApiRoom[]> => {
  try {
    const response = await bookingApi.get<RoomListingResponse>(ROUTES.ROOMLISTING);
    if (!Array.isArray(response.data.data)) {
      throw new Error(response.data.message || "Invalid room listing response");
    }
    return response.data.data;
  } catch (error) {
    console.error("Error fetching room listing:", error)
    throw error
  }
  
}

export const searchBooking = async (data: RoomSearchInput): Promise<RoomAvailability[]> => {
  try {
    const params = new URLSearchParams({
      checkIn: data.checkIn,
      checkOut: data.checkOut,
      rooms: String(data.rooms),
      adults: String(data.adults),
      children: String(data.childAges.length),
      ages: data.childAges.join(","),
    });

    const response = await bookingApi.get<RoomSearchResponse>(
      `${ROUTES.SEARCH_BOOKING}?${params.toString()}`
    );

    if (!response.data.success || !Array.isArray(response.data.data)) {
      throw new Error(response.data.message || "Invalid room availability response");
    }

    return response.data.data;
  } catch (error) {
    console.error("Error searching booking:", error);
    throw error;
  }
}


export const getRoomById = async (id: string): Promise<ApiRoom | null> => {
  try {
    const response = await bookingApi.get<{ success: boolean; message: string; data?: ApiRoom }>(
      ROUTES.GET_ROOM_BY_ID(id),
    );
    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.message || "Invalid room listing response");
    }
    return response.data.data;
  } catch (error) {
    console.error("Error fetching room by ID:", error);
    throw error;
  }
};

export const createBooking = async (
  data: CreateBookingInput
): Promise<CreateBookingResponse["data"]> => {
  try {
    const response = await bookingApi.post<CreateBookingResponse>(
      ROUTES.CREATE_BOOKING,
      data
    );

    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.message || "Booking creation failed");
    }

    return response.data.data;
  } catch (error) {
    console.error("Error creating booking:", error);
    throw error;
  }
};