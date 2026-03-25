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
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url} (Origin: ${req.headers.origin})`);
  next();
});

const path = require('path');

// Routes
app.use('/api/feedback', feedbackRoutes);

const fs = require('fs');

// Serving Production Builds
const reactDist = path.join(__dirname, '../react-client/dist');

// Try both possible Angular output paths
let angularDist = path.join(__dirname, '../angular-client/dist/angular-client/browser');
if (!fs.existsSync(angularDist)) {
  angularDist = path.join(__dirname, '../angular-client/dist/angular-client');
}
console.log('React dist:', reactDist, '| exists:', fs.existsSync(reactDist));
console.log('Angular dist:', angularDist, '| exists:', fs.existsSync(angularDist));

// Serve Angular Dashboard on /admin
app.use('/admin', express.static(angularDist));
app.use('/admin', (req, res) => {
  const indexPath = path.join(angularDist, 'index.html');
  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    res.status(404).send('Admin dashboard not built yet. Run: npm run build:angular');
  }
});

// Serve React App on root
app.use(express.static(reactDist));
app.use((req, res, next) => {
  if (req.path.startsWith('/api')) {
    return next();
  }
  res.sendFile(path.join(reactDist, 'index.html'));
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Server error:', err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

// Connect to Database at startup
connectDB().then(async () => {
  const Feedback = require('./models/Feedback');
  const count = await Feedback.countDocuments();
  if (count === 0) {
    console.log('Seeding test feedback...');
    await Feedback.create({
      studentName: 'Test Student',
      course: 'Web Development',
      rating: 5,
      comment: 'Initial test feedback for debugging.'
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;

