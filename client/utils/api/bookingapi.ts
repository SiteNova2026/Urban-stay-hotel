import { bookingApi } from "../axios/axios"
import { ROUTES } from "../routes/routes"

export const roomListing = async() => {
  try {
    const response = await bookingApi.get(ROUTES.ROOMLISTING)
    return response.data
  }catch (error) {
    console.error("Error fetching room listing:", error)
    throw error
  }
}