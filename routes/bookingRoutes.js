import express from "express";
import { createBooking, getUserBookings, getAllBookings, updateBookingStatus } from "../controllers/bookingController.js";

const router = express.Router();

router.post("/", createBooking);
router.get("/all", getAllBookings);
router.get("/user/:user_id", getUserBookings);
router.patch("/:id/status", updateBookingStatus);

export default router;
