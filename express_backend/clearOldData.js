// Script to clear old prediction data
// Run this once to remove old predictions with incompatible schema

require('dotenv').config();
const mongoose = require('mongoose');
const Prediction = require('./models/Prediction');

const clearOldPredictions = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Delete all predictions (they'll be recreated with new predictions)
    const result = await Prediction.deleteMany({});
    console.log(`Deleted ${result.deletedCount} old predictions`);

    console.log('✅ Database cleaned successfully!');
    console.log('You can now make new predictions with the updated schema.');
    
    process.exit(0);
  } catch (error) {
    console.error('Error clearing predictions:', error);
    process.exit(1);
  }
};

clearOldPredictions();
