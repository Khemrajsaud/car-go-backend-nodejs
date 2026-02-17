import express from "express";
import { createBooking } from "../controllers/bookingController.js";
// Optional: import { verifyToken } from "../middleware/auth.js"; 

const router = express.Router();

router.post("/", createBooking); // Add verifyToken here if users must be logged in

export default router;