
const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const connectDB = require("./config/db");

// Import routes FIRST
const campaignRoutes     = require("./routes/campaignRoutes");
const serviceRoutes      = require("./routes/serviceRoutes");
const donationRoutes     = require("./routes/donationRoutes");
const paymentRoutes      = require("./routes/paymentRoutes");
const donationItemRoutes = require("./routes/donationItemRoutes");
const galleryRoutes      = require("./routes/galleryRoutes");
const volunteerRoutes    = require("./routes/volunteerRoutes");
const contactRoutes      = require("./routes/contactRoutes");
const uploadRoutes       = require("./routes/uploadRoutes");
const heroSliderRoutes   = require("./routes/heroSliderRoutes");
const authRoutes         = require("./routes/authRoutes");
const blogRoutes         = require("./routes/blogRoutes");
const reviewRoutes         = require("./routes/reviewRoutes");
const adminRoutes          = require("./routes/adminRoutes");
const bannerTemplateRoutes = require("./routes/bannerTemplateRoutes");
const storySliderRoutes    = require("./routes/storySliderRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

app.use("/api/campaigns",     campaignRoutes);
app.use("/api/services",      serviceRoutes);
app.use("/api/donations",     donationRoutes);
app.use("/api/payments",      paymentRoutes);
app.use("/api/donation-items",donationItemRoutes);
app.use("/api/gallery",       galleryRoutes);
app.use("/api/volunteers",    volunteerRoutes);
app.use("/api/contact",       contactRoutes);
app.use("/api/upload",        uploadRoutes);
app.use("/api/hero-slides",   heroSliderRoutes);
app.use("/api/auth",          authRoutes);
app.use("/api/blogs",         blogRoutes);
app.use("/api/reviews",          reviewRoutes);
app.use("/api/admin",            adminRoutes);
app.use("/api/banner-templates", bannerTemplateRoutes);
app.use("/api/story-slides",     storySliderRoutes);

// Health check — also verifies MongoDB is connected
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Sewaam Foundation API is running",
    });
});

app.get("/api/health", async (req, res) => {
    const mongoose = require("mongoose");
    const state = mongoose.connection.readyState;
    // 0=disconnected, 1=connected, 2=connecting, 3=disconnecting
    const stateMap = { 0: "disconnected", 1: "connected", 2: "connecting", 3: "disconnecting" };
    try {
        if (state === 1) {
            await mongoose.connection.db.admin().ping();
            return res.json({ success: true, db: "connected", state: stateMap[state] });
        }
        return res.json({ success: false, db: stateMap[state] || "unknown", state });
    } catch (err) {
        return res.status(500).json({ success: false, db: "error", error: err.message });
    }
});

// Start server after connecting to MongoDB
const startServer = async () => {
    try {
        await connectDB();

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, "0.0.0.0", () => {
            console.log(`Server running on http://0.0.0.0:${PORT}`);

            // Self-ping every 10 minutes to prevent Railway cold starts
            const SELF_URL = process.env.RAILWAY_PUBLIC_DOMAIN
                ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}`
                : `http://localhost:${PORT}`;

            setInterval(() => {
                fetch(`${SELF_URL}/`)
                    .then(() => console.log("[Keep-alive] ping sent"))
                    .catch(() => {});
            }, 10 * 60 * 1000); // every 10 minutes
        });
    } catch (error) {
        console.error("Failed to start server:", error.message);
        process.exit(1);
    }
};

startServer();


