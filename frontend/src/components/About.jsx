import React, { useState, useEffect } from 'react';
import { getFoodClasses } from '../api';
import './About.css';

function About() {
  const [foodClasses, setFoodClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchFoodClasses = async () => {
      try {
        setLoading(true);
        const classes = await getFoodClasses();
        setFoodClasses(classes);
      } catch (err) {
        setError('Failed to load food classes. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchFoodClasses();
  }, []);

  return (
    <div className="about-container">
      <h1>About Food Classification AI</h1>
      
      <section className="app-description">
        <h2>What is this application?</h2>
        <p>
          Welcome to the <strong>Food Classification AI</strong> - an intelligent web application 
          that uses advanced deep learning technology to identify food items from images. 
          Simply upload a photo of your meal, and our AI model will analyze it and predict 
          what food it is with impressive accuracy.
        </p>
        
        <h2>How does it work?</h2>
        <p>
          This application is powered by a <strong>ResNet-50</strong> deep neural network, 
          a state-of-the-art computer vision model trained on the <strong>Food-101 dataset</strong>. 
          The model has learned to recognize 101 different food categories by analyzing thousands 
          of food images. When you upload an image, the model processes it through multiple layers 
          of neural networks to identify distinctive features and patterns that help classify the food.
        </p>

        <h2>Features</h2>
        <ul className="features-list">
          <li>🔍 <strong>Accurate Classification:</strong> Identifies food items from 101 different categories</li>
          <li>📊 <strong>Confidence Scores:</strong> Shows how confident the AI is about each prediction</li>
          <li>🍎 <strong>Nutrition Information:</strong> Provides nutritional data for the top predicted food item</li>
          <li>📱 <strong>Easy to Use:</strong> Simple drag-and-drop interface for quick analysis</li>
          <li>⚡ <strong>Fast Results:</strong> Get predictions in seconds</li>
        </ul>

        <h2>Supported Food Classes</h2>
        <p>
          Our model can identify <strong>101 different types of food</strong>, ranging from 
          common dishes to international cuisine. Below is the complete list of food categories 
          the AI has been trained to recognize:
        </p>
      </section>

      {loading && <p className="loading-text">Loading food classes...</p>}
      {error && <p className="error-message">{error}</p>}
      {foodClasses.length > 0 && (
        <section className="food-classes-section">
          <ul className="food-classes-list">
            {foodClasses.map((foodClass, index) => (
              <li key={foodClass} className="food-class-item">
                <span className="item-number">{index + 1}.</span>
                <span className="item-name">{foodClass.replace(/_/g, ' ')}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="disclaimer-section">
        <h3>Disclaimer</h3>
        <p>
          This application is for educational and entertainment purposes. While the AI model 
          is highly accurate, it may not always correctly identify food items, especially if 
          the image quality is poor or the food is not well-represented in the training data. 
          Nutritional information is approximate and should not be used as medical or dietary advice.
        </p>
      </section>
    </div>
  );
}

export default About;
