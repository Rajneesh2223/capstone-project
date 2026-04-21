const express = require("express");

const app = express();

// Read a message from an environment variable, with a default value
const message = process.env.BACKEND_MESSAGE || "Hello from the backend!";

app.get("/api", (req, res) => {
  res.json({ message });
});

app.get("/healthz", (req, res) => {
  res.status(200).json({ status: "ok" });
});

module.exports = app;
