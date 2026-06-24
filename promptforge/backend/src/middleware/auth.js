const jwt = require('jsonwebtoken');
const User = require('../models/User');

// This middleware runs before protected routes
const protect = async (req, res, next) => {
  try {
    let token;

    // Check if token is in the Authorization header
    // Format: "Bearer eyJhbGciOiJIUzI1NiIs..."
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      // Get just the token part (after "Bearer ")
      token = req.headers.authorization.split(' ')[1];
    }

    // If no token found, block the request
    if (!token) {
      return res.status(401).json({ message: 'Not authorized, no token' });
    }

    // Verify the token is valid and not expired
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Find the user from the token's user ID.
    // User's defaultScope already excludes the password column,
    // same effect as Mongoose's old .select('-password').
    req.user = await User.findByPk(decoded.id);

    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized, user not found' });
    }

    // Continue to the actual route handler
    next();
  } catch (error) {
    res.status(401).json({ message: 'Not authorized, token failed' });
  }
};

module.exports = { protect };
