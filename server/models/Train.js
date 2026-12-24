
const mongoose = require("mongoose");

const trainSchema = new mongoose.Schema(
  {
    trainNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },

    trainName: {
      type: String,
      required: true,
      trim: true
    },

    source: {
      type: String,
      required: true,
      uppercase: true,
      trim: true
    },

    destination: {
      type: String,
      required: true,
      uppercase: true,
      trim: true
    },

    stops: [
      {
        stationCode: {
          type: String,
          required: true,
          uppercase: true
        },

        stationName: {
          type: String,
          required: true
        },

        arrivalTime: String,
        departureTime: String,
        dayNumber: Number,
        distance: Number
      }
    ],

    runningDays: {
      type: [String],
      enum: ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"],
      required: true
    },

    classes: [
      {
        classCode: {
          type: String,
          enum: ["SL", "3A", "2A", "1A", "CC", "EC"],
          required: true
        },

        totalSeats: {
          type: Number,
          required: true,
          min: 1
        },

        farePerKm: {
          type: Number,
          required: true,
          min: 0
        }
      }
    ],

    totalDistance: {
      type: Number,
      required: true,
      min: 1
    },

    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

trainSchema.index({ source: 1, destination: 1 });

module.exports = mongoose.model("Train", trainSchema);
