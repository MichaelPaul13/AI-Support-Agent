const mongoose = require('mongoose');

const schema = new mongoose.Schema(
  {
    threadId: { type: String, index: true },
    text: { type: String, required: true },
    reply: { type: String, required: true },
    rating: { type: String, enum: ['up', 'down', null], default: null }
  },
  { timestamps: true }
);

// speed up recent history queries
schema.index({ threadId: 1, createdAt: -1 });

module.exports = mongoose.model('Message', schema);
