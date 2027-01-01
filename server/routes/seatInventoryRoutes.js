
const express = require("express");
const router = express.Router();

const {
  createSeatInventory,
  getSeatAvailability,
  lockSeats,
  releaseSeats
} = require("../controllers/seatInventoryController");

const {
  protect,
  adminOnly
} = require("../middleware/authMiddleware");

router.post("/", protect, adminOnly, createSeatInventory);
router.get("/availability", protect, getSeatAvailability);

router.post("/lock", protect, lockSeats);
router.post("/release", protect, releaseSeats);
module.exports = router;
