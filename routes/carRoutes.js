
import express from "express";
import pool from "../db/db.js"; 

import { addCar, getCars } from "../controllers/carsController.js";
import { updateCar, deleteCar } from "../controllers/manageCar.js";
import { getRecommendations } from "../controllers/recommendationController.js";
import { upload } from "../middlerware/cloudinaryConfig.js";
const router = express.Router();

router.post("/", upload.single("image"), addCar);
router.get("/", getCars); 


router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const car = await pool.query("SELECT * FROM cars WHERE car_id = $1", [id]);

    if (car.rows.length === 0) {
      return res.status(404).json({ error: "Car not found" });
    }

    res.json(car.rows[0]); 
  } catch (err) {
    console.error("Route Error:", err.message); 
    res.status(500).json({ error: err.message });
  }
});

router.put("/:id", upload.single("image"), updateCar); 
router.delete("/:id", deleteCar); 

router.get("/:id/recommendations", getRecommendations);

export default router;