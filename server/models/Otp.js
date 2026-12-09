const mongoose = require("mongoose");

const otpSchema = new mongoose.Schema(
    {
        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true,
            index: true,
        },
        otp: {
            type: String,
            required: true,
        },
        purpose: {
            type: String,
            enum: ["user_auth", "admin_auth", "super_admin_auth"],
            default: "user_auth",
        },
        // Auto-expire documents after 10 minutes (600 seconds)
        createdAt: {
            type: Date,
            default: Date.now,
            expires: 600,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Otp", otpSchema);

