
const mongoose = require("mongoose");

const SeatInventory = require("../models/SeatInventory");
const Train = require("../models/Train");

// Generate seats for a coach
const generateCoachSeats = (coachNumber, totalSeats, travelClass) => {
  const seats = [];

  // Illustrative berth patterns for each class
  const berthPatterns = {
    SL: [
      "LOWER", "MIDDLE", "UPPER",
      "LOWER", "MIDDLE", "UPPER",
      "SIDE_LOWER", "SIDE_UPPER"
    ],
    "3A": [
      "LOWER", "MIDDLE", "UPPER",
      "LOWER", "MIDDLE", "UPPER",
      "SIDE_LOWER", "SIDE_UPPER"
    ],
    "2A": [
      "LOWER", "UPPER",
      "LOWER", "UPPER",
      "SIDE_LOWER", "SIDE_UPPER"
    ],
    "1A": [
      "LOWER", "UPPER"
    ],
    CC: ["SEAT"],
    EC: ["SEAT"]
  };

  const pattern = berthPatterns[travelClass];

  for (let i = 1; i <= totalSeats; i++) {
    seats.push({
      seatNumber: String(i).padStart(2, "0"),
      coachNumber,
      berthType: pattern[(i - 1) % pattern.length],
      status: "AVAILABLE"
    });
  }

  return seats;
};

// 1. Create seat inventory
const createSeatInventory = async (req, res) => {
  try {
    const {
      trainId,
      journeyDate,
      travelClass,
      coaches
    } = req.body;

    // Validate required fields
    if (
      !trainId ||
      !journeyDate ||
      !travelClass ||
      !Array.isArray(coaches) ||
      coaches.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Train ID, journey date, travel class and coaches are required"
      });
    }

    // Validate train ID
    if (!mongoose.isValidObjectId(trainId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid train ID"
      });
    }

    // Validate class
    const allowedClasses = ["SL", "3A", "2A", "1A", "CC", "EC"];

    if (!allowedClasses.includes(travelClass)) {
      return res.status(400).json({
        success: false,
        message: "Invalid travel class"
      });
    }

    // Validate journey date
    if (
      typeof journeyDate !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(journeyDate)
    ) {
      return res.status(400).json({
        success: false,
        message: "Journey date must use YYYY-MM-DD format"
      });
    }

    const date = new Date(`${journeyDate}T00:00:00.000Z`);

    if (
      Number.isNaN(date.getTime()) ||
      date.toISOString().slice(0, 10) !== journeyDate
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid journey date"
      });
    }

    // Validate coaches
    const coachNumbers = new Set();

    for (const coach of coaches) {
      if (
        typeof coach.coachNumber !== "string" ||
        !coach.coachNumber.trim() ||
        !Number.isInteger(coach.totalSeats) ||
        coach.totalSeats < 1
      ) {
        return res.status(400).json({
          success: false,
          message: "Each coach needs a valid coach number and positive seat count"
        });
      }

      const coachNumber = coach.coachNumber.trim();

      if (coachNumbers.has(coachNumber)) {
        return res.status(400).json({
          success: false,
          message: "Duplicate coach numbers are not allowed"
        });
      }

      coachNumbers.add(coachNumber);
    }

    // 2. Check train exists
    const train = await Train.findOne({
      _id: trainId,
      isActive: true
    });

    if (!train) {
      return res.status(404).json({
        success: false,
        message: "Train not found or inactive"
      });
    }

    // 3. Check class is configured on train
    const selectedClass = train.classes.find(
      item => item.classCode === travelClass
    );

    if (!selectedClass) {
      return res.status(400).json({
        success: false,
        message: "This class is not available on the selected train"
      });
    }

    // 4. Calculate seats
    const totalSeats = coaches.reduce(
      (total, coach) => total + coach.totalSeats,
      0
    );

    // 5. Generate all seats
    const allSeats = [];
    const coachConfigurations = [];

    for (const coach of coaches) {
      const coachNumber = coach.coachNumber.trim();

      coachConfigurations.push({
        coachNumber,
        totalSeats: coach.totalSeats,
        availableSeats: coach.totalSeats
      });

      const generatedSeats = generateCoachSeats(
        coachNumber,
        coach.totalSeats,
        travelClass
      );

      allSeats.push(...generatedSeats);
    }

    // 6. Create inventory
    const inventory = await SeatInventory.create({
      train: trainId,
      journeyDate: date,
      travelClass,

      coaches: coachConfigurations,
      totalCoaches: coachConfigurations.length,

      totalSeats,
      availableSeats: totalSeats,
      bookedSeats: 0,
      racCount: 0,
      waitingListCount: 0,

      seats: allSeats
    });

    return res.status(201).json({
      success: true,
      message: "Seat inventory created successfully",
      data: inventory
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Inventory already exists for this train, date and class"
      });
    }

    console.error("Create inventory error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create seat inventory"
    });
  }
};

// 2. Get seat availability
const getSeatAvailability = async (req, res) => {
  try {
    const { trainId, journeyDate, travelClass } = req.query;

    if (!trainId || !journeyDate || !travelClass) {
      return res.status(400).json({
        success: false,
        message: "Train ID, journey date and travel class are required"
      });
    }

    if (!mongoose.isValidObjectId(trainId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid train ID"
      });
    }

    const allowedClasses = ["SL", "3A", "2A", "1A", "CC", "EC"];

    if (!allowedClasses.includes(travelClass)) {
      return res.status(400).json({
        success: false,
        message: "Invalid travel class"
      });
    }

    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(journeyDate)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid journey date. Use YYYY-MM-DD"
      });
    }

    const date = new Date(`${journeyDate}T00:00:00.000Z`);

    if (
      Number.isNaN(date.getTime()) ||
      date.toISOString().slice(0, 10) !== journeyDate
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid journey date"
      });
    }

    const inventory = await SeatInventory.findOne({
      train: trainId,
      journeyDate: date,
      travelClass
    }).populate(
      "train",
      "trainNumber trainName source destination"
    );

    if (!inventory) {
      return res.status(404).json({
        success: false,
        message: "Seat inventory not found for this journey"
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        train: inventory.train,
        journeyDate: inventory.journeyDate,
        travelClass: inventory.travelClass,

        totalCoaches: inventory.totalCoaches,
        coaches: inventory.coaches,

        totalSeats: inventory.totalSeats,
        availableSeats: inventory.availableSeats,
        bookedSeats: inventory.bookedSeats,

        racCount: inventory.racCount,
        waitingListCount: inventory.waitingListCount,

        seats: inventory.seats
      }
    });

  } catch (error) {
    console.error("Seat availability error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch seat availability"
    });
  }
};

module.exports = {
  createSeatInventory,
  getSeatAvailability
};
