const User = require('../models/User');
const jwt = require('jsonwebtoken');

// Helper function to create a JWT token
const createToken = (id) => {
  return jwt.sign(
    { id }, // Payload: what to store in token
    process.env.JWT_SECRET, // Secret key to sign with
    { expiresIn: process.env.JWT_EXPIRES_IN } // When it expires
  );
};

// Helper to send response with token
const sendTokenResponse = (user, statusCode, res) => {
  const token = createToken(user.id);

  res.status(statusCode).json({
    success: true,
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      preferences: user.preferences,
    },
  });
};

// REGISTER: POST /api/auth/register
const register = async (req, res) => {
  try {
    // Get data from request body
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please provide name, email and password' });
    }

    // Check if user with this email already exists
    const existingUser = await User.findOne({ where: { email: email.toLowerCase() } });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    // Create new user (password gets hashed automatically via the beforeCreate hook)
    const user = await User.create({ name, email, password });

    // Send back token and user info
    sendTokenResponse(user, 201, res);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// LOGIN: POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate inputs
    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    // Find user AND include password — defaultScope excludes it,
    // so we explicitly use the 'withPassword' scope here, equivalent
    // to Mongoose's old .select('+password').
    const user = await User.scope('withPassword').findOne({
      where: { email: email.toLowerCase() },
    });

    // Check if user exists and password matches
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Send token
    sendTokenResponse(user, 200, res);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET ME: GET /api/auth/me
const getMe = async (req, res) => {
  // req.user is set by the protect middleware
  res.status(200).json({ success: true, user: req.user });
};

module.exports = { register, login, getMe };
