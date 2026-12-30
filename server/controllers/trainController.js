
const Train = require("../models/Train");

// 1. Add a new train
const createTrain = async (req, res) => {
  try {
    const {
      trainNumber,
      trainName,
      source,
      destination,
      stops,
      runningDays,
      classes,
      totalDistance
    } = req.body;

    if (
      !trainNumber ||
      !trainName ||
      !source ||
      !destination ||
      !runningDays ||
      !classes
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields"
      });
    }

    if (
      source.trim().toUpperCase() ===
      destination.trim().toUpperCase()
    ) {
      return res.status(400).json({
        success: false,
        message: "Source and destination cannot be the same"
      });
    }

    const existingTrain = await Train.findOne({ trainNumber });

    if (existingTrain) {
      return res.status(409).json({
        success: false,
        message: "Train already exists"
      });
    }

    const train = await Train.create({
      trainNumber,
      trainName,
      source,
      destination,
      stops,
      runningDays,
      classes,
      totalDistance
    });

    return res.status(201).json({
      success: true,
      message: "Train created successfully",
      data: train
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Train number already exists"
      });
    }

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 2. Get all active trains
const getAllTrains = async (req, res) => {
  try {
    const trains = await Train.find({
      isActive: true
    }).sort({ trainNumber: 1 });

    return res.status(200).json({
      success: true,
      count: trains.length,
      data: trains
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 3. Get train by ID
const getTrainById = async (req, res) => {
  try {
    const train = await Train.findOne({
      _id: req.params.id,
      isActive: true
    });

    if (!train) {
      return res.status(404).json({
        success: false,
        message: "Train not found"
      });
    }

    return res.status(200).json({
      success: true,
      data: train
    });

  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid train ID"
      });
    }

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 4. Update train
const updateTrain = async (req, res) => {
  try {
    const allowedFields = [
      "trainName",
      "source",
      "destination",
      "stops",
      "runningDays",
      "classes",
      "totalDistance"
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update"
      });
    }

    if (
      updates.source &&
      updates.destination &&
      updates.source.trim().toUpperCase() ===
      updates.destination.trim().toUpperCase()
    ) {
      return res.status(400).json({
        success: false,
        message: "Source and destination cannot be the same"
      });
    }

    const train = await Train.findOneAndUpdate(
      {
        _id: req.params.id,
        isActive: true
      },
      updates,
      {
        new: true,
        runValidators: true
      }
    );

    if (!train) {
      return res.status(404).json({
        success: false,
        message: "Train not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Train updated successfully",
      data: train
    });

  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid train ID"
      });
    }

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 5. Deactivate train
const deleteTrain = async (req, res) => {
  try {
    const train = await Train.findOneAndUpdate(
      {
        _id: req.params.id,
        isActive: true
      },
      {
        isActive: false
      },
      {
        new: true
      }
    );

    if (!train) {
      return res.status(404).json({
        success: false,
        message: "Train not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Train deactivated successfully"
    });

  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid train ID"
      });
    }

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 6. Search trains by station name or code
const searchTrains = async (req, res) => {
  try {
    const { source, destination } = req.query;

    // Validate required fields
    if (!source || !destination) {
      return res.status(400).json({
        success: false,
        message: "Source and destination are required"
      });
    }

    // Normalize input
    const normalize = (value) =>
      value.trim().toLowerCase().replace(/\s+/g, " ");

    const sourceInput = normalize(source);
    const destinationInput = normalize(destination);

    if (
      !sourceInput ||
      !destinationInput ||
      sourceInput === destinationInput
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid source or destination"
      });
    }

    // Find active trains
    const trains = await Train.find({
      isActive: true
    });

    // Match station name or station code
    const stationMatches = (stop, input) => {
      const stationName = normalize(stop.stationName || "");
      const stationCode = normalize(stop.stationCode || "");

      return (
        stationCode === input ||
        stationName === input ||
        stationName.startsWith(input + " ")
      );
    };

    // Filter trains based on route order
    const matchingTrains = trains.filter((train) => {
      const stops = train.stops || [];

      const sourceIndex = stops.findIndex((stop) =>
        stationMatches(stop, sourceInput)
      );

      const destinationIndex = stops.findIndex((stop) =>
        stationMatches(stop, destinationInput)
      );

      return (
        sourceIndex !== -1 &&
        destinationIndex !== -1 &&
        sourceIndex < destinationIndex
      );
    });

    return res.status(200).json({
      success: true,
      count: matchingTrains.length,
      data: matchingTrains
    });

  } catch (error) {
    console.error("Train search error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to search trains"
    });
  }
};


// Export all controllers
module.exports = {
  createTrain,
  getAllTrains,
  getTrainById,
  updateTrain,
  deleteTrain,
  searchTrains
};
