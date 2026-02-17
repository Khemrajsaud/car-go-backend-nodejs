import pool from "../db/db.js";

const FASTAPI_URL = "http://localhost:8000";

export const getRecommendations = async (req, res) => {
  try {
    const { carId } = req.params;
    
    const carResult = await pool.query("SELECT * FROM cars WHERE car_id = $1", [carId]);
    if (carResult.rows.length === 0) {
      return res.status(404).json({ error: "Car not found" });
    }

    const targetCar = carResult.rows[0];
    
    const response = await fetch(`${FASTAPI_URL}/recommend/by-vehicle?top_n=5`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        brand: targetCar.brand,
        model: targetCar.model,
        type: targetCar.type,
        year: targetCar.year,
        price_per_day: targetCar.price_per_day,
        fuel_type: targetCar.fuel_type,
        seating_capacity: targetCar.seating_capacity,
        location: targetCar.location
      })
    });

    if (!response.ok) {
      throw new Error("FastAPI recommendation failed");
    }

    const data = await response.json();
    res.json(data.recommendations);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal Server Error" });
  }
};
