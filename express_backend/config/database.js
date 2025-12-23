const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected');
  } catch (error) {
    console.error('Error connecting to MongoDB:', error.message);
    console.log('Server will continue running without MongoDB. Install and start MongoDB to use authentication features.');
    // Don't exit process, allow server to run without MongoDB
    // process.exit(1);
  }
};

module.exports = connectDB;
