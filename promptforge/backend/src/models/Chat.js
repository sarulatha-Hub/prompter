const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');
const User = require('./User');

// A chat session — the "header" row. Individual messages live in the
// separate Message table (see Message.js) since SQL tables can't embed arrays
// the way the old MongoDB document did.
const Chat = sequelize.define(
  'Chat',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    title: {
      type: DataTypes.STRING,
      defaultValue: 'New Chat',
    },
    provider: {
      type: DataTypes.STRING,
      defaultValue: 'openai', // Which AI was used
    },
    isFavorite: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  },
  {
    timestamps: true,
  }
);

// A chat belongs to one user; a user can have many chats
Chat.belongsTo(User, { foreignKey: { name: 'userId', allowNull: false }, onDelete: 'CASCADE' });
User.hasMany(Chat, { foreignKey: 'userId' });

module.exports = Chat;
