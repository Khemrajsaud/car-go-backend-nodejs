import pool from "../db/db.js";

export const createBooking = async (req, res) => {
  try {
    const { user_id, car_id, start_date, end_date } = req.body;

    // 1. Validate car_id exists and get price
    const carQuery = await pool.query("SELECT price_per_day FROM cars WHERE car_id = $1", [car_id]);
    if (carQuery.rows.length === 0) {
      return res.status(404).json({ error: "Vehicle not found in database" });
    }

    const pricePerDay = carQuery.rows[0].price_per_day;

    // 2. Date Calculation
    const start = new Date(start_date);
    const end = new Date(end_date);
    const diffTime = end - start;
    const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (days <= 0) {
      return res.status(400).json({ error: "Return date must be at least 1 day after pickup" });
    }

    const totalPrice = days * pricePerDay;

    // 3. Insert into DB (Ensure user_id is a valid UUID string from frontend)
    const newBooking = await pool.query(
      `INSERT INTO booking (user_id, car_id, start_date, end_date, total_price, status) 
       VALUES ($1, $2, $3, $4, $5, 'pending') RETURNING *`,
      [user_id, car_id, start_date, end_date, totalPrice]
    );

    res.status(201).json({ 
      message: "Booking initiated successfully!", 
      booking: newBooking.rows[0] 
    });
  } catch (err) {
    console.error("DETAILED DB ERROR:", err.hint || err.message); 
    // This console.log in your terminal will tell you if the UUID format is wrong
    res.status(500).json({ error: "Server error: Check if user ID is a valid UUID" });
  }
};