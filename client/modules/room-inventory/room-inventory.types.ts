export interface CreateRoomInput {
    roomNumber: string;
    roomTypeId: string;
    floor?: number | null;
    isActive?: boolean;
}

export interface UpdateRoomInput {
    roomNumber?: string;
    roomTypeId?: string;
    floor?: number | null;
    isActive?: boolean;
}