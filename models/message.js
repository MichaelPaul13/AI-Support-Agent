const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema({
user: { type: String, default: 'customer' },
content: String,
reply: String,
ts: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Message', MessageSchema);