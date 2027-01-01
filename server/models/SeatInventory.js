
const mongoose = require("mongoose");

// Coach configuration schema
const coachSchema = new mongoose.Schema(
  {
    coachNumber: {
      type: String,
      required: true,
      trim: true
    },

    totalSeats: {
      type: Number,
      required: true,
      min: 1
    },

    availableSeats: {
      type: Number,
      default: function () {
        return this.totalSeats;
      },
      min: 0
    }
  },
  { _id: false }
);

// Individual seat schema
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

    berthType: {
      type: String,
      enum: [
        "LOWER",
        "MIDDLE",
        "UPPER",
        "SIDE_LOWER",
        "SIDE_UPPER",
        "SEAT"
      ],
      default: "LOWER"
    },

    status: {
      type: String,
      enum: [
        "AVAILABLE",
        "LOCKED",
        "BOOKED",
        "RAC",
        "WAITING"
      ],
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
    },

    // User who temporarily holds the seat
    lockedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },

    // Time when temporary lock expires
    lockExpiresAt: {
      type: Date,
      default: null
    }
  },
  { _id: true }
);

// Main seat inventory schema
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

    // Coach-wise configuration
    coaches: {
      type: [coachSchema],
      required: true,
      validate: {
        validator: function (coaches) {
          return coaches.length > 0;
        },
        message: "At least one coach is required"
      }
    },

    totalCoaches: {
      type: Number,
      required: true,
      min: 1
    },

    // Seat counters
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

    // All generated seats
    seats: {
      type: [seatSchema],
      default: []
    }
  },
  { timestamps: true }
);

// Prevent duplicate coach numbers
seatInventorySchema.path("coaches").validate(function (coaches) {
  const coachNumbers = coaches.map(coach => coach.coachNumber);
  return new Set(coachNumbers).size === coachNumbers.length;
}, "Duplicate coach numbers are not allowed");

// Prevent duplicate seat numbers within the same coach
seatInventorySchema.path("seats").validate(function (seats) {
  const seatKeys = seats.map(
    seat => `${seat.coachNumber}-${seat.seatNumber}`
  );

  return new Set(seatKeys).size === seatKeys.length;
}, "Duplicate seat numbers within a coach are not allowed");

// One inventory per train, date and class
seatInventorySchema.index(
  { train: 1, journeyDate: 1, travelClass: 1 },
  { unique: true }
);

// Find seats whose temporary locks have expired
seatInventorySchema.index({
  "seats.status": 1,
  "seats.lockExpiresAt": 1
});

module.exports = mongoose.model(
  "SeatInventory",
  seatInventorySchema
);
