
const mongoose = require("mongoose");

const SeatInventory = require("../models/SeatInventory");
const Train = require("../models/Train");
const releaseExpiredSeatLocks = require("../utils/seatLockCleanup");

// Generate seats for a coach
const generateCoachSeats = (coachNumber, totalSeats, travelClass) => {
  const seats = [];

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
    "1A": ["LOWER", "UPPER"],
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

    const selectedClass = train.classes.find(
      item => item.classCode === travelClass
    );

    if (!selectedClass) {
      return res.status(400).json({
        success: false,
        message: "This class is not available on the selected train"
      });
    }

    const totalSeats = coaches.reduce(
      (total, coach) => total + coach.totalSeats,
      0
    );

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
      typeof journeyDate !== "string" ||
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

    // Release expired locks and broadcast seat updates
    const io = req.app.get("io");
    await releaseExpiredSeatLocks(io);

    // Fetch updated inventory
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
        _id: inventory._id,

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

// 3. Temporarily lock selected seats
const lockSeats = async (req, res) => {
  try {
    const { inventoryId, seatIds } = req.body;
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required"
      });
    }

    if (
      !inventoryId ||
      !Array.isArray(seatIds) ||
      seatIds.length < 1 ||
      seatIds.length > 6
    ) {
      return res.status(400).json({
        success: false,
        message: "Inventory ID and 1-6 seat IDs are required"
      });
    }

    if (
      !mongoose.isValidObjectId(inventoryId) ||
      !seatIds.every(id => mongoose.isValidObjectId(id)) ||
      new Set(seatIds.map(id => id.toString())).size !== seatIds.length
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid or duplicate IDs"
      });
    }

    const now = new Date();

    // Lock duration: 5 minutes
    const lockExpiresAt = new Date(now.getTime() + 5 * 60 * 1000);

    const objectSeatIds = seatIds.map(
      id => new mongoose.Types.ObjectId(id)
    );

    const seatConditions = objectSeatIds.map(id => ({
      seats: {
        $elemMatch: {
          _id: id,
          $or: [
            { status: "AVAILABLE" },
            {
              status: "LOCKED",
              lockExpiresAt: { $lte: now }
            },
            {
              status: "LOCKED",
              lockedBy: userId,
              lockExpiresAt: { $gt: now }
            }
          ]
        }
      }
    }));

    // Atomically lock all requested seats
    const inventory = await SeatInventory.findOneAndUpdate(
      {
        _id: inventoryId,
        $and: seatConditions
      },
      {
        $set: {
          "seats.$[seat].status": "LOCKED",
          "seats.$[seat].lockedBy": userId,
          "seats.$[seat].lockExpiresAt": lockExpiresAt
        }
      },
      {
        new: true,
        arrayFilters: [
          {
            "seat._id": { $in: objectSeatIds },
            $or: [
              { "seat.status": "AVAILABLE" },
              {
                "seat.status": "LOCKED",
                "seat.lockExpiresAt": { $lte: now }
              },
              {
                "seat.status": "LOCKED",
                "seat.lockedBy": userId,
                "seat.lockExpiresAt": { $gt: now }
              }
            ]
          }
        ]
      }
    );

    if (!inventory) {
      return res.status(409).json({
        success: false,
        message: "One or more seats are unavailable. Please select other seats."
      });
    }

    const lockedSeats = inventory.seats.filter(seat =>
      objectSeatIds.some(
        id => id.toString() === seat._id.toString()
      )
    );

    // Broadcast lock event to other connected users
    const io = req.app.get("io");

    io.to(`seat-inventory-${inventoryId}`).emit("seat-updated", {
      inventoryId: inventoryId.toString(),
      seatIds: lockedSeats.map(seat => seat._id.toString()),
      status: "LOCKED",
      lockedBy: userId.toString(),
      lockExpiresAt
    });

    return res.status(200).json({
      success: true,
      message: "Seats locked successfully for 5 minutes",
      data: {
        inventoryId: inventory._id,
        lockExpiresAt,
        seats: lockedSeats
      }
    });

  } catch (error) {
    console.error("Lock seats error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to lock seats"
    });
  }
};

// 4. Release temporarily locked seats
const releaseSeats = async (req, res) => {
  try {
    const { inventoryId, seatIds } = req.body;
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required"
      });
    }

    if (
      !inventoryId ||
      !Array.isArray(seatIds) ||
      seatIds.length < 1 ||
      seatIds.length > 6
    ) {
      return res.status(400).json({
        success: false,
        message: "Inventory ID and 1-6 seat IDs are required"
      });
    }

    if (
      !mongoose.isValidObjectId(inventoryId) ||
      !seatIds.every(id => mongoose.isValidObjectId(id)) ||
      new Set(seatIds.map(id => id.toString())).size !== seatIds.length
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid or duplicate IDs"
      });
    }

    const objectSeatIds = seatIds.map(
      id => new mongoose.Types.ObjectId(id)
    );

    const seatConditions = objectSeatIds.map(id => ({
      seats: {
        $elemMatch: {
          _id: id,
          status: "LOCKED",
          lockedBy: userId
        }
      }
    }));

    const result = await SeatInventory.updateOne(
      {
        _id: inventoryId,
        $and: seatConditions
      },
      {
        $set: {
          "seats.$[seat].status": "AVAILABLE",
          "seats.$[seat].lockedBy": null,
          "seats.$[seat].lockExpiresAt": null
        }
      },
      {
        arrayFilters: [
          {
            "seat._id": { $in: objectSeatIds },
            "seat.status": "LOCKED",
            "seat.lockedBy": userId
          }
        ]
      }
    );

    if (result.modifiedCount !== 1) {
      return res.status(409).json({
        success: false,
        message: "Seats could not be released. They may no longer belong to your lock."
      });
    }

    // Broadcast release event to other connected users
    const io = req.app.get("io");

    io.to(`seat-inventory-${inventoryId}`).emit("seat-updated", {
      inventoryId: inventoryId.toString(),
      seatIds: seatIds.map(id => id.toString()),
      status: "AVAILABLE",
      releasedBy: userId.toString(),
      lockedBy: null,
      lockExpiresAt: null
    });

    return res.status(200).json({
      success: true,
      message: "Seats released successfully"
    });

  } catch (error) {
    console.error("Release seats error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to release seats"
    });
  }
};

module.exports = {
  createSeatInventory,
  getSeatAvailability,
  lockSeats,
  releaseSeats
};
