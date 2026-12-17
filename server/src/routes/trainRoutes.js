
const express = require("express");
const router = express.Router();
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

// GET /api/trains
router.get("/", async (req, res) => {
  try {
    const trains = await prisma.train.findMany({
      include: {
        routes: {
          orderBy: {
            stopNumber: "asc"
          },
          include: {
            station: true
          }
        }
      }
    });

    res.status(200).json({
      success: true,
      count: trains.length,
      data: trains
    });
  } catch (error) {
    console.error("Train API error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch trains"
    });
  }
});

module.exports = router;
