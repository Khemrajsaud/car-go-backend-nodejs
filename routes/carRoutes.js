

import express from "express";
import pool from "../db/db.js"; // <--- 1. MUST IMPORT THIS TO FIX 500 ERROR
// import upload from "../middlerware/upload.js";

import { addCar, getCars, searchCars } from "../controllers/carsController.js";
import { updateCar, deleteCar } from "../controllers/manageCar.js";
import { getRecommendations } from "../controllers/recommendationController.js";
import { upload } from "../middlerware/cloudinaryConfig.js";
const router = express.Router();

// --- 2. COLLECTION ROUTES ---
router.post("/", upload.single("image"), addCar);
router.get("/", getCars); // This handles fetching all cars
router.get("/search/query", searchCars); // Search route (MUST be before /:id)

// --- 3. INDIVIDUAL CAR ROUTES ---

// GET a single car by ID (Place this BEFORE other :id routes for clarity)
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    // Query the database using the car_id column
    const car = await pool.query("SELECT * FROM cars WHERE car_id = $1", [id]);

    if (car.rows.length === 0) {
      return res.status(404).json({ error: "Car not found" });
    }

    res.json(car.rows[0]); 
  } catch (err) {
    console.error("Route Error:", err.message); // This helps you debug in the terminal
    res.status(500).json({ error: err.message });
  }
});

router.put("/:id", upload.single("image"), updateCar); // Edit
router.delete("/:id", deleteCar); // Delete

// Get recommendations for a specific car
router.get("/:id/recommendations", getRecommendations);

export default router;