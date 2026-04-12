import pool from "../db/db.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

export const signup = async (req, res) => {
  try {
    const { name, email, password, phone,role } = req.body;
    //check user

    const userExit = await pool.query("SELECT * FROM users WHERE email = $1", [ email]);

    if (userExit.rows.length > 0) {
      return res.status(400).json({ message: "user has already exist" });
    }
    // hash password

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await pool.query(
      `INSERT INTO users (name, email, password, phone,role)
       VALUES ($1, $2, $3, $4,$5)
       RETURNING user_id, name, email, phone, role created_at`,
      [name, email, hashedPassword, phone , role || "user"],
    );
    res
      .status(201)
      .json({ message: "successfull user", user: newUser.rows[0] });
  } catch (err) {
    res.status(500).json({ err: err.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await pool.query("SELECT * FROM users WHERE email = $1", [email]);

    if (user.rows.length === 0)
      return res.status(400).json({ message: "invilade credentials" });

    const validPassword = await bcrypt.compare(password, user.rows[0].password);
    if (!validPassword)
      return res.status(400).json({ message: "Invalid credentials" });

    const token = jwt.sign(
      { user_id: user.rows[0].user_id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" },
    );

    res.json({
      message: "login successfull",
      token,
      user: {
        user_id: user.rows[0].user_id,
        id: user.rows[0].user_id,
        name: user.rows[0].name,
        email: user.rows[0].email,
        phone: user.rows[0].phone,
        role: user.rows[0].role,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
