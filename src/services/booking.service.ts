import {prisma} from "../config/database.js"
import {CreateBookingDTO, ListHostBookingDTO} from "../dtos/booking.dto.js"
import { Slots } from "../generated/prisma/index.js";
import { createBooking, findHostBookings } from "../repositories/bookings.repositry.js";
import { findSlotById, lockForUpdates, markedSlotBookedIfAvaliable } from "../repositories/slot.resositry.js";
import { startBookingConfirmationWorkflow, startRegenerateHostSlotsWorkflow } from "../temporal/client.js";
import { badRequest, conflict, forbidden, notFound } from "../utils/api-error.js";
import { DateTime } from "luxon";


const validateSlotForBooking = (slot: Slots | null)=>{
    if(!slot){
        throw notFound('Slot is not found');
    }

    if(slot.status !== 'AVAILABLE'){
        throw badRequest('Slot is not available');
    }

    if(slot.startAt <= new Date()){
        throw badRequest('Slot is already started');
    }

    return slot;
}

const regenerateHostSlots = async(hostId: number, slotStartAt: Date)=>{
    const host = await prisma.user.findUnique({
        where: {id: hostId},
        select: {timeZone: true},
    });
    if (!host) {
        throw notFound("Host is not found");
    }

    const date = DateTime.fromJSDate(slotStartAt, {zone: host.timeZone}).toFormat("yyyy-MM-dd");
    await startRegenerateHostSlotsWorkflow({
        hostId,
        from: date,
        to: date
    })

    console.log(`[BOOKING] triggering slot regeneration logic for host ${hostId} on ${date}`);
}

const formatBooking = (booking: {
    id: number,
    status: string,
    slot: {startAt: Date, endAt: Date}
})=>{
    return {
        booking:{
            id: booking.id,
            status: booking.status,
            startAt: booking.slot.startAt.toISOString(),
            endAt: booking.slot.endAt.toISOString(),
        }
    }
}

const postBookingActions = async(hostId: number, booking:{
    id: number,
    status: string,
    slot:{startAt: Date, endAt: Date}
})=>{
    await regenerateHostSlots(hostId, booking.slot.startAt);
    await startBookingConfirmationWorkflow(booking.id);
    return formatBooking(booking);
}

export const createBookingPessimistically = async(userId: number, dto: CreateBookingDTO)=>{
    const booking = await prisma.$transaction(
        async(tx)=>{
            const locked = await lockForUpdates(dto.slotId, tx);
            if(locked.length === 0){
                throw notFound('Slot is not found');
            }

            const slot = await findSlotById(dto.slotId, tx);

            const isValidSlot = validateSlotForBooking(slot);


            if (isValidSlot.hostId !== userId) {
                throw forbidden("You can only book slots belonging to your account");
            }

            const updated = await markedSlotBookedIfAvaliable(dto.slotId, tx);
            if (updated.count !== 1) {
                throw badRequest("Slot is no longer available");
            }

            const data = {
                slotId: dto.slotId,
                inviteeName: dto.inviteeName,
                inviteeEmail: dto.inviteeEmail,
                inviteeNotes: dto.inviteeNotes,
                status: 'SUCCESS',
                hostId: isValidSlot.hostId,
                eventTypeId: isValidSlot.eventTypeId,
                meetLink: '',
            };
            return createBooking(data, tx);
        }
    )
    
    return postBookingActions(userId, booking);
}

export const listHostBookings = async(hostId: number, dto: ListHostBookingDTO)=>{
   const from = dto.from ? DateTime.fromISO(dto.from, {zone: 'UTC'}).startOf("day").toJSDate() : undefined;
   const to = dto.to ? DateTime.fromISO(dto.to, {zone: "UTC"}).endOf("day").toJSDate() : undefined;

   
    const bookings = await findHostBookings(hostId, {
        status: dto.status,
        from,
        to
    });
    return bookings;
};