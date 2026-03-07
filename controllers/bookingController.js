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
    res.status(500).json({ error: "Server error: Check if user ID is a valid UUID" });
  }
};

// Get user's own bookings
export const getUserBookings = async (req, res) => {
  try {
    const { user_id } = req.params;

    const bookings = await pool.query(
      `SELECT b.*, c.brand, c.model, c.image, c.type, c.fuel_type
       FROM booking b
       LEFT JOIN cars c ON b.car_id = c.car_id
       WHERE b.user_id = $1
       ORDER BY b.start_date DESC`,
      [user_id]
    );

    res.status(200).json(bookings.rows);
  } catch (err) {
    console.error("Error fetching bookings:", err.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

// Get all bookings (Admin only)
export const getAllBookings = async (req, res) => {
  try {
    const bookings = await pool.query(
      `SELECT b.*, c.brand, c.model, c.image, u.email, u.name
       FROM booking b
       LEFT JOIN cars c ON b.car_id = c.car_id
       LEFT JOIN users u ON b.user_id = u.user_id
       ORDER BY b.start_date DESC`
    );

    res.status(200).json(bookings.rows);
  } catch (err) {
    console.error("Error fetching bookings:", err.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

// Update booking status (Admin only)
export const updateBookingStatus = async (req, res) => {
  try {
    const { booking_id } = req.params;
    const { status } = req.body;

    // Validate status
    const validStatuses = ['pending', 'confirmed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    const result = await pool.query(
      `UPDATE booking SET status = $1 WHERE booking_id = $2 RETURNING *`,
      [status, booking_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Booking not found" });
    }

    res.status(200).json({
      message: `Booking ${status} successfully`,
      booking: result.rows[0]
    });
  } catch (err) {
    console.error("Error updating booking:", err.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

// Cancel booking
export const cancelBooking = async (req, res) => {
  try {
    const { booking_id } = req.params;

    const result = await pool.query(
      `UPDATE booking SET status = 'cancelled' WHERE booking_id = $1 RETURNING *`,
      [booking_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Booking not found" });
    }

    res.status(200).json({
      message: "Booking cancelled successfully",
      booking: result.rows[0]
    });
  } catch (err) {
    console.error("Error cancelling booking:", err.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};