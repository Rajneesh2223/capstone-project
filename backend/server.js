const express = require('express');
const app = express();
const port = 3001;

// Read a message from an environment variable, with a default value
const message = process.env.BACKEND_MESSAGE || "Hello from the backend!";

app.get('/api', (req, res) => {
  res.json({ message: message });
});

app.listen(port, () => {
  console.log(`Backend listening at http://localhost:${port}`);
});