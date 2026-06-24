const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');
const Chat = require('./Chat');

// Each individual message inside a chat. In the old MongoDB version this was
// an embedded array on the Chat document; in MySQL it's its own table with
// a foreign key back to chats, since relational DBs don't store nested arrays.
const Message = sequelize.define(
  'Message',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    role: {
      type: DataTypes.ENUM('user', 'assistant'), // Only these two values allowed
      allowNull: false,
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
  },
  {
    timestamps: true, // createdAt acts as the message timestamp
    updatedAt: false, // Messages are never edited, so skip updatedAt
  }
);

// A message belongs to one chat; a chat has many messages, ordered by creation
Chat.hasMany(Message, { foreignKey: 'chatId', onDelete: 'CASCADE' });
Message.belongsTo(Chat, { foreignKey: { name: 'chatId', allowNull: false } });

module.exports = Message;
