const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';
const PROXY_URL = '/api';
const FLASK_URL = 'http://127.0.0.1:8000'; // Direct URL for Flask

/**
 * Sends a base64 encoded image to the backend for prediction.
 * @param {string} imageBase64 The base64 encoded image string.
 * @param {number} topK The number of top predictions to return.
 * @returns {Promise<object>} The prediction results from the API.
 */
export async function predictBase64(imageBase64, topK = 5) {
  try {
    const response = await fetch(`${FLASK_URL}/predict?top_k=${topK}&include_nutrition=true`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        image_base64: imageBase64
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Network response was not ok.' }));
      throw new Error(errorData.error || `Request failed with status ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error in predictBase64:', error);
    // Re-throw the error so the UI component can catch it and display a message
    throw error;
  }
}

/**
 * Fetches the list of food classes from the backend.
 * @returns {Promise<Array>} A promise that resolves to the array of food classes.
 */
export async function getFoodClasses() {
  // Use the proxy for simple GET requests
  const response = await fetch(`${PROXY_URL}/food_classes`);
  if (!response.ok) {
    throw new Error('Failed to fetch food classes');
  }
  return response.json();
}

/**
 * Predicts the food item in the image file.
 * @param {File} file The image file to predict.
 * @param {number} topK The number of top predictions to return.
 * @returns {Promise<object>} The prediction results from the Flask server.
 */
export async function predict(file, topK) {
  const formData = new FormData();
  formData.append('file', file);

  // Send prediction directly to Flask, bypassing the proxy for file uploads
  const response = await fetch(`${FLASK_URL}/predict?top_k=${topK}`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Prediction request failed' }));
    throw new Error(errorData.error || 'Prediction failed');
  }
  return response.json();
}

/**
 * Gets the nutrition information for a food item.
 * @param {string} foodName The name of the food item.
 * @returns {Promise<object>} The nutrition information from the proxy.
 */
export async function getNutrition(foodName) {
  // Use the proxy for simple GET requests
  const response = await fetch(`${PROXY_URL}/nutrition/${foodName}`);
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Nutrition data request failed' }));
    throw new Error(errorData.error || 'Failed to fetch nutrition data');
  }
  return response.json();
}

/**
 * Multi-food prediction - detects multiple food items in one image.
 * @param {string} imageBase64 The base64 encoded image string.
 * @param {number} topK The number of top predictions to return per region.
 * @param {number} gridSize The grid division size (2 = 2x2, 3 = 3x3).
 * @param {number} confidenceThreshold Minimum confidence to include a detection.
 * @returns {Promise<object>} The multi-food detection results.
 */
export async function predictMultiFood(imageBase64, topK = 5, gridSize = 2, confidenceThreshold = 0.3) {
  try {
    const response = await fetch(
      `${FLASK_URL}/predict_multi?top_k=${topK}&grid_size=${gridSize}&confidence_threshold=${confidenceThreshold}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          image_base64: imageBase64
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Multi-food prediction failed' }));
      throw new Error(errorData.error || `Request failed with status ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error in predictMultiFood:', error);
    throw error;
  }
}

