import { Suspense } from "react";
import Header from "@/components/layout/header";
import BookingSearch from "@/components/room/BookingSearch";
import RoomListing from "@/components/room/RoomListing";
import "../styles/rooms.scss";


export default function RoomsPage() {
    return (
        <>
        <Header />
        <main className="rooms-section" aria-label="Rooms page">
            <Suspense fallback={null}>
                <BookingSearch />
            </Suspense>
            <Suspense fallback={null}>
                <RoomListing />
            </Suspense>
        </main>
        </>
    );
}