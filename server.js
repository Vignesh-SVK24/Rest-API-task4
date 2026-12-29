const app = require('./src/app');

// Use the environment's port if provided, otherwise fall back to 3000 locally
const PORT = process.env.PORT || 3000;

// Start the HTTP server and print the local address
app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
