
const mongoose = require("mongoose");
const crypto = require("crypto");

const Booking = require("../models/Booking");
const Train = require("../models/Train");
const SeatInventory = require("../models/SeatInventory");

const generatePNR = () =>
  crypto.randomInt(1000000000, 10000000000).toString();

// =====================================================
// 1. CREATE BOOKING
// =====================================================

const createBooking = async (req, res) => {
  let inventoryId = null;
  let bookingId = null;
  let reservedSeatIds = [];
  let seatsReserved = false;

  const updatedCoaches = [];

  try {
    const {
      trainId,
      journeyDate,
      travelClass,
      seatIds,
      passengers
    } = req.body;

    // 1. Validate request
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

    // 2. Authentication
    if (!req.userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required"
      });
    }

    // 3. Validate train ID
    if (!mongoose.isValidObjectId(trainId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid train ID"
      });
    }

    // 4. Validate passengers and seats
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
      new Set(seatIds.map(id => id.toString())).size !== seatIds.length
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid or duplicate seat IDs"
      });
    }

    // 5. Validate passenger details
    for (const passenger of passengers) {
      if (
        typeof passenger.name !== "string" ||
        !passenger.name.trim() ||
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

    // 6. Validate journey date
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

    // 7. Find train and validate class
    const train = await Train.findOne({
      _id: trainId,
      isActive: true
    });

    if (!train) {
      return res.status(404).json({
        success: false,
        message: "Train not found"
      });
    }

    const selectedClass = train.classes.find(
      item => item.classCode === travelClass
    );

    if (!selectedClass) {
      return res.status(400).json({
        success: false,
        message: "Travel class is not available"
      });
    }

    if (
      !Number.isFinite(selectedClass.farePerKm) ||
      selectedClass.farePerKm < 0 ||
      !Number.isFinite(train.totalDistance) ||
      train.totalDistance <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid fare configuration"
      });
    }

    // 8. Find seat inventory
    const inventory = await SeatInventory.findOne({
      train: trainId,
      journeyDate: date,
      travelClass
    });

    if (!inventory) {
      return res.status(404).json({
        success: false,
        message: "Seat inventory not found"
      });
    }

    // 9. Match selected seats in the same order as seatIds
    const seatMap = new Map(
      inventory.seats.map(seat => [
        seat._id.toString(),
        seat
      ])
    );

    const selectedSeats = seatIds.map(id =>
      seatMap.get(id.toString())
    );

    if (selectedSeats.some(seat => !seat)) {
      return res.status(400).json({
        success: false,
        message: "One or more selected seats are invalid"
      });
    }

    // 10. Validate seat availability and lock ownership
    const now = new Date();

    const canBookSeat = (seat) => {
      // Available seats can be booked directly
      if (seat.status === "AVAILABLE") {
        return true;
      }

      // Locked seats can only be booked by their lock owner
      // while the lock is still active
      if (
        seat.status === "LOCKED" &&
        seat.lockedBy?.toString() === req.userId.toString() &&
        seat.lockExpiresAt &&
        new Date(seat.lockExpiresAt) > now
      ) {
        return true;
      }

      return false;
    };

    if (selectedSeats.some(seat => !canBookSeat(seat))) {
      return res.status(409).json({
        success: false,
        message: "One or more seats are unavailable or locked by another user"
      });
    }

    // 11. Calculate fare
    const fare = Math.round(
      train.totalDistance *
      selectedClass.farePerKm *
      passengers.length *
      100
    ) / 100;

    // 12. Prepare IDs
    bookingId = new mongoose.Types.ObjectId();
    inventoryId = inventory._id;

    reservedSeatIds = seatIds.map(
      id => new mongoose.Types.ObjectId(id)
    );

    // 13. Count seats required from each coach
    const coachCounts = {};

    for (const seat of selectedSeats) {
      coachCounts[seat.coachNumber] =
        (coachCounts[seat.coachNumber] || 0) + 1;
    }

    // 14. Atomically reserve all selected seats
    // A seat must be AVAILABLE or LOCKED by this user
    // with an unexpired lock.

    const seatConditions = reservedSeatIds.map(id => ({
      seats: {
        $elemMatch: {
          _id: id,
          $or: [
            {
              status: "AVAILABLE"
            },
            {
              status: "LOCKED",
              lockedBy: req.userId,
              lockExpiresAt: { $gt: now }
            }
          ]
        }
      }
    }));

    const updatedInventory = await SeatInventory.findOneAndUpdate(
      {
        _id: inventoryId,
        $and: seatConditions,
        availableSeats: {
          $gte: reservedSeatIds.length
        }
      },
      {
        $set: {
          "seats.$[seat].status": "BOOKED",
          "seats.$[seat].passengerId": req.userId,
          "seats.$[seat].bookingId": bookingId,

          // Clear temporary lock after successful seat reservation
          "seats.$[seat].lockedBy": null,
          "seats.$[seat].lockExpiresAt": null
        },
        $inc: {
          availableSeats: -reservedSeatIds.length,
          bookedSeats: reservedSeatIds.length
        }
      },
      {
        new: true,
        arrayFilters: [
          {
            "seat._id": {
              $in: reservedSeatIds
            },
            $or: [
              {
                "seat.status": "AVAILABLE"
              },
              {
                "seat.status": "LOCKED",
                "seat.lockedBy": req.userId,
                "seat.lockExpiresAt": { $gt: now }
              }
            ]
          }
        ],
        runValidators: true
      }
    );

    if (!updatedInventory) {
      return res.status(409).json({
        success: false,
        message: "Seats are no longer available or your seat lock has expired. Please select again."
      });
    }

    seatsReserved = true;

    // 15. Update coach-wise availability
    for (const [coachNumber, count] of Object.entries(coachCounts)) {
      const result = await SeatInventory.updateOne(
        {
          _id: inventoryId,
          coaches: {
            $elemMatch: {
              coachNumber,
              availableSeats: {
                $gte: count
              }
            }
          }
        },
        {
          $inc: {
            "coaches.$.availableSeats": -count
          }
        }
      );

      if (result.modifiedCount !== 1) {
        throw new Error("COACH_AVAILABILITY_UPDATE_FAILED");
      }

      updatedCoaches.push({
        coachNumber,
        count
      });
    }

    // 16. Prepare passenger-seat mapping
    const bookingPassengers = passengers.map((passenger, index) => ({
      name: passenger.name.trim(),
      age: Number(passenger.age),
      gender: passenger.gender,
      seatId: selectedSeats[index]._id,
      seatNumber: selectedSeats[index].seatNumber,
      coachNumber: selectedSeats[index].coachNumber
    }));

    // 17. Create booking and retry duplicate PNR
    let booking;

    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        booking = await Booking.create({
          _id: bookingId,
          pnr: generatePNR(),
          user: req.userId,
          train: train._id,
          inventory: inventoryId,
          journeyDate: date,
          travelClass,
          passengers: bookingPassengers,
          totalFare: fare,
          bookingStatus: "PENDING",
          paymentStatus: "PENDING"
        });

        break;
      } catch (error) {
        if (error.code === 11000 && error.keyPattern?.pnr) {
          if (attempt === 4) {
            throw error;
          }

          continue;
        }

        throw error;
      }
    }

    // 18. Success response
    return res.status(201).json({
      success: true,
      message: "Booking created successfully. Payment is pending.",
      data: booking
    });

  } catch (error) {
    console.error("Booking error:", error);

    // 19. Roll back coach availability updates
    if (inventoryId && updatedCoaches.length > 0) {
      for (const coach of updatedCoaches) {
        try {
          await SeatInventory.updateOne(
            {
              _id: inventoryId
            },
            {
              $inc: {
                "coaches.$[coach].availableSeats": coach.count
              }
            },
            {
              arrayFilters: [
                {
                  "coach.coachNumber": coach.coachNumber
                }
              ]
            }
          );
        } catch (rollbackError) {
          console.error("Coach rollback failed:", rollbackError);
        }
      }
    }

    // 20. Release reserved seats and restore counters
    if (seatsReserved && inventoryId && bookingId) {
      try {
        await SeatInventory.updateOne(
          {
            _id: inventoryId,
            seats: {
              $elemMatch: {
                bookingId,
                status: "BOOKED"
              }
            }
          },
          {
            $set: {
              "seats.$[seat].status": "AVAILABLE",
              "seats.$[seat].passengerId": null,
              "seats.$[seat].bookingId": null,
              "seats.$[seat].lockedBy": null,
              "seats.$[seat].lockExpiresAt": null
            },
            $inc: {
              availableSeats: reservedSeatIds.length,
              bookedSeats: -reservedSeatIds.length
            }
          },
          {
            arrayFilters: [
              {
                "seat.bookingId": bookingId,
                "seat.status": "BOOKED"
              }
            ]
          }
        );
      } catch (rollbackError) {
        console.error("Seat rollback failed:", rollbackError);
      }
    }

    if (error.message === "COACH_AVAILABILITY_UPDATE_FAILED") {
      return res.status(409).json({
        success: false,
        message: "Coach availability changed. Please try again."
      });
    }

    return res.status(500).json({
      success: false,
      message: "Booking failed"
    });
  }
};

// =====================================================
// 2. GET MY BOOKINGS
// =====================================================

const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({
      user: req.userId
    })
      .populate("train")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings
    });

  } catch (error) {
    console.error("Get my bookings error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch bookings"
    });
  }
};

// =====================================================
// 3. GET BOOKING BY PNR
// =====================================================

const getBookingByPNR = async (req, res) => {
  try {
    const { pnr } = req.params;

    if (!/^\d{10}$/.test(pnr)) {
      return res.status(400).json({
        success: false,
        message: "Invalid PNR format"
      });
    }

    const booking = await Booking.findOne({
      pnr,
      user: req.userId
    }).populate("train");

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found"
      });
    }

    return res.status(200).json({
      success: true,
      data: booking
    });

  } catch (error) {
    console.error("Get booking by PNR error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch booking"
    });
  }
};

// =====================================================
// 4. CANCEL BOOKING
// =====================================================

const cancelBooking = async (req, res) => {
  let previousStatus = null;
  let bookingId = null;

  try {
    const { id } = req.params;

    // 1. Validate booking ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID"
      });
    }

    // 2. Find booking belonging to logged-in user
    const booking = await Booking.findOne({
      _id: id,
      user: req.userId
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found"
      });
    }

    if (booking.bookingStatus === "CANCELLED") {
      return res.status(400).json({
        success: false,
        message: "Booking is already cancelled"
      });
    }

    if (!["PENDING", "CONFIRMED"].includes(booking.bookingStatus)) {
      return res.status(400).json({
        success: false,
        message: "This booking cannot be cancelled"
      });
    }

    previousStatus = booking.bookingStatus;
    bookingId = booking._id;

    // 3. Atomically change status to prevent duplicate cancellation
    const claimedBooking = await Booking.findOneAndUpdate(
      {
        _id: bookingId,
        user: req.userId,
        bookingStatus: previousStatus
      },
      {
        $set: {
          bookingStatus: "CANCELLED"
        }
      },
      {
        new: true
      }
    );

    if (!claimedBooking) {
      return res.status(409).json({
        success: false,
        message: "Booking status changed. Please try again."
      });
    }

    // 4. Get passenger seat IDs
    const seatIds = booking.passengers.map(
      passenger => passenger.seatId
    );

    if (
      seatIds.length === 0 ||
      seatIds.some(id => !id) ||
      new Set(seatIds.map(id => id.toString())).size !== seatIds.length
    ) {
      throw new Error("INVALID_BOOKING_SEAT_IDS");
    }

    // 5. Count seats per coach
    const coachCounts = {};

    for (const passenger of booking.passengers) {
      coachCounts[passenger.coachNumber] =
        (coachCounts[passenger.coachNumber] || 0) + 1;
    }

    // 6. Prepare atomic inventory update
    const seatConditions = seatIds.map(seatId => ({
      seats: {
        $elemMatch: {
          _id: seatId,
          bookingId: booking._id,
          status: "BOOKED"
        }
      }
    }));

    const update = {
      $set: {},
      $inc: {
        availableSeats: seatIds.length,
        bookedSeats: -seatIds.length
      }
    };

    // Release selected seats
    update.$set["seats.$[seat].status"] = "AVAILABLE";
    update.$set["seats.$[seat].passengerId"] = null;
    update.$set["seats.$[seat].bookingId"] = null;
    update.$set["seats.$[seat].lockedBy"] = null;
    update.$set["seats.$[seat].lockExpiresAt"] = null;

    const arrayFilters = [
      {
        "seat._id": {
          $in: seatIds
        },
        "seat.bookingId": booking._id,
        "seat.status": "BOOKED"
      }
    ];

    // 7. Restore availability of each affected coach
    let index = 0;

    for (const [coachNumber, count] of Object.entries(coachCounts)) {
      const identifier = `coach${index++}`;

      update.$inc[`coaches.$[${identifier}].availableSeats`] = count;

      arrayFilters.push({
        [`${identifier}.coachNumber`]: coachNumber
      });
    }

    // 8. Release seats and restore counters atomically
    const inventoryResult = await SeatInventory.updateOne(
      {
        _id: booking.inventory,
        $and: seatConditions
      },
      update,
      {
        arrayFilters
      }
    );

    if (inventoryResult.modifiedCount !== 1) {
      throw new Error("INVENTORY_RELEASE_FAILED");
    }

    // 9. Success response
    return res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: {
        pnr: booking.pnr,
        bookingStatus: "CANCELLED",
        releasedSeats: seatIds.length
      }
    });

  } catch (error) {
    console.error("Cancel booking error:", error);

    // Restore booking status if inventory release failed
    if (bookingId && previousStatus) {
      try {
        await Booking.updateOne(
          {
            _id: bookingId,
            bookingStatus: "CANCELLED"
          },
          {
            $set: {
              bookingStatus: previousStatus
            }
          }
        );
      } catch (rollbackError) {
        console.error("Booking rollback failed:", rollbackError);
      }
    }

    return res.status(500).json({
      success: false,
      message: "Unable to fetch or cancel booking"
    });
  }
};

// =====================================================
// 5. EXPORT CONTROLLERS
// =====================================================

module.exports = {
  createBooking,
  getMyBookings,
  getBookingByPNR,
  cancelBooking
};
