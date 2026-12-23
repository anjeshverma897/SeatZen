
const express = require("express");
const router = express.Router();

const {
  createTrain,
  getAllTrains,
  getTrainById,
  updateTrain,
  deleteTrain,
  searchTrains
} = require("../controllers/trainController");

const {
  protect,
  adminOnly
} = require("../middleware/authMiddleware");

// Admin routes
router.post("/", protect, adminOnly, createTrain);

router.get("/search", protect, searchTrains);
router.put("/:id", protect, adminOnly, updateTrain);
router.delete("/:id", protect, adminOnly, deleteTrain);

// Passenger routes
router.get("/", protect, getAllTrains);
router.get("/:id", protect, getTrainById);

module.exports = router;
