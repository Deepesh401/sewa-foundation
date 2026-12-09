const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Name is required"],
            trim: true,
        },
        location: {
            type: String,
            trim: true,
            default: "Supporter",
        },
        rating: {
            type: Number,
            default: 5,
            min: 1,
            max: 5,
        },
        comment: {
            type: String,
            required: [true, "Review comment is required"],
            trim: true,
        },
        isApproved: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Review", reviewSchema);

