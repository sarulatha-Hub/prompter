const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');
const User = require('./User');

// Stores a generated/optimized prompt so users can revisit or reuse it
const Prompt = sequelize.define(
  'Prompt',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    rawIdea: {
      type: DataTypes.TEXT,
      allowNull: false, // What the user originally typed
    },
    optimizedPrompt: {
      type: DataTypes.TEXT,
      allowNull: false, // The improved prompt produced by the AI
    },
    targetModel: {
      type: DataTypes.STRING, // e.g. "chatgpt", "claude", "midjourney"
      defaultValue: 'chatgpt',
    },
    isFavorite: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    tags: {
      // MySQL JSON column standing in for the old array-of-strings field
      type: DataTypes.JSON,
      defaultValue: [],
    },
  },
  {
    timestamps: true,
  }
);

// A prompt belongs to one user; a user can have many saved prompts
Prompt.belongsTo(User, { foreignKey: { name: 'userId', allowNull: false }, onDelete: 'CASCADE' });
User.hasMany(Prompt, { foreignKey: 'userId' });

module.exports = Prompt;
