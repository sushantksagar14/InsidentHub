require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const incidentRoutes = require('./routes/incidentRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// ---------- Middleware ----------
app.use(cors()); // allow the React app (different port) to call this API
app.use(express.json()); // read JSON request bodies

// ---------- Routes ----------
app.get('/api/health', (req, res) => {
  res.status(200).json({ message: 'IncidentHub API is running' });
});

app.use('/api/incidents', incidentRoutes);

// Unknown routes -> 404
app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
});

// ---------- Central error handler ----------
// Any error passed with next(error) ends up here.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  // Invalid JSON in the request body
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON in request body' });
  }

  // Mongoose schema validation error
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: 'Validation failed', errors });
  }

  // Invalid ObjectId or wrong data type
  if (err.name === 'CastError') {
    return res.status(400).json({ message: `Invalid value for ${err.path}` });
  }

  console.error(err);
  res.status(500).json({ message: 'Something went wrong on the server' });
});

// ---------- Start server ----------
// Connect to MongoDB first, then start listening for requests.
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
});
