import {prisma} from "../config/database.js"
import {CreateBookingDTO} from "../dtos/booking.dto.js"
import { Slots } from "../generated/prisma/index.js";
import { createBooking, findSlotById, lockForUpdates, markedSlotBookedIfAvaliable } from "../repositories/slot.resositry.js";
import { badRequest, conflict, forbidden, notFound } from "../utils/api-error.js";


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
                throw conflict("Slot is no longer available");
            }

            const data = {
                slotId: dto.slotId,
                inviteeName: dto.inviteeName,
                inviteeEmail: dto.inviteeEmail,
                inviteeNotes: dto.inviteeNotes,
                status: 'SUCCESS' as const,
                hostId: isValidSlot.hostId,
                eventTypeId: isValidSlot.eventTypeId,
                meetLink: '',
            };

            return createBooking(data, tx);
        }
    )

    return{
        booking:{
            id: booking.id
        }
    }
}