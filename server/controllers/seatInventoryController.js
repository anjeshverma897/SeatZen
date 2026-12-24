const mongoose = require("mongoose");

const SeatInventory = require("../models/SeatInventory");
const Train = require("../models/Train");

// 1. Create seat inventory
const createSeatInventory = async (req, res) => {
  try {
    const {
      trainId,
      journeyDate,
      travelClass,
      coachNumber,
      totalSeats
    } = req.body;

    // Validate required fields
    if (
      !trainId ||
      !journeyDate ||
      !travelClass ||
      !coachNumber ||
      !totalSeats
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required"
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

    if (!Number.isInteger(totalSeats) || totalSeats < 1) {
      return res.status(400).json({
        success: false,
        message: "Total seats must be a positive integer"
      });
    }

    // Validate journey date
    const date = new Date(journeyDate);

    if (Number.isNaN(date.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid journey date"
      });
    }

    // Check train exists
    const train = await Train.findById(trainId);

    if (!train || !train.isActive) {
      return res.status(404).json({
        success: false,
        message: "Train not found or inactive"
      });
    }

    // Check duplicate inventory
    const existingInventory = await SeatInventory.findOne({
      train: trainId,
      journeyDate: date,
      travelClass
    });

    if (existingInventory) {
      return res.status(409).json({
        success: false,
        message: "Inventory already exists for this train, date and class"
      });
    }

    // Generate seats
    const seats = [];

    for (let i = 1; i <= totalSeats; i++) {
      seats.push({
        seatNumber: String(i),
        coachNumber,
        status: "AVAILABLE"
      });
    }

    // Save inventory
    const inventory = await SeatInventory.create({
      train: trainId,
      journeyDate: date,
      travelClass,
      totalSeats,
      availableSeats: totalSeats,
      bookedSeats: 0,
      racCount: 0,
      waitingListCount: 0,
      seats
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
        message: "Inventory already exists"
      });
    }

    console.error("Create inventory error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create seat inventory"
    });
  }
};

const getSeatAvailability = async (req, res) => {
  try {
    const { trainId, journeyDate, travelClass } = req.query;

    // Validate required parameters
    if (!trainId || !journeyDate || !travelClass) {
      return res.status(400).json({
        success: false,
        message: "Train ID, journey date and travel class are required"
      });
    }

    // Validate MongoDB ObjectId
    if (!mongoose.isValidObjectId(trainId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid train ID"
      });
    }

    // Validate travel class
    const allowedClasses = ["SL", "3A", "2A", "1A", "CC", "EC"];

    if (!allowedClasses.includes(travelClass)) {
      return res.status(400).json({
        success: false,
        message: "Invalid travel class"
      });
    }

    // Validate and normalize date
    const date = new Date(journeyDate);

    if (
      Number.isNaN(date.getTime()) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(journeyDate) ||
      date.toISOString().slice(0, 10) !== journeyDate
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid journey date. Use YYYY-MM-DD"
      });
    }

    // Find inventory
    const inventory = await SeatInventory.findOne({
      train: trainId,
      journeyDate: date,
      travelClass
    }).populate("train", "trainNumber trainName source destination");

    if (!inventory) {
      return res.status(404).json({
        success: false,
        message: "Seat inventory not found for this journey"
      });
    }

    // Send availability
    return res.status(200).json({
      success: true,
      data: {
        train: inventory.train,
        journeyDate: inventory.journeyDate,
        travelClass: inventory.travelClass,
        totalSeats: inventory.totalSeats,
        availableSeats: inventory.availableSeats,
        bookedSeats: inventory.bookedSeats,
        racCount: inventory.racCount,
        waitingListCount: inventory.waitingListCount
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
  getSeatAvailability,
};
