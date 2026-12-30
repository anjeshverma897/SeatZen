
const mongoose = require("mongoose");

const passengerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  age: {
    type: Number,
    required: true,
    min: 1,
    max: 120
  },
  gender: {
    type: String,
    enum: ["MALE", "FEMALE", "OTHER"],
    required: true
  },
  seatId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  seatNumber: {
    type: String,
    required: true
  },
  coachNumber: {
    type: String,
    required: true
  }
});

const bookingSchema = new mongoose.Schema(
  {
    pnr: {
      type: String,
      unique: true,
      required: true
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    train: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Train",
      required: true
    },
    inventory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SeatInventory",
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
    passengers: {
      type: [passengerSchema],
      required: true,
      validate: {
        validator: passengers =>
          passengers.length >= 1 && passengers.length <= 6,
        message: "A booking must contain 1 to 6 passengers"
      }
    },
    totalFare: {
      type: Number,
      required: true,
      min: 0
    },
    bookingStatus: {
      type: String,
      enum: ["PENDING", "CONFIRMED", "CANCELLED"],
      default: "PENDING"
    },
    paymentStatus: {
      type: String,
      enum: ["PENDING", "PAID", "FAILED", "REFUNDED"],
      default: "PENDING"
    }
  },
  { timestamps: true }
);

bookingSchema.index({ user: 1, createdAt: -1 });
bookingSchema.index({ train: 1, journeyDate: 1 });

module.exports = mongoose.model("Booking", bookingSchema);
