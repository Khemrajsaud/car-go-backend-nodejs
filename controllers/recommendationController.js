import pool from "../db/db.js";

export const getRecommendations = async (req, res) => {
  try {
    const carId = req.params.id || req.params.carId;
    const fastApiBaseUrl = process.env.FASTAPI_URL?.trim() || "http://localhost:8000";

    const carResult = await pool.query("SELECT * FROM cars WHERE car_id = $1", [carId]);
    if (carResult.rows.length === 0) {
      return res.status(404).json({ error: "Car not found" });
    }

    const targetCar = carResult.rows[0];

    // Try AI recommendations first
    const aiRecommendations = await getAiRecommendations(fastApiBaseUrl, targetCar);
    if (aiRecommendations.length > 0) {
      return res.json(aiRecommendations.slice(0, 5));
    }

    // Fallback: similarity scoring from DB
    const allCarsResult = await pool.query("SELECT * FROM cars WHERE car_id != $1", [carId]);
    const recommendations = allCarsResult.rows
      .map((car) => ({ ...car, similarity: calculateSimilarity(targetCar, car) }))
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, 5);

    res.json(recommendations);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

async function getAiRecommendations(fastApiBaseUrl, targetCar) {
  try {
    const response = await fetch(`${fastApiBaseUrl}/recommend/by-vehicle?top_n=10`, {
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
        location: targetCar.location,
      }),
    });

    if (!response.ok) throw new Error(`FastAPI error: ${response.status}`);

    const payload = await response.json();
    const rawRecs = Array.isArray(payload)
      ? payload
      : payload.recommendations || payload.results || payload.data || [];

    if (rawRecs.length === 0) return [];

    // KNN CSV car_ids won't match DB car_ids.
    // Match by brand + model + type from our actual DB instead.
    const dbCarsResult = await pool.query(
      "SELECT * FROM cars WHERE car_id != $1",
      [targetCar.car_id]
    );
    const dbCars = dbCarsResult.rows;

    const matched = [];
    const usedDbIds = new Set();

    for (const rec of rawRecs) {
      if (matched.length >= 5) break;

      const recBrand = (rec.brand || "").toLowerCase();
      const recModel = (rec.model || "").toLowerCase();
      const recType = (rec.type || "").toLowerCase();

      // Find best matching DB car by brand+model+type
      let bestMatch = null;
      let bestScore = 0;

      for (const dbCar of dbCars) {
        if (usedDbIds.has(dbCar.car_id)) continue;

        let score = 0;
        if (dbCar.brand?.toLowerCase() === recBrand) score += 3;
        if (dbCar.model?.toLowerCase() === recModel) score += 3;
        if (dbCar.type?.toLowerCase() === recType) score += 2;
        if (dbCar.fuel_type?.toLowerCase() === (rec.fuel_type || "").toLowerCase()) score += 1;

        if (score > bestScore) {
          bestScore = score;
          bestMatch = dbCar;
        }
      }

      if (bestMatch && bestScore >= 2) {
        usedDbIds.add(bestMatch.car_id);
        // Similarity: convert KNN distance to a 0-100 score
        const similarity = Math.max(0, Math.round(100 - (rec.distance || 0) * 10));
        matched.push({ ...bestMatch, similarity });
      }
    }

    // If we couldn't match enough, fill with DB similarity fallback
    if (matched.length < 3) return [];

    return matched;
  } catch (error) {
    console.warn("FastAPI recommendation fallback:", error.message);
    return [];
  }
}

function calculateSimilarity(car1, car2) {
  let score = 0;
  if (car1.brand === car2.brand) score += 30;
  if (car1.type === car2.type) score += 25;
  if (car1.fuel_type === car2.fuel_type) score += 20;
  const priceDiff = Math.abs(car1.price_per_day - car2.price_per_day);
  score += Math.max(0, 15 - (priceDiff / 1000) * 5);
  if (car1.seating_capacity === car2.seating_capacity) score += 10;
  return score;
}
