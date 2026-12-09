const mongoose = require("mongoose");

const adminUserSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Name is required"],
            trim: true,
        },
        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            lowercase: true,
            trim: true,
        },
        password: {
            type: String,
            required: [true, "Password is required"],
            minlength: 6,
        },
        role: {
            type: String,
            enum: ["super_admin", "staff_admin"],
            default: "staff_admin",
        },
        // Allowed tab IDs e.g. ["Blogs"], ["Campaigns", "Blogs"], etc.
        permissions: {
            type: [String],
            default: [],
        },
        isActive: {
            type: Boolean,
            default: true,
        },
        createdBy: {
            type: String,
            default: "super_admin",
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("AdminUser", adminUserSchema);

