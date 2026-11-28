-- CreateTable
CREATE TABLE "room_types" (
    "id" UUID NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "max_occupancy" INTEGER NOT NULL,
    "total_rooms" INTEGER NOT NULL DEFAULT 0,
    "price_for_one" DECIMAL(10,2) NOT NULL,
    "price_for_two" DECIMAL(10,2),
    "price_for_three" DECIMAL(10,2),
    "extra_person_charge" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "description" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "room_types_pkey" PRIMARY KEY ("id")
);
