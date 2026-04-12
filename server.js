import dotenv from "dotenv";
dotenv.config();
import express from "express";
import pool from "./db/db.js";
import cors from "cors";
import authRoutes from "./routes/routes.js"
import carRoutes from "./routes/carRoutes.js"
import bookingRoutes from "./routes/bookingRoutes.js"


const app = express()
app.use(cors());
app.use(express.json());
const port = 5000;
const testDB = async () => {
  try {
    const res = await pool.query("SELECT NOW()");
    console.log("✅ PostgreSQL Connected:", res.rows[0]);
  } catch (error) {
    console.error("❌ Database connection error:", error);
  }
};

testDB()
app.use("/api/auth", authRoutes);
app.use("/uploads", express.static("uploads"));
// Use cars routes
app.use("/admin/cars", carRoutes);
app.use("/api/bookings", bookingRoutes);
app.get("/", (req,res)=>{
    res.send("app is running")
})
app.get("/users", async (req,res)=>{

    try {
        const users = await pool.query("SELECT * FROM users");
    res.json(users.rows);
    } catch (err) {
         res.status(500).json({ error: err.message });
        
    }
})

app.listen(port, ()=>{
    console.log(`port is running on ${port}`);
    
})


