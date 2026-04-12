import pool from "../db/db.js";

export const createBooking = async (req, res) => {
  try {
    const { user_id, car_id, start_date, end_date } = req.body;

    const carQuery = await pool.query("SELECT price_per_day FROM cars WHERE car_id = $1", [car_id]);
    if (carQuery.rows.length === 0) {
      return res.status(404).json({ error: "Vehicle not found in database" });
    }

    const pricePerDay = carQuery.rows[0].price_per_day;
    const start = new Date(start_date);
    const end = new Date(end_date);
    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));

    if (days <= 0) {
      return res.status(400).json({ error: "Return date must be at least 1 day after pickup" });
    }

    const totalPrice = days * pricePerDay;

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
    res.status(500).json({ error: err.message });
  }
};

export const getUserBookings = async (req, res) => {
  try {
    const { user_id } = req.params;
    const result = await pool.query(
      `SELECT b.*, c.brand, c.model, c.type, c.image, c.fuel_type, c.seating_capacity, c.location
       FROM booking b
       JOIN cars c ON b.car_id = c.car_id
       WHERE b.user_id = $1
       ORDER BY b.created_at DESC`,
      [user_id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

export const getAllBookings = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT b.*, c.brand, c.model, c.type, c.image, c.price_per_day,
              u.name as user_name, u.email as user_email
       FROM booking b
       JOIN cars c ON b.car_id = c.car_id
       JOIN users u ON b.user_id = u.user_id
       ORDER BY b.created_at DESC`
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

export const updateBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!["confirmed", "cancelled", "completed", "pending"].includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }
    const result = await pool.query(
      `UPDATE booking SET status = $1 WHERE booking_id = $2 RETURNING *`,
      [status, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Booking not found" });
    }
    res.json({ message: "Status updated", booking: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};