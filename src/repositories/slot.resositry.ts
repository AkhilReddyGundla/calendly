import { DateTime } from "luxon";
import { prisma } from "../config/database"
import { EventType } from "../generated/prisma";
import { TimeWindow } from "../utils/slot-helper";
import { DbClient, getDbClient } from "./db-client";
import { Prisma } from "../generated/prisma/index.js";

export interface SlotUpsertData {
    hostId: number;
    eventTypeId: number;
    startAt: Date;
    endAt: Date;
    duration: number;
  }

export const getBookedSlotsForHostInRange = async(hostId: number, startDate: Date, endDate: Date)=>{
    const bookings = await  prisma.slots.findMany({
        where :{
            hostId,
            startAt : {
                gte : startDate,
                lte: endDate,
            },
            status: 'RESERVED',
        }
    });

    return bookings;
}

export const upsertAvailableSlots = async(slotsData: SlotUpsertData[]) =>{
    if(slotsData.length === 0)return [];

    const operations = slotsData.map((slot) => 
        prisma.slots.upsert({
            where: {
                eventTypeId_startAt_endAt: {
                    eventTypeId: slot.eventTypeId,
                    startAt : slot.startAt,
                    endAt: slot.endAt,
                }
            },

            create: {
                hostId: slot.hostId,
                eventTypeId: slot.eventTypeId,
                startAt: slot.startAt,
                endAt: slot.endAt,
                duration: slot.duration,
                status: 'AVAILABLE',
            },
            
            update: {
                status: 'AVAILABLE'
            }
        })
    );

    return prisma.$transaction(operations);
}


export const getFutureSlots = async(eventTypeId: number, from: DateTime, to: DateTime)=>{
    const slots = await prisma.slots.findMany({
        where: {
            eventTypeId,
            startAt : {gte: from.toJSDate(), lte: to.toJSDate()},
            status: {in: ['AVAILABLE', 'RESERVED']},
        }
    });

    return slots;
}


export const cancelSlot = async(slotId: string)=>{
    prisma.slots.update({
        where : {
            id: slotId
        },
        data: {
            status : 'CANCELLED',
        }
    });
}


export const cancelSlotsByIds = async(slotIds: string[])=>{
    if(slotIds.length === 0)return 0;

    return prisma.slots.updateMany({
        where: {
            id: {in: slotIds},
            status: 'AVAILABLE',
        },

        data: {
            status: 'CANCELLED',
        }
    });
}


export const findSlotById = async(id: string, db: DbClient)=>{
    const client = getDbClient(db);
    return client.slots.findUnique({
        where: {id},
    });
}

export const lockForUpdates = async(id: string, db: DbClient)=>{
    const client = getDbClient(db);
    return client.$queryRaw<{id: string}[]> `
        SELECT id from slots where id = ${id} FOR UPDATE
    `
}

export const markedSlotBookedIfAvaliable = async(id: string, db: DbClient)=>{
    const client = getDbClient(db);
    return client.slots.updateMany({
        where: {
            id,
            status: "AVAILABLE"
        },
        data:{
            status: "RESERVED"
        }
    });
}


export const createBooking = async(data: Prisma.BookingsUncheckedCreateInput, db: DbClient)=>{
    const client = getDbClient(db);

    return client.bookings.create({
        data,
        include:{
            slot: true,
        }
    })
}