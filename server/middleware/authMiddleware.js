
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// =====================================
// 1. Authentication Middleware
// =====================================

const protect = async (req, res, next) => {
  try {
    const token = req.cookies?.seatzen_token;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required. Please login."
      });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    // Find logged-in user in MongoDB
    const user = await User.findById(decoded.userId).select(
      "-password"
    );

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User account not found."
      });
    }

    // Attach user information to request
    req.user = user;
    req.userId = user._id;

    next();

  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token."
    });
  }
};


// =====================================
// 2. Admin Authorization Middleware
// =====================================

const adminOnly = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: "Authentication required."
    });
  }

  if (req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Access denied. Admin privileges required."
    });
  }

  next();
};


// =====================================
// 3. Export Middleware
// =====================================

// Default export preserves existing imports
module.exports = protect;

// Named exports for train routes
module.exports.protect = protect;
module.exports.adminOnly = adminOnly;
