
import pool from "../db/db.js";
import { v2 as cloudinary } from 'cloudinary'; // Import to handle cloud deletion if needed

// 1. Delete Car Logic
export const deleteCar = async (req, res) => {
  try {
    const { id } = req.params;

    // Optional: If you want to delete the image from Cloudinary too:
    /*
    const carData = await pool.query("SELECT image FROM cars WHERE car_id = $1", [id]);
    if (carData.rows.length > 0 && carData.rows[0].image) {
       // Extract public_id from the URL to delete from Cloudinary
       const publicId = carData.rows[0].image.split('/').pop().split('.')[0];
       await cloudinary.uploader.destroy(`cargo_fleet/${publicId}`);
    }
    */

    // Use car_id for the deletion query
    await pool.query("DELETE FROM cars WHERE car_id = $1", [id]);
    res.status(200).json({ message: "Vehicle removed successfully from database ✅" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// 2. Update Car Logic
export const updateCar = async (req, res) => {
  try {
    const { id } = req.params;
    const { brand, model, type, year, price_per_day, fuel_type, seating_capacity, location, description } = req.body;
    
    let query;
    let values;

    if (req.file) {
      // CLOUDINARY URL is in req.file.path
      const imagePath = req.file.path; 
      
      // Update with new image
      query = `UPDATE cars SET brand=$1, model=$2, type=$3, year=$4, price_per_day=$5, fuel_type=$6, image=$7, seating_capacity=$8, location=$9, description=$10 WHERE car_id=$11`;
      values = [brand, model, type, year, price_per_day, fuel_type, imagePath, seating_capacity, location, description, id];
    } else {
      // Update without changing the image
      query = `UPDATE cars SET brand=$1, model=$2, type=$3, year=$4, price_per_day=$5, fuel_type=$6, seating_capacity=$7, location=$8, description=$9 WHERE car_id=$10`;
      values = [brand, model, type, year, price_per_day, fuel_type, seating_capacity, location, description, id];
    }

    await pool.query(query, values);
    res.status(200).json({ message: "Car updated successfully ✅" });
  } catch (err) {
    console.error("Update Error:", err.message);
    res.status(500).json({ error: err.message });
  }
};