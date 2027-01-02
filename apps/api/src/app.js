const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const documentRoutes = require("./routes/documentRoutes");
const authRoutes = require("./routes/authRoutes");
const resultRoutes = require("./routes/resultRoutes");

const app = express();

// Security headers
app.use(helmet());

// Frontend communication
app.use(cors({
    origin: process.env.APP_BASE_URL ||
        "http://localhost:3000"
}));

// JSON body parser
app.use(express.json({
    limit: "1mb"
}));

// Welcome endpoint
app.get("/", (req, res) => {

    res.json({
        success: true,
        message: "AI Document Assistant Backend"
    });
});

// Health check
app.get("/health", (req, res) => {

    res.status(200).json({
        success: true,
        status: "OK",
        message: "Backend is running successfully"
    });
});

// Authentication APIs
app.use("/api/v1/auth", authRoutes);

// Document management APIs
app.use("/api/v1/documents", documentRoutes);

// AI result APIs
app.use("/api/v1/results", resultRoutes);

module.exports = app;