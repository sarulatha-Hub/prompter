// Central place to import all models from. Requiring this file guarantees
// every model file runs (registering its associations) before anything
// tries to query the database.
const User = require('./User');
const Chat = require('./Chat');
const Message = require('./Message');
const Prompt = require('./Prompt');

module.exports = { User, Chat, Message, Prompt };
