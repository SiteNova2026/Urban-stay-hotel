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