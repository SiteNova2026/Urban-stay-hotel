
export interface CreateGuestInput {
    fullName: string;
    email: string;
    phone: string;
}

export interface BookingRoomInput {
    roomTypeId: string;
    adults: number;
    childAges: number[];
}

export interface CreateBookingInput {
    guest: CreateGuestInput;

    checkIn: string;
    checkOut: string;

    rooms: BookingRoomInput[];

    paymentType: "ONLINE" | "OFFLINE";

    specialRequests?: string;

    requiresGstInvoice?: boolean;
    gstin?: string;
    businessName?: string;
    billingAddress?: string;

    couponCode?: string;
}

export interface BookingPriceDetails {
    nights: number;
    subtotal: number;
    discountAmount: number;
    taxAmount: number;
    totalAmount: number;
}

export interface CreateBookingRepositoryInput {
    bookingNumber: string;

    guest: {
        fullName: string;
        email: string;
        phone: string;
    };

    checkIn: Date;
    checkOut: Date;

    paymentType: "ONLINE" | "OFFLINE";

    subtotal: number;
    discountAmount: number;
    taxAmount: number;
    totalAmount: number;
    couponCode?: string;

    specialRequests?: string;

    requiresGstInvoice: boolean;
    gstin?: string;
    businessName?: string;
    billingAddress?: string;

    rooms: {
        roomTypeId: string;
        roomTypeName: string;
        adults: number;
        childAges: number[];
        pricePerNight: number;
        totalPrice: number;
    }[];
}

export type CreateBookingResponse = {
    success: boolean;
    message: string;
    data?: {
        id: string;
        bookingNumber: string;
        status: string;
        paymentStatus: string;
        paymentType: "ONLINE" | "OFFLINE";
        totalAmount: number;
        receiptEmailSent?: boolean | null;
    };
};
