// Centralized error handler — catches anything passed to next(err)
// or thrown in an async route wrapped with a try/catch that calls next(err)
const errorHandler = (err, req, res, next) => {
  console.error('Error:', err.message);

  // Sequelize validation error (e.g. missing required field, bad email format)
  if (err.name === 'SequelizeValidationError') {
    const messages = err.errors.map((e) => e.message);
    return res.status(400).json({ message: messages.join(', ') });
  }

  // Sequelize unique constraint error (e.g. duplicate email)
  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(400).json({ message: 'Duplicate field value entered' });
  }

  // Sequelize foreign key constraint error (e.g. referencing a chat that doesn't exist)
  if (err.name === 'SequelizeForeignKeyConstraintError') {
    return res.status(400).json({ message: 'Invalid reference to related resource' });
  }

  res.status(err.statusCode || 500).json({
    message: err.message || 'Server Error',
  });
};

// 404 handler for unmatched routes
const notFound = (req, res, next) => {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
};

module.exports = { errorHandler, notFound };
