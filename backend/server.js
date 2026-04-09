// server.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const authRoutes   = require("./routes/authRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const mongoose = require("mongoose");


const experienceRoutes = require("./routes/experienceRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const promoRoutes = require("./routes/promoRoutes");
const seed = require("./seed");

const app = express();

// ✅ CORS setup (works for BOTH local + deployed)
app.use(
  cors({
    origin: [
      "http://localhost:3000",              // local frontend
      "https://bookit-1-8w80.onrender.com",
        "http://localhost:5173"
    ],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE","PATCH"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json());

// ✅ Routes
app.use("/experiences", experienceRoutes);
app.use("/bookings", bookingRoutes);
app.use("/promo", promoRoutes);
app.use("/auth",    authRoutes);
app.use("/reviews", reviewRoutes);

// ✅ Port
const PORT = process.env.PORT || 4000;

// ✅ MongoDB connection (clean version)
mongoose
  .connect(process.env.MONGO_URI)
  .then(async () => {
    console.log("✅ Connected to MongoDB Atlas");

    // Seed only if needed (optional safeguard)
    await seed();

    app.listen(PORT, () =>
      console.log(`🚀 Server running at http://localhost:${PORT}`)
    );
  })
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err);
  });