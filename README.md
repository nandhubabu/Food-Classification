# Food Classification Web Application

This project is a full-stack web application for classifying food images and retrieving their nutritional information. It uses a three-tier architecture:

1.  **React Frontend**: A modern, responsive user interface for uploading images and viewing results.
2.  **Express.js Backend**: A proxy server that securely forwards requests from the frontend to the Flask API.
3.  **Flask API**: A powerful Python backend that serves a pre-trained ResNet50 model for food classification and provides a detailed nutrition database.

## Features
- **Interactive Web UI**: Upload images easily and see predictions and nutrition data in a clean, organized layout.
- **Decoupled Architecture**: The frontend, proxy, and API are independent services, making the application scalable and easy to maintain.
- **Detailed Nutrition Info**: Get calories, protein, fat, carbs, and a summary of good/bad aspects for the top predicted food item.
- **Configurable**: All services can be configured via environment variables.

## Project Structure
```
/
├── express_backend/      # Node.js proxy server
│   ├── server.js
│   └── package.json
├── frontend/             # React/Vite frontend
│   ├── src/
│   └── package.json
├── app.py                # Main Flask API
├── model_utils.py        # Model loading and prediction logic
├── nutrition_data.py     # Nutrition database
├── food_101_resnet50.pth # Model weights
└── requirements.txt      # Python dependencies
```

## Setup & Run

This application requires three separate terminal sessions to run the three services.

### 1. Terminal 1: Run the Flask API

First, set up the Python environment and start the Flask server.

```bash
# Create a virtual environment and install dependencies
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

# Run the Flask server
python app.py
```
The Flask API will be running at `http://127.0.0.1:8000`.

### 2. Terminal 2: Run the Express.js Proxy

In a new terminal, navigate to the `express_backend` directory, install dependencies, and start the server.

```bash
cd express_backend

# Install dependencies
npm install

# Start the proxy server
npm start
```
The Express proxy will be running at `http://localhost:5000`.

### 3. Terminal 3: Run the React Frontend

In a third terminal, navigate to the `frontend` directory, install dependencies, and start the development server.

```bash
cd frontend

# Install dependencies
npm install

# Start the React app
npm run dev
```
Vite will start the development server, typically at `http://localhost:5173`.

## How to Use

1.  Once all three services are running, open your web browser and navigate to the address provided by the React development server (e.g., `http://localhost:5173`).
2.  Click the "Choose File" button to select a food image from your computer.
3.  Click the "Predict" button.
4.  The application will display the top predictions from the model, along with a detailed nutrition panel for the most likely food item.


