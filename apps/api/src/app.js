const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const app = express();

// Security headers
app.use(helmet());

// Frontend communication
app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000"
}));

// Parse incoming JSON
app.use(express.json({ limit: "1mb" }));

// Welcome API
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "AI Document Assistant Backend"
    });
});

// Health check API
app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        status: "OK",
        message: "Backend is running successfully"
    });
});

module.exports = app;