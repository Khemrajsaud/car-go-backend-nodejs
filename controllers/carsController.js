// import pool from "../db/db.js";

// // Add a new car
// export const addCar = async (req, res) => {
//   try {
//     const {
//       car_id,
//       brand,
//       model,
//       type,
//       year,
//       price_per_day,
//       fuel_type,
//       seating_capacity,
//       location,
//       description
//     } = req.body;

//     const image = req.file ? req.file.path.replace(/\\/g, "/") : null;

//     const query = `
//       INSERT INTO cars (
//         car_id, brand, model, type, year,
//         price_per_day, fuel_type,
//         seating_capacity, location, description, image
//       )
//       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
//       RETURNING *;
//     `;

//     const values = [
//       car_id,
//       brand,
//       model,
//       type,
//       year,
//       price_per_day,
//       fuel_type,
//       seating_capacity,
//       location,
//       description,
//       image
//     ];

//     const result = await pool.query(query, values);

//     res.status(201).json({
//       message: "Car added successfully",
//       car: result.rows[0]
//     });

//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: "Internal Server Error" });
//   }
// };

// // Get all cars
// export const getCars = async (req, res) => {
//   try {
//     const result = await pool.query("SELECT * FROM cars ORDER BY brand ASC");
//     res.status(200).json(result.rows);
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: "Internal Server Error" });
//   }
// };


import pool from "../db/db.js";

// controllers/carsController.js
export const addCar = async (req, res) => {
  try {
    const {
      car_id, brand, model, type, year,
      price_per_day, fuel_type, seating_capacity,
      location, description
    } = req.body;

    const image = req.file ? req.file.path : null;

    // Use the EXACT order from your psql \d cars screenshot
    const query = `
      INSERT INTO cars (
        car_id, brand, model, type, year, 
        price_per_day, fuel_type, image, 
        seating_capacity, location, description
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING *;
    `;

    const values = [
      car_id,           // $1
      brand,            // $2
      model,            // $3
      type,             // $4
      year,             // $5
      price_per_day,    // $6
      fuel_type,        // $7
      image,            // $8 (Matches 'image' column in your screen)
      seating_capacity, // $9 (Matches 'seating_capacity' in your screen)
      location,         // $10
      description       // $11
    ];

    const result = await pool.query(query, values);

    res.status(201).json({
      message: "Car added successfully",
      car: result.rows[0]
    });

  } catch (err) {
    console.error("DETAILED ERROR:", err.message);
    res.status(500).json({ error: err.message });
  }
};
// 2. Export getCars
export const getCars = async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM cars ORDER BY brand ASC");
    res.status(200).json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal Server Error" });
  }
};