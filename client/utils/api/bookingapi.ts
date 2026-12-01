import { bookingApi } from "../axios/axios"
import { ROUTES } from "../routes/routes"
import type { ApiRoom } from "../../modules/room/room.types"

type RoomListingResponse = {
  success: boolean;
  message: string;
  data?: ApiRoom[];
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