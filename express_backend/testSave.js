// Test script to verify prediction saving works
require('dotenv').config();
const mongoose = require('mongoose');
const Prediction = require('./models/Prediction');
const User = require('./models/User');

const testPredictionSave = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Find first user
    const user = await User.findOne({});
    if (!user) {
      console.log('❌ No user found. Please register a user first.');
      process.exit(1);
    }

    console.log('Found user:', user.username);

    // Test single food prediction
    const testPrediction = {
      userId: user._id,
      predictedFood: 'test_pizza',
      confidence: 0.95,
      portionSize: 'medium',
      adjustedCalories: 300,
      multiFoodMode: false
    };

    console.log('Creating test prediction:', testPrediction);

    const saved = await Prediction.create(testPrediction);
    console.log('✅ Test prediction saved successfully!');
    console.log('Prediction ID:', saved._id);

    // Verify it was saved
    const count = await Prediction.countDocuments({ userId: user._id });
    console.log(`Total predictions for user: ${count}`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error);
    process.exit(1);
  }
};

testPredictionSave();
