// solve-c5.js
// Mission Control: Velocity Calculator
// Node.js Express API for calculating spacecraft velocity

const express = require("express");
const app = express();
const PORT = process.env.PORT || 3000;

const API_KEY =
  "ec_f5baefec9eab57c41177a304e5f42467811ec24ff2dfbb9bd2db412475e8a998";

// Middleware
app.use(express.json());

// Calculate 3D Euclidean distance between two points
function calculateDistance(p1, p2) {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const dz = p2.z - p1.z;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

// POST /calculate-velocity endpoint
app.post("/calculate-velocity", (req, res) => {
  try {
    const { coordinates } = req.body;

    // Validate input
    if (!coordinates || !Array.isArray(coordinates) || coordinates.length < 2) {
      return res.status(400).json({
        error:
          "Invalid input: coordinates must be an array with at least 2 points",
      });
    }

    // Validate each coordinate has required fields
    for (let i = 0; i < coordinates.length; i++) {
      const coord = coordinates[i];
      if (
        typeof coord.x !== "number" ||
        typeof coord.y !== "number" ||
        typeof coord.z !== "number" ||
        typeof coord.timestamp !== "number"
      ) {
        return res.status(400).json({
          error: `Invalid coordinate at index ${i}: must have numeric x, y, z, and timestamp`,
        });
      }
    }

    // Calculate total distance (sum of distances between consecutive points)
    let totalDistance = 0;
    for (let i = 1; i < coordinates.length; i++) {
      const distance = calculateDistance(coordinates[i - 1], coordinates[i]);
      totalDistance += distance;
    }

    // Calculate time elapsed (last timestamp - first timestamp)
    const firstTimestamp = coordinates[0].timestamp;
    const lastTimestamp = coordinates[coordinates.length - 1].timestamp;
    const timeElapsed = lastTimestamp - firstTimestamp;

    if (timeElapsed <= 0) {
      return res.status(400).json({
        error: "Invalid timestamps: time elapsed must be positive",
      });
    }

    // Calculate average speed (distance per unit time)
    const speed = totalDistance / timeElapsed;

    // Calculate velocity vector (average change in position per second)
    const startPos = coordinates[0];
    const endPos = coordinates[coordinates.length - 1];
    const velocity = {
      x: (endPos.x - startPos.x) / timeElapsed,
      y: (endPos.y - startPos.y) / timeElapsed,
      z: (endPos.z - startPos.z) / timeElapsed,
    };

    // Round to 2 decimal places for cleaner output
    const response = {
      distance: Math.round(totalDistance * 100) / 100,
      speed: Math.round(speed * 100) / 100,
      velocity: {
        x: Math.round(velocity.x * 100) / 100,
        y: Math.round(velocity.y * 100) / 100,
        z: Math.round(velocity.z * 100) / 100,
      },
    };

    res.json(response);
  } catch (error) {
    console.error("Error calculating velocity:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({ status: "ok", service: "velocity-calculator" });
});

// Start server
app.listen(PORT, () => {
  console.log(
    `Mission Control: Velocity Calculator API running on port ${PORT}`
  );
});
