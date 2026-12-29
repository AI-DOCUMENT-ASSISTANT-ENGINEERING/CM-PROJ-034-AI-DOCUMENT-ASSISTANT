const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const documentRoutes = require("./routes/documentRoutes");

const app = express();

app.use(helmet());

app.use(cors({
    origin: process.env.APP_BASE_URL ||
        "http://localhost:3000"
}));

app.use(express.json({
    limit: "1mb"
}));

app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "AI Document Assistant Backend"
    });
});

app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        status: "OK",
        message: "Backend is running successfully"
    });
});

// Document management APIs
app.use("/api/v1/documents", documentRoutes);

module.exports = app;