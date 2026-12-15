import { Router } from "express";
import { requireUserId } from "../middleware/require-user-id";
import { validate, validateParams, validateQuery } from "../middleware/validate";
import { createBookingSchema, listHostBookingQuerySchema } from "../dtos/booking.dto";
import { createBooking, listBookings } from "../controllers/booking.controller";

export const bookingRouter:Router = Router();

bookingRouter.use(requireUserId);


bookingRouter.post('/', validate(createBookingSchema), createBooking);

bookingRouter.get('/list', validateQuery(listHostBookingQuerySchema), listBookings);