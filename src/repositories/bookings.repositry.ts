import { prisma } from "../config/database"
import { ListHostBookingDTO } from "../dtos/booking.dto";
import { Prisma } from "../prisma/client";
import { DbClient, getDbClient } from "./db-client";

type BookingFilters = Pick<ListHostBookingDTO, "status"> & {
    from?: Date;
    to?: Date;
};

interface CreateBookingData {
    slotId: string;
    inviteeEmail: string;
    inviteeName: string;
    inviteeNotes?: string;
    hostId: number;
    eventTypeId: number;
    meetLink: string,
}

export const findHostBookings = async(hostId: number, filters: BookingFilters)=>{
    const startAt: { gte?: Date; lte?: Date } = {};
    if (filters.from) {
        startAt.gte = filters.from;
    }
    if (filters.to) {
        startAt.lte = filters.to;
    }

    return prisma.bookings.findMany({
        where: {
            hostId,
            slot: {
                is: {
                    ...(Object.keys(startAt).length > 0 && { startAt }),
                    ...(filters.status && { status: filters.status }),
                },
            },
        },
        include: { 
            slot: true, 
            eventType: {
                select:{
                    id: true,
                    title: true,
                    slug: true,
                }
            }
        },
        orderBy: {
            slot: {startAt: "asc"},
        }
    });
};

export const createBooking = async(data: CreateBookingData, db: DbClient)=>{
    const client = getDbClient(db);

    return client.bookings.create({
        data:{
            ...data,
            status: "SUCCESS",
        },
        include:{
            slot: true,
        }
    });
}

export const getBookingById = async(id:number)=>{
    const booking = await prisma.bookings.findUnique({
        where:{
            id,
        },
        include:{
            slot: true,
            eventType: true,
            host: true,
        }
    })

    return booking;
}