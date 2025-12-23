const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const fetch = require('node-fetch');
const cors = require('cors');
const morgan = require('morgan');
const multer = require('multer');
require('dotenv').config();

const connectDB = require('./config/database');
const authRoutes = require('./routes/auth');
const nutritionRoutes = require('./routes/nutrition');
const gamificationRoutes = require('./routes/gamification');
const predictionsRoutes = require('./routes/predictions');
const friendsRoutes = require('./routes/friends');
const communityRoutes = require('./routes/community');
const chatRoutes = require('./routes/chat');
const setupSocket = require('./socket/socket');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: [
      process.env.CLIENT_URL || 'http://localhost:3000',
      'http://localhost:3000',
      'http://localhost:3001',
      'http://localhost:5173',
      'http://localhost:5174',
      'http://127.0.0.1:3000',
      'http://127.0.0.1:3001',
      'http://127.0.0.1:5173',
      'http://127.0.0.1:5174'
    ],
    methods: ['GET', 'POST'],
    credentials: true,
    allowEIO3: true
  }
});

// Connect to MongoDB
connectDB();

// Setup Socket.IO
setupSocket(io);

// Configuration
const PORT = process.env.PORT || 5000;
const FLASK_API_URL = process.env.FLASK_API_URL || 'http://127.0.0.1:8000';

// Multer setup for handling file uploads in memory
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

// Middleware
app.use(cors()); // Enable CORS for all routes
app.use(express.json({ limit: '10mb' })); // Allow large JSON payloads for base64 images
app.use(morgan('dev')); // Logging
app.use(express.urlencoded({ extended: true }));

// Authentication routes
app.use('/api/auth', authRoutes);

// Nutrition tracking routes
app.use('/api/nutrition', nutritionRoutes);

// Gamification routes
app.use('/api/gamification', gamificationRoutes);

// Friends/Social routes
app.use('/api/friends', friendsRoutes);

// Community Q&A routes
app.use('/api/community', communityRoutes);

// Chat routes
app.use('/api/chat', chatRoutes);

// Predictions routes
app.use('/api/predictions', predictionsRoutes);

// Simple health check for the proxy
app.get('/api/_debug', (req, res) => {
    res.status(200).json({
        proxy_status: 'running',
        flask_target: FLASK_API_URL,
        mongodb_status: 'connected'
    });
});

// Generic proxy for all other /api routes
app.all('/api/*', async (req, res) => {
    const flask_path_and_query = req.originalUrl.replace('/api', '');
    const url = `${FLASK_API_URL}${flask_path_and_query}`;
    
    const options = {
        method: req.method,
        headers: {
            'Content-Type': req.get('Content-Type') || 'application/json',
        },
        body: (req.method !== 'GET' && req.method !== 'HEAD' && req.body && Object.keys(req.body).length > 0) ? JSON.stringify(req.body) : undefined,
        timeout: 30000, // 30 seconds timeout
    };

    console.log(`Forwarding request to: ${url}`);

    try {
        const flask_res = await fetch(url, options);
        const data = await flask_res.json();
        res.status(flask_res.status).json(data);
    } catch (error) {
        console.error('Proxy error:', error);
        res.status(502).json({ error: 'Proxy error', details: error.message });
    }
});

// Proxy nutrition requests
app.get('/api/nutrition/:foodName', async (req, res) => {
  const { foodName } = req.params;
  try {
    const response = await fetch(`${FLASK_API_URL}/nutrition/${encodeURIComponent(foodName)}`);
    if (!response.ok) {
      throw new Error(`Flask API responded with ${response.status}`);
    }
    const data = await response.json();
    res.json(data);
  } catch (error) {
    console.error('Error proxying to /nutrition:', error);
    res.status(500).json({ error: 'Proxy request failed' });
  }
});

// Proxy prediction requests by converting file to base64
app.post('/api/predict', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded.' });
    }

    // Convert image buffer to base64
    const imageBase64 = req.file.buffer.toString('base64');

    const flaskResponse = await fetch(`${FLASK_API_URL}/predict?${new URLSearchParams(req.query)}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        image_base64: imageBase64,
      }),
    });

    const data = await flaskResponse.json();
    
    if (!flaskResponse.ok) {
      return res.status(flaskResponse.status).json(data);
    }

    res.json(data);
  } catch (error) {
    console.error('Error proxying prediction request:', error);
    res.status(500).json({ error: 'Proxy request failed' });
  }
});

app.get('/api/food_classes', async (req, res) => {
  try {
    const response = await fetch(`${FLASK_API_URL}/food_classes`);
    if (!response.ok) {
      throw new Error(`Flask API responded with ${response.status}`);
    }
    const data = await response.json();
    res.json(data);
  } catch (error) {
    console.error('Error proxying to /food_classes:', error);
    res.status(500).json({ error: 'Proxy request failed' });
  }
});

server.listen(PORT, () => {
    console.log(`Express proxy server listening on port ${PORT}`);
    console.log(`Socket.IO server is ready for WebSocket connections`);
    console.log(`Forwarding API requests to Flask at ${FLASK_API_URL}`);
});

