import express from "express";
import { 
  createBooking, 
  getUserBookings, 
  getAllBookings, 
  updateBookingStatus,
  cancelBooking 
} from "../controllers/bookingController.js";

const router = express.Router();

// User bookings
router.post("/", createBooking); // Create booking
router.get("/user/:user_id", getUserBookings); // Get user's bookings
router.delete("/:booking_id", cancelBooking); // Cancel booking

// Admin bookings
router.get("/", getAllBookings); // Get all bookings (admin)
router.put("/:booking_id/status", updateBookingStatus); // Update booking status (admin)

export default router;