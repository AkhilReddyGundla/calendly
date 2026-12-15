import {Request, Response} from 'express'
import { CreateBookingDTO, ListHostBookingDTO } from '../dtos/booking.dto';
import { sendSuccess } from '../utils/api-response';
import { createBookingPessimistically, listHostBookings } from '../services/booking.service';

export const createBooking = async(req: Request, res:Response)=>{
    const userId = req.userId;
    const data: CreateBookingDTO = req.body;
    const booking = await createBookingPessimistically(userId, data);
    sendSuccess(res, booking, "Successfully created booking");
}

export const listBookings = async(req: Request, res: Response)=>{
    const hostId = req.userId;
    const data: ListHostBookingDTO = res.locals.validatedQuery;
    const bookings = await listHostBookings(hostId, data);
    sendSuccess(res, bookings, "Successfully retrieved bookings");
}