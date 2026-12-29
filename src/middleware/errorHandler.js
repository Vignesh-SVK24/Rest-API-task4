// Runs when no route matched the incoming request URL
function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
}

// Central error handler (Express recognizes it by its 4 parameters)
function errorHandler(err, req, res, next) {
  // Handle invalid JSON sent by the client (thrown by express.json())
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON payload',
    });
  }

  const statusCode = err.statusCode || 500;

  if (statusCode >= 500) {
    console.error('Unexpected error:', err);
  }

  res.status(statusCode).json({
    success: false,
    message: statusCode >= 500 ? 'Internal server error' : err.message,
  });
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
