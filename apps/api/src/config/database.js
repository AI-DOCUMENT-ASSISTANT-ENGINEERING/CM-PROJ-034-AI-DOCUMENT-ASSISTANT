const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI, {
    dbName: "ai_document_assistant"
});

        console.log("MongoDB connected successfully");
        console.log("Database:", mongoose.connection.name);

    } catch (error) {
        console.error("MongoDB connection failed");
        console.error("Error type:", error.name);
        process.exit(1);
    }
};

module.exports = connectDB;