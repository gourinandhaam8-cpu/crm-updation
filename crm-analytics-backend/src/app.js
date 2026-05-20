const express = require('express');
const jwt = require('jsonwebtoken');
const app = express();

app.use(express.json());

// Temporary test login route
app.post('/api/login', (req, res) => {
  const { username, role } = req.body;
  const token = jwt.sign(
    { username, role },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );
  res.json({ token });
});

const analyticsRoutes = require('./routes/analytics');
const recordingsRoutes = require('./routes/recordings');

app.use('/api/analytics', analyticsRoutes);
app.use('/api/recordings', recordingsRoutes);

module.exports = app;