const mongoose = require("mongoose");

mongoose.connection.on("connected", () => {
    console.log("MongoDB connected successfully");
    console.log("Database:", mongoose.connection.name);
});

mongoose.connection.on("disconnected", () => {
    console.warn("MongoDB connection lost");
});

mongoose.connection.on("reconnected", () => {
    console.log("MongoDB connection restored");
});

mongoose.connection.on("error", (error) => {
    console.error("MongoDB connection error:", error.name);
});

const connectDB = async () => {

    try {

        const databaseUrl = process.env.DATABASE_URL;

        if (!databaseUrl) {
            console.error("DATABASE_URL is not configured");
            process.exit(1);
        }

        await mongoose.connect(databaseUrl, {
            dbName: "ai_document_assistant",
            serverSelectionTimeoutMS: 10000,
            connectTimeoutMS: 10000,
            maxPoolSize: 10
        });

    } catch (error) {

        console.error("MongoDB connection failed");
        console.error("Error type:", error.name);

        console.error(
            "Check Atlas network access and internet connectivity."
        );

        process.exit(1);
    }
};

module.exports = connectDB;