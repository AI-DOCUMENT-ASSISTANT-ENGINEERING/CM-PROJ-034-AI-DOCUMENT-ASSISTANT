const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        const databaseUrl = process.env.DATABASE_URL;

        if (!databaseUrl) {
            throw new Error("DATABASE_URL is not configured");
        }

        await mongoose.connect(databaseUrl, {
            dbName: "ai_document_assistant",
            serverSelectionTimeoutMS: 10000
        });

        console.log("MongoDB connected successfully");
        console.log("Database:", mongoose.connection.name);

    } catch (error) {
        console.error("MongoDB connection failed");
        console.error("Error type:", error.name);
        console.error("Error message:", error.message);
        process.exit(1);
    }
};

module.exports = connectDB;