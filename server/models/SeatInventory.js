
const mongoose = require("mongoose");

const seatSchema = new mongoose.Schema(
  {
    seatNumber: {
      type: String,
      required: true,
      trim: true
    },

    coachNumber: {
      type: String,
      required: true,
      trim: true
    },

    status: {
      type: String,
      enum: ["AVAILABLE", "LOCKED", "BOOKED", "RAC", "WAITING"],
      default: "AVAILABLE"
    },

    passengerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },

    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      default: null
    }
  },
  { _id: true }
);

const seatInventorySchema = new mongoose.Schema(
  {
    train: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Train",
      required: true
    },

    journeyDate: {
      type: Date,
      required: true
    },

    travelClass: {
      type: String,
      enum: ["SL", "3A", "2A", "1A", "CC", "EC"],
      required: true
    },

    totalSeats: {
      type: Number,
      required: true,
      min: 1
    },

    availableSeats: {
      type: Number,
      required: true,
      min: 0
    },

    bookedSeats: {
      type: Number,
      default: 0,
      min: 0
    },

    racCount: {
      type: Number,
      default: 0,
      min: 0
    },

    waitingListCount: {
      type: Number,
      default: 0,
      min: 0
    },

    seats: [seatSchema]
  },
  { timestamps: true }
);

// One inventory per train, date and class
seatInventorySchema.index(
  { train: 1, journeyDate: 1, travelClass: 1 },
  { unique: true }
);

module.exports = mongoose.model("SeatInventory", seatInventorySchema);
