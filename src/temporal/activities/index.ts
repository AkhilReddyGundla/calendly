import { sendBookingConfirmationEmail } from "../../mailer/booking.mailer";
import { RegenerateSlotsInput, regenerateHostSlots as runRegenerateHostSlots } from "../../services/slot.service";

//functions

export const regenerateHostSlotsActivity = async(input: RegenerateSlotsInput)=>{
    await runRegenerateHostSlots(input);
}

export const sendBookingConfirmationActivity = async(bookingId: number)=>{
    await sendBookingConfirmationEmail(bookingId);
}