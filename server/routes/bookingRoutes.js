
const express = require("express");
const router = express.Router();

const {
  createBooking,
  getMyBookings,
  getBookingByPNR,
  cancelBooking
} = require("../controllers/bookingController");

const { protect } = require("../middleware/authMiddleware");

// Create booking
router.post("/", protect, createBooking);

// Get logged-in user's bookings
router.get("/my-bookings", protect, getMyBookings);

// Get booking using PNR
router.get("/pnr/:pnr", protect, getBookingByPNR);

// cancel 
router.put("/:id/cancel", protect, cancelBooking);
module.exports = router;
