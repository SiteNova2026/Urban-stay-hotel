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
}

export interface RoomSearchInput {
    checkIn: string;
    checkOut: string;
    rooms: number;
    adults: number;
    childAges: number[];
}