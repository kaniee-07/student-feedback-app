const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { connectDB } = require('./db');
const feedbackRoutes = require('./routes/feedback');

const app = express();
const PORT = process.env.PORT || 5000;

/**
 * EXPRESS 5 ROUTING NOTE:
 * In Express 5, wildcards like '*' require a name or capturing group if used in a path string.
 * We use app.use() without a path string for catch-alls to ensure compatibility.
 */

// Middleware
app.use(cors());
app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

const path = require('path');

// Routes
app.use('/api/feedback', feedbackRoutes);

// Serving Production Builds
// React is the main app, Angular is the admin dashboard
const reactDist = path.join(__dirname, '../react-client/dist');
const angularDist = path.join(__dirname, '../angular-client/dist/angular-client/browser');

// Serve Angular Dashboard on /admin
app.use('/admin', express.static(angularDist));
app.use('/admin', (req, res) => {
  res.sendFile(path.join(angularDist, 'index.html'));
});

// Serve React App on root
app.use(express.static(reactDist));
app.use((req, res) => {
  if (req.path.startsWith('/api')) {
    console.warn(`[404] API route not found: ${req.method} ${req.path}`);
    return res.status(404).json({ error: 'API route not found' });
  }
  res.sendFile(path.join(reactDist, 'index.html'));
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Server error:', err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

// Connect to Database at startup (Mongoose queues commands)
connectDB();

async function startServer() {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

if (process.env.NODE_ENV !== 'production') {
  startServer();
}

module.exports = app;

