const { Sequelize } = require('sequelize');

// Create the Sequelize connection using credentials from .env
// Sequelize is the ORM that lets us define JS "models" that map to MySQL tables,
// the same way Mongoose mapped JS schemas to MongoDB collections.
const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    dialect: 'mysql',
    logging: false, // Set to console.log if you want to see every SQL query
    define: {
      // Use camelCase in JS but snake_case for actual DB columns (common convention)
      underscored: true,
    },
  }
);

// Test the connection and sync models to actual tables
const connectDB = async () => {
  try {
    // Verify we can actually reach the database
    await sequelize.authenticate();
    console.log(`MySQL Connected: ${process.env.DB_HOST || 'localhost'}/${process.env.DB_NAME}`);

    // Make sure every model (and its associations) has been registered
    // before we ask Sequelize to sync tables.
    require('../models');

    // Create/update tables to match our model definitions.
    // alter:true makes Sequelize adjust existing tables instead of dropping them —
    // safe for development. For production, use proper migrations instead.
    await sequelize.sync({ alter: true });
    console.log('Database synced');
  } catch (error) {
    console.error(`Database Error: ${error.message}`);
    process.exit(1); // Exit with failure code
  }
};

module.exports = { sequelize, connectDB };
