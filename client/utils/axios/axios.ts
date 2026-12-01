import axios from "axios";

const baseURL = process.env.VITE_BASE_API_URL || "http://localhost:3000";

export const adminApi = axios.create({
    baseURL,
    withCredentials: true,
});

export const bookingApi = axios.create({
    baseURL,
    withCredentials: false,
});
