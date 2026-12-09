
const mongoose = require("mongoose");
const dns = require("node:dns");

// Use Google/Cloudflare public DNS to avoid SRV lookup issues
dns.setServers(["8.8.8.8", "8.8.4.4", "1.1.1.1"]);

// Keep bufferCommands ON (default) so queries queue while connecting
// instead of failing immediately on cold start
mongoose.set("bufferCommands", true);

const connectDB = async () => {
    try {
        mongoose.connection.on("connected", () => {
            console.log("MongoDB Atlas connected successfully");
        });
        mongoose.connection.on("error", (err) => {
            console.error("MongoDB connection error:", err.message);
        });
        mongoose.connection.on("disconnected", () => {
            console.warn("MongoDB disconnected — will reconnect automatically");
        });

        await mongoose.connect(process.env.MONGODB_URI, {
            serverSelectionTimeoutMS: 15000,  // 15s to find a server
            socketTimeoutMS: 30000,           // 30s for individual operations
            connectTimeoutMS: 15000,          // 15s to establish connection
            maxPoolSize: 10,
            minPoolSize: 1,
        });

        return mongoose.connection;
    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
        throw error;
    }
};

module.exports = connectDB;
