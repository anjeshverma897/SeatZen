
const mongoose = require("mongoose");
const crypto = require("crypto");

const Booking = require("../models/Booking");
const Train = require("../models/Train");
const SeatInventory = require("../models/SeatInventory");

// Generate unique PNR
const generatePNR = () => {
  return crypto.randomInt(1000000000, 9999999999).toString();
};

// Create booking
const createBooking = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const {
      trainId,
      journeyDate,
      travelClass,
      seatIds,
      passengers
    } = req.body;

    // 1. Validate required fields
    if (
      !trainId ||
      !journeyDate ||
      !travelClass ||
      !Array.isArray(seatIds) ||
      !Array.isArray(passengers)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required booking details"
      });
    }

    // 2. Validate passengers
    if (
      passengers.length < 1 ||
      passengers.length > 6 ||
      passengers.length !== seatIds.length
    ) {
      return res.status(400).json({
        success: false,
        message: "Passenger count must match 1-6 selected seats"
      });
    }

    if (
      !seatIds.every(id => mongoose.isValidObjectId(id)) ||
      new Set(seatIds).size !== seatIds.length
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid or duplicate seat IDs"
      });
    }

    for (const passenger of passengers) {
      if (
        !passenger.name?.trim() ||
        !Number.isInteger(Number(passenger.age)) ||
        Number(passenger.age) < 1 ||
        Number(passenger.age) > 120 ||
        !["MALE", "FEMALE", "OTHER"].includes(passenger.gender)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid passenger details"
        });
      }
    }

    // 3. Validate train and journey date
    if (!mongoose.isValidObjectId(trainId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid train ID"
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

    // 4. Start MongoDB transaction
    await session.withTransaction(async () => {

      const train = await Train.findOne({
        _id: trainId,
        isActive: true
      }).session(session);

      if (!train) {
        throw new Error("TRAIN_NOT_FOUND");
      }

      // 5. Find selected class
      const selectedClass = train.classes.find(
        item => item.classCode === travelClass
      );

      if (!selectedClass) {
        throw new Error("INVALID_CLASS");
      }

      // 6. Find seat inventory
      const inventory = await SeatInventory.findOne({
        train: trainId,
        journeyDate: date,
        travelClass
      }).session(session);

      if (!inventory) {
        throw new Error("INVENTORY_NOT_FOUND");
      }

      // 7. Check selected seats
      const selectedSeats = inventory.seats.filter(seat =>
        seatIds.includes(seat._id.toString())
      );

      if (selectedSeats.length !== seatIds.length) {
        throw new Error("INVALID_SEATS");
      }

      if (selectedSeats.some(seat => seat.status !== "AVAILABLE")) {
        throw new Error("SEATS_UNAVAILABLE");
      }

      // 8. Calculate fare
      const fare = Math.round(
        train.totalDistance * selectedClass.farePerKm * passengers.length * 100
      ) / 100;

      // 9. Generate PNR
      const pnr = generatePNR();

      // 10. Create booking
      const [booking] = await Booking.create(
        [{
          pnr,
          user: req.userId,
          train: train._id,
          inventory: inventory._id,
          journeyDate: date,
          travelClass,
          passengers: passengers.map((passenger, index) => ({
            name: passenger.name.trim(),
            age: Number(passenger.age),
            gender: passenger.gender,
            seatNumber: selectedSeats[index].seatNumber,
            coachNumber: selectedSeats[index].coachNumber
          })),
          totalFare: fare,
          bookingStatus: "CONFIRMED",
          paymentStatus: "PENDING"
        }],
        { session }
      );

      // 11. Mark seats as booked
      for (const seat of selectedSeats) {
        seat.status = "BOOKED";
        seat.passengerId = req.userId;
        seat.bookingId = booking._id;
      }

      inventory.availableSeats -= selectedSeats.length;
      inventory.bookedSeats += selectedSeats.length;

      await inventory.save({ session });

      req.createdBooking = booking;
    });

    return res.status(201).json({
      success: true,
      message: "Booking created successfully",
      data: req.createdBooking
    });

  } catch (error) {
    const errors = {
      TRAIN_NOT_FOUND: [404, "Train not found"],
      INVALID_CLASS: [400, "Travel class is not available"],
      INVENTORY_NOT_FOUND: [404, "Seat inventory not found"],
      INVALID_SEATS: [400, "One or more selected seats are invalid"],
      SEATS_UNAVAILABLE: [409, "One or more seats are already booked"]
    };

    if (errors[error.message]) {
      return res.status(errors[error.message][0]).json({
        success: false,
        message: errors[error.message][1]
      });
    }

    console.error("Booking error:", error);

    return res.status(500).json({
      success: false,
      message: "Booking failed"
    });

  } finally {
    await session.endSession();
  }
};

module.exports = {
  createBooking
};
