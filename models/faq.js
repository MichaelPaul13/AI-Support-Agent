const mongoose = require('mongoose');

const schema = new mongoose.Schema({
  q: String,
  a: String,
  tags: [String]
});

// enable Mongo text search
schema.index({ q: 'text', a: 'text', tags: 'text' });

module.exports = mongoose.model('FAQ', schema);
