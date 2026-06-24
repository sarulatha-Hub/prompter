const { DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');
const { sequelize } = require('../config/db');

// Define the User table — equivalent to the old Mongoose userSchema
const User = sequelize.define(
  'User',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: { notEmpty: { msg: 'Name is required' } },
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true, // No two users can have same email
      validate: { isEmail: { msg: 'Must be a valid email' } },
      set(value) {
        // Always store email in lowercase, trimmed
        this.setDataValue('email', value.trim().toLowerCase());
      },
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: { len: { args: [6, 255], msg: 'Password must be at least 6 characters' } },
    },
    avatar: {
      type: DataTypes.STRING,
      defaultValue: '',
    },
    bio: {
      type: DataTypes.TEXT,
      defaultValue: '',
    },
    occupation: {
      type: DataTypes.STRING,
      defaultValue: '',
    },
    preferences: {
      // MySQL JSON column — equivalent to the nested preferences object in Mongoose
      type: DataTypes.JSON,
      defaultValue: { aiProvider: 'openai', language: 'en', theme: 'dark' },
    },
    googleId: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    githubId: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    isVerified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt automatically, like Mongoose
    defaultScope: {
      // Never return password by default — equivalent to Mongoose's select: false.
      // Use User.scope('withPassword') when you actually need it (login, change password).
      attributes: { exclude: ['password'] },
    },
    scopes: {
      withPassword: {
        attributes: {},
      },
    },
  }
);

// BEFORE creating or updating, hash the password if it was changed
User.beforeSave = User.beforeSave; // no-op placeholder to keep structure readable
User.addHook('beforeCreate', async (user) => {
  user.password = await bcrypt.hash(user.password, 12);
});
User.addHook('beforeUpdate', async (user) => {
  // changed() tells us which fields were modified on this instance
  if (user.changed('password')) {
    user.password = await bcrypt.hash(user.password, 12);
  }
});

// Instance method to compare entered password with stored hash
User.prototype.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = User;
