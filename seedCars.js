/**
 * seedCars.js
 * Run: node seedCars.js
 * Reads the KNN CSV and bulk-inserts all cars into PostgreSQL with real images.
 */

import dotenv from "dotenv";
dotenv.config();

import fs from "fs";
import path from "path";
import { parse } from "csv-parse/sync";
import pool from "./db/db.js";

// ── Real Unsplash images by brand+model ──────────────────────────────────────
const CAR_IMAGES = {
  // Toyota
  "toyota corolla":      "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=800&auto=format&fit=crop",
  "toyota camry":        "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=800&auto=format&fit=crop",
  "toyota rav4":         "https://images.unsplash.com/photo-1568844293986-8d0400bd4745?w=800&auto=format&fit=crop",
  "toyota fortuner":     "https://images.unsplash.com/photo-1559416523-140ddc3d238c?w=800&auto=format&fit=crop",
  "toyota hilux":        "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&auto=format&fit=crop",
  "toyota land cruiser": "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800&auto=format&fit=crop",
  "toyota prius":        "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=800&auto=format&fit=crop",
  "toyota innova":       "https://images.unsplash.com/photo-1559416523-140ddc3d238c?w=800&auto=format&fit=crop",
  "toyota yaris":        "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?w=800&auto=format&fit=crop",
  "toyota vitz":         "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?w=800&auto=format&fit=crop",
  // Honda
  "honda civic":         "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=800&auto=format&fit=crop",
  "honda city":          "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=800&auto=format&fit=crop",
  "honda cr-v":          "https://images.unsplash.com/photo-1568844293986-8d0400bd4745?w=800&auto=format&fit=crop",
  "honda crv":           "https://images.unsplash.com/photo-1568844293986-8d0400bd4745?w=800&auto=format&fit=crop",
  "honda hr-v":          "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&auto=format&fit=crop",
  "honda hrv":           "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&auto=format&fit=crop",
  "honda jazz":          "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?w=800&auto=format&fit=crop",
  "honda brio":          "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?w=800&auto=format&fit=crop",
  // Hyundai
  "hyundai creta":       "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&auto=format&fit=crop",
  "hyundai tucson":      "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&auto=format&fit=crop",
  "hyundai i20":         "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?w=800&auto=format&fit=crop",
  "hyundai i10":         "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?w=800&auto=format&fit=crop",
  "hyundai elantra":     "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=800&auto=format&fit=crop",
  "hyundai ioniq":       "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=800&auto=format&fit=crop",
  "hyundai venue":       "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&auto=format&fit=crop",
  "hyundai santa fe":    "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800&auto=format&fit=crop",
  // Kia
  "kia seltos":          "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&auto=format&fit=crop",
  "kia sportage":        "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&auto=format&fit=crop",
  "kia sonet":           "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?w=800&auto=format&fit=crop",
  "kia carens":          "https://images.unsplash.com/photo-1559416523-140ddc3d238c?w=800&auto=format&fit=crop",
  "kia ev6":             "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=800&auto=format&fit=crop",
  "kia stinger":         "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=800&auto=format&fit=crop",
  // Suzuki
  "suzuki swift":        "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?w=800&auto=format&fit=crop",
  "suzuki vitara":       "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&auto=format&fit=crop",
  "suzuki ertiga":       "https://images.unsplash.com/photo-1559416523-140ddc3d238c?w=800&auto=format&fit=crop",
  "suzuki jimny":        "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&auto=format&fit=crop",
  "suzuki baleno":       "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?w=800&auto=format&fit=crop",
  "suzuki dzire":        "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=800&auto=format&fit=crop",
  // Nissan
  "nissan x-trail":      "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800&auto=format&fit=crop",
  "nissan xtrail":       "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800&auto=format&fit=crop",
  "nissan leaf":         "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=800&auto=format&fit=crop",
  "nissan patrol":       "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800&auto=format&fit=crop",
  "nissan magnite":      "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&auto=format&fit=crop",
  "nissan kicks":        "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&auto=format&fit=crop",
  // BYD
  "byd atto 3":          "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=800&auto=format&fit=crop",
  "byd seal":            "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=800&auto=format&fit=crop",
  "byd han":             "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=800&auto=format&fit=crop",
  "byd dolphin":         "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=800&auto=format&fit=crop",
  // MG
  "mg zs ev":            "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=800&auto=format&fit=crop",
  "mg zs":               "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&auto=format&fit=crop",
  "mg hs":               "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&auto=format&fit=crop",
  "mg 5":                "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=800&auto=format&fit=crop",
  "mg gloster":          "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800&auto=format&fit=crop",
  // Mitsubishi
  "mitsubishi outlander":"https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800&auto=format&fit=crop",
  "mitsubishi pajero":   "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800&auto=format&fit=crop",
  "mitsubishi eclipse cross": "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&auto=format&fit=crop",
  "mitsubishi montero":  "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800&auto=format&fit=crop",
  // Tata
  "tata nexon":          "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&auto=format&fit=crop",
  "tata harrier":        "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&auto=format&fit=crop",
  "tata punch":          "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?w=800&auto=format&fit=crop",
  "tata safari":         "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800&auto=format&fit=crop",
  "tata tiago":          "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?w=800&auto=format&fit=crop",
  // Mahindra
  "mahindra xuv700":     "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800&auto=format&fit=crop",
  "mahindra xuv300":     "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&auto=format&fit=crop",
  "mahindra scorpio":    "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&auto=format&fit=crop",
  "mahindra thar":       "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&auto=format&fit=crop",
  "mahindra bolero":     "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&auto=format&fit=crop",
};

// Fallback by car type
const TYPE_IMAGES = {
  "suv":       "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800&auto=format&fit=crop",
  "sedan":     "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=800&auto=format&fit=crop",
  "hatchback": "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?w=800&auto=format&fit=crop",
  "mpv":       "https://images.unsplash.com/photo-1559416523-140ddc3d238c?w=800&auto=format&fit=crop",
  "pickup":    "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&auto=format&fit=crop",
  "crossover": "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&auto=format&fit=crop",
  "electric":  "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=800&auto=format&fit=crop",
};

const DEFAULT_IMAGE = "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=800&auto=format&fit=crop";

function getRealImage(brand, model, type) {
  const key = `${brand} ${model}`.toLowerCase().trim();
  if (CAR_IMAGES[key]) return CAR_IMAGES[key];
  // partial brand match
  for (const [k, v] of Object.entries(CAR_IMAGES)) {
    if (k.startsWith(brand.toLowerCase())) return v;
  }
  return TYPE_IMAGES[type?.toLowerCase()] || DEFAULT_IMAGE;
}

// ── Main seed function ────────────────────────────────────────────────────────
async function seed() {
  const csvPath = path.resolve(
    "../../khem_project/khem_project/data/nepali_cars_knn_kathmandu_valley_1200.csv"
  );

  if (!fs.existsSync(csvPath)) {
    console.error("❌ CSV file not found at:", csvPath);
    console.log("   Make sure the path is correct relative to car-go/backend/");
    process.exit(1);
  }

  const raw = fs.readFileSync(csvPath, "utf-8");
  const rows = parse(raw, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  });

  console.log(`📦 Found ${rows.length} cars in CSV. Starting insert...`);

  let inserted = 0;
  let skipped = 0;

  for (const row of rows) {
    const realImage = getRealImage(row.brand, row.model, row.type);

    try {
      await pool.query(
        `INSERT INTO cars (car_id, brand, model, type, year, price_per_day, fuel_type, image, seating_capacity, location, description)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
         ON CONFLICT (car_id) DO UPDATE SET
           image = EXCLUDED.image,
           brand = EXCLUDED.brand,
           model = EXCLUDED.model,
           type  = EXCLUDED.type`,
        [
          row.car_id,
          row.brand,
          row.model,
          row.type,
          parseInt(row.year),
          parseFloat(row.price_per_day),
          row.fuel_type,
          realImage,
          parseInt(row.seating_capacity),
          row.location,
          row.description,
        ]
      );
      inserted++;
      if (inserted % 100 === 0) console.log(`  ✅ Inserted ${inserted}/${rows.length}...`);
    } catch (err) {
      console.warn(`  ⚠️  Skipped ${row.car_id} (${row.brand} ${row.model}): ${err.message}`);
      skipped++;
    }
  }

  console.log(`\n🎉 Done! Inserted: ${inserted}, Skipped: ${skipped}`);
  process.exit(0);
}

seed().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
