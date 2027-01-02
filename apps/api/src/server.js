require("dotenv").config();

const app = require("./app");
const connectDB = require("./config/database");

const PORT = Number(process.env.PORT) || 5000;

const startServer = async () => {
    await connectDB();

    const HOST = process.env.HOST || "0.0.0.0";

    app.listen(PORT, HOST, () => {
        console.log("--------------------------------");
        console.log("AI Document Assistant Backend");
        console.log(`Server running on http://${HOST}:${PORT}`);
        console.log(`Environment: ${process.env.APP_ENV || "development"}`);
        console.log("--------------------------------");
    });
};

startServer();