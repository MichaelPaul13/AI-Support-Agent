const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 5000;

//security & middleware  (place BEFORE routes)
const helmet = require('helmet');         // if you installed it
app.use(helmet());
app.use(cors());
app.use(express.json());
        // add at the top with other requires

// ...existing middleware
app.use(express.json());

// serve files in ./public
app.use(express.static(path.join(__dirname, 'public'))); // serves /public/index.html

// connect to MongoDB
mongoose.connect(process.env.MONGODB_URI, {
  serverSelectionTimeoutMS: 10000,
})
  .then(() => console.log('✅ Connected to MongoDB Atlas'))
  .catch(err => {
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1);
  });

// simple health check
app.get('/', (_req, res) => {
  res.send('AI Support Bot backend is running');
});

// routes
const chatbotRoutes = require('./routes/chatbot');
console.log('typeof chatbotRoutes =', typeof chatbotRoutes); // should log "function"
app.use('/api/chatbot', chatbotRoutes);

// start
app.listen(port, () => {
  console.log(`🚀 Server running on http://localhost:${port}`);
});
