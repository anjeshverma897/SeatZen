
const express = require("express");
const router = express.Router();
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

// GET /api/stations
router.get("/", async (req, res) => {
  try {
    const stations = await prisma.station.findMany({
      orderBy: {
        name: "asc"
      }
    });

    res.status(200).json({
      success: true,
      count: stations.length,
      data: stations
    });
  } catch (error) {
    console.error("Station API error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch stations"
    });
  }
});

module.exports = router;
