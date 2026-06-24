const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const { errorHandler, notFound } = require('./middleware/errorHandler');

const app = express();

// MIDDLEWARE — runs on every request
app.use(helmet()); // Security headers
app.use(morgan('dev')); // Logs requests in console
app.use(
  cors({
    origin: process.env.CLIENT_URL, // Only allow our frontend
    credentials: true,
  })
);
app.use(express.json()); // Parse JSON request bodies
app.use(cookieParser());

// Basic rate limiting to stop spam/abuse on the API
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300, // limit each IP to 300 requests per window
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', apiLimiter);

// ROUTES
app.use('/api/auth', require('./routes/auth'));
app.use('/api/chat', require('./routes/chat'));
app.use('/api/prompt', require('./routes/prompt'));
app.use('/api/user', require('./routes/user'));

// Health check route
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'PromptForge API running' });
});

// 404 + error handling (must be last)
app.use(notFound);
app.use(errorHandler);

module.exports = app;
