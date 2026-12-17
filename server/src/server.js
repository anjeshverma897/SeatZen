
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

// Import routes
const healthRoutes = require("./routes/healthRoutes");
const stationRoutes = require("./routes/stationRoutes");
const trainRoutes = require("./routes/trainRoutes");

// Register routes
app.use("/api/health", healthRoutes);
app.use("/api/stations", stationRoutes);
app.use("/api/trains", trainRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`SeatZen backend running on http://localhost:${PORT}`);
});
