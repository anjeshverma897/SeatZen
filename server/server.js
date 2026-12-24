
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const cookieParser = require("cookie-parser");
const path = require("path");

// =====================================
// 1. Load Environment Variables
// =====================================

dotenv.config({
  path: path.join(__dirname, ".env")
});

// =====================================
// 2. Import Routes
// =====================================

const authRoutes = require("./routes/authRoutes");
const trainRoutes = require("./routes/trainRoutes");
const seatInventoryRoutes = require("./routes/seatInventoryRoutes");
const bookingRoutes = require("./routes/bookingRoutes");

// =====================================
// 3. Initialize Express
// =====================================

const app = express();

// =====================================
// 4. Check Environment Configuration
// =====================================

console.log("Mongo URI loaded:", !!process.env.MONGO_URI);

// =====================================
// 5. Global Middleware
// =====================================

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// =====================================
// 6. Health Check API
// =====================================

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "SeatZen backend is running"
  });
});

// =====================================
// 7. API Routes
// =====================================

// Authentication APIs
app.use("/api/auth", authRoutes);

// Train Management APIs
app.use("/api/trains", trainRoutes);

// Seat Inventory APIs
app.use("/api/seat-inventory", seatInventoryRoutes);

// Booking APIs
app.use("/api/bookings", bookingRoutes);

// =====================================
// 8. Handle Unknown Routes
// =====================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found"
  });
});

// =====================================
// 9. Global Error Handler
// =====================================

app.use((err, req, res, next) => {
  console.error("Server Error:", err);

  res.status(err.status || 500).json({
    success: false,
    message:
      process.env.NODE_ENV === "production"
        ? "Internal server error"
        : err.message
  });
});

// =====================================
// 10. Start Server
// =====================================

const PORT = process.env.PORT || 8000;

const startServer = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing from .env file");
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing from .env file");
    }

    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected successfully");

    app.listen(PORT, () => {
      console.log(`SeatZen server running on port ${PORT}`);
    });

  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
