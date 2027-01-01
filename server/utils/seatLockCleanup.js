const SeatInventory = require("../models/SeatInventory");

// Release expired seat locks and notify connected users
const releaseExpiredSeatLocks = async (io) => {
  try {
    const now = new Date();

    // Find inventories containing expired locks
    const inventories = await SeatInventory.find({
      seats: {
        $elemMatch: {
          status: "LOCKED",
          lockExpiresAt: { $lte: now }
        }
      }
    }).select("_id seats");

    for (const inventory of inventories) {
      const expiredSeats = inventory.seats.filter(seat =>
        seat.status === "LOCKED" &&
        seat.lockExpiresAt &&
        seat.lockExpiresAt <= now
      );

      for (const seat of expiredSeats) {
        const expiredLockOwner = seat.lockedBy
          ? seat.lockedBy.toString()
          : null;

        // Atomically release only if this lock is still expired
        const result = await SeatInventory.updateOne(
          {
            _id: inventory._id,
            seats: {
              $elemMatch: {
                _id: seat._id,
                status: "LOCKED",
                lockExpiresAt: { $lte: now }
              }
            }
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
                "seat._id": seat._id,
                "seat.status": "LOCKED",
                "seat.lockExpiresAt": { $lte: now }
              }
            ]
          }
        );

        // Broadcast only if the database actually released the seat
        if (result.modifiedCount === 1 && io) {
          io.to(`seat-inventory-${inventory._id}`).emit(
            "seat-updated",
            {
              inventoryId: inventory._id.toString(),
              seatIds: [seat._id.toString()],
              status: "AVAILABLE",
              expiredLockOwner,
              lockedBy: null,
              lockExpiresAt: null
            }
          );
        }
      }
    }

  } catch (error) {
    console.error("Seat lock cleanup error:", error);
  }
};

module.exports = releaseExpiredSeatLocks;