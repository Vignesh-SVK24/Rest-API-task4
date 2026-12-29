const express = require('express');
const userRoutes = require('./routes/userRoutes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

// Create the Express app instance
const app = express();

// Parse incoming JSON bodies so routes can read req.body
app.use(express.json());

// Basic root route to confirm the API is alive
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'User API is running',
  });
});

// Mount all User CRUD routes under /api/users
app.use('/api/users', userRoutes);

// Handle unknown routes and unexpected errors after all routes
app.use(notFoundHandler);
app.use(errorHandler);

// Export the app without starting it here (keeps setup separate from server startup)
module.exports = app;
