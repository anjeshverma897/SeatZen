
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const cookieParser = require("cookie-parser");
const path = require("path");
const http = require("http");
const { Server } = require("socket.io");

const cron = require("node-cron");
const releaseExpiredSeatLocks = require("./utils/seatLockCleanup");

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
// 4. Create HTTP Server
// =====================================

const server = http.createServer(app);

// =====================================
// 5. Initialize Socket.IO
// =====================================

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true
  }
});

// Make Socket.IO accessible inside controllers
app.set("io", io);

// =====================================
// 6. Socket.IO Events
// =====================================

io.on("connection", (socket) => {
  console.log("Socket connected:", socket.id);

  // Join a particular seat inventory room
  socket.on("join-seat-inventory", (inventoryId) => {
    if (
      typeof inventoryId !== "string" ||
      !mongoose.isValidObjectId(inventoryId)
    ) {
      return;
    }

    const room = `seat-inventory-${inventoryId}`;

    socket.join(room);

    console.log(`${socket.id} joined ${room}`);
  });

  // Leave inventory room
  socket.on("leave-seat-inventory", (inventoryId) => {
    if (
      typeof inventoryId !== "string" ||
      !mongoose.isValidObjectId(inventoryId)
    ) {
      return;
    }

    socket.leave(`seat-inventory-${inventoryId}`);
  });

  socket.on("disconnect", () => {
    console.log("Socket disconnected:", socket.id);
  });
});

// =====================================
// 7. Check Environment Configuration
// =====================================

console.log("Mongo URI loaded:", !!process.env.MONGO_URI);

// =====================================
// 8. Global Middleware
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
// 9. Health Check API
// =====================================

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "SeatZen backend is running"
  });
});

// =====================================
// 10. API Routes
// =====================================

app.use("/api/auth", authRoutes);
app.use("/api/trains", trainRoutes);
app.use("/api/seat-inventory", seatInventoryRoutes);
app.use("/api/bookings", bookingRoutes);

// =====================================
// 11. Handle Unknown Routes
// =====================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found"
  });
});

// =====================================
// 12. Global Error Handler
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
// 13. Start Server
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

    // Start expired seat-lock cleanup every minute
    cron.schedule("* * * * *", async () => {
      try {
        await releaseExpiredSeatLocks(io);
      } catch (error) {
        console.error("Cron seat cleanup error:", error);
      }
    });

    server.listen(PORT, () => {
      console.log(`SeatZen server running on port ${PORT}`);
    });

  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
