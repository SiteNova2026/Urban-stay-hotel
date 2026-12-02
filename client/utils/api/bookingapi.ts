import { bookingApi } from "../axios/axios"
import { ROUTES } from "../routes/routes"
import type { ApiRoom, RoomSearchInput } from "../../modules/room/room.types"

type RoomListingResponse = {
  success: boolean;
  message: string;
  data?: ApiRoom[];
};

export type RoomAvailability = {
  roomTypeId: string;
  roomTypeName: string;
  maxOccupancy: number;
  totalRooms: number;
  bookedRooms: number;
  availableRooms: number;
  priceForOne: number;
  priceForTwo: number | null;
  priceForThree: number | null;
};

type RoomSearchResponse = {
  success: boolean;
  message: string;
  data?: RoomAvailability[];
};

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
