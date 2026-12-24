
const express = require("express");
const router = express.Router();

const {
  createSeatInventory,
  getSeatAvailability
} = require("../controllers/seatInventoryController");

const {
  protect,
  adminOnly
} = require("../middleware/authMiddleware");

router.post("/", protect, adminOnly, createSeatInventory);
router.get("/availability", protect, getSeatAvailability);

module.exports = router;
