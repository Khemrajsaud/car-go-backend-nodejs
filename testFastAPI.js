// Test FastAPI Connection
// Run: node testFastAPI.js

const testFastAPI = async () => {
  try {
    console.log("🔍 Testing FastAPI connection...\n");

    // Test 1: Health Check
    const healthRes = await fetch("http://localhost:8000/health");
    const health = await healthRes.json();
    console.log("✅ Health Check:", health);

    // Test 2: Get Recommendations
    const recRes = await fetch("http://localhost:8000/recommend/by-vehicle?top_n=5", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        brand: "Toyota",
        model: "RAV4",
        type: "SUV",
        year: 2022,
        price_per_day: 8000,
        fuel_type: "Petrol",
        seating_capacity: 5,
        location: "Patan, Lalitpur"
      })
    });

    const recommendations = await recRes.json();
    console.log("\n✅ Recommendations received:", recommendations.recommendations.length);
    console.log("\n📸 Sample car with image:");
    console.log(recommendations.recommendations[0]);

  } catch (error) {
    console.error("❌ Error:", error.message);
    console.log("\n💡 Make sure FastAPI is running on port 8000");
    console.log("   Run: uvicorn api.main:app --reload --host 0.0.0.0 --port 8000");
  }
};

testFastAPI();
