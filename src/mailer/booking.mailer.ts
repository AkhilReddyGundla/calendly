import { sendEmail } from "../config/nodemailer";
import { getBookingById } from "../repositories/bookings.repositry"

export const sendBookingConfirmationEmail = async(bookingId: number)=>{
    const booking = await getBookingById(bookingId);
    if(!booking || booking.status != 'SUCCESS')return;

    const when = booking.slot.startAt.toUTCString();
    const to = booking.inviteeEmail;
    const subject = `Booking Confirmation: ${bookingId}`;
    const html = `
                <p>Hello ${booking.inviteeName}</p>
                <p>Your booking for ${booking.eventType.title} on ${when} has been confirmed</p>
                <p>Thank you</p>    
            `

  
    await sendEmail(to, subject, html);
}