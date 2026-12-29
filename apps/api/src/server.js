require("dotenv").config();

const app = require("./app");
const connectDB = require("./config/database");

const PORT = Number(process.env.PORT) || 5000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, "127.0.0.1", () => {
        console.log("--------------------------------");
        console.log("AI Document Assistant Backend");
        console.log(`Server running on http://127.0.0.1:${PORT}`);
        console.log(`Environment: ${process.env.APP_ENV || "development"}`);
        console.log("--------------------------------");
    });
};

startServer();