export interface CreateRoomInput {
    name: string;
    maxOccupancy: number;
    totalRooms: number;
    priceForOne: number;
    priceForTwo?: number | null;
    priceForThree?: number | null;
    extraPersonCharge?: number;
    description?: string | null;
    isActive?: boolean;
}


export interface UpdateRoomInput {
    name?: string;
    maxOccupancy?: number;
    totalRooms?: number;
    priceForOne?: number;
    priceForTwo?: number | null;
    priceForThree?: number | null;
    extraPersonCharge?: number;
    description?: string | null;
    isActive?: boolean;
}


export interface ApiRoom {
    id: string;
    name: string;
    maxOccupancy: number;
    totalRooms: number;
    priceForOne: number | string;
    priceForTwo: number | string | null;
    priceForThree: number | string | null;
    extraPersonCharge: number | string;
    description: string | null;
    amenities?: string[];
}

export interface RoomSearchInput {
    checkIn: string;
    checkOut: string;
    rooms: number;
    adults: number;
    childAges: number[];
}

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


export type RoomListingResponse = {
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

export type RoomSearchResponse = {
  success: boolean;
  message: string;
  data?: RoomAvailability[];
};