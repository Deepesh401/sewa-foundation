const mongoose = require("mongoose");

const campaignSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
        },

        slug: {
            type: String,
            required: true,
            lowercase: true,
            trim: true,
        },

        description: {
            type: String,
            required: true,
        },

        image: {
            type: String,
            default: "",
        },

        videoUrl: {
            type: String,
            default: "",
            trim: true,
        },

        gallery: {
            type: [String],
            default: [],
        },

        donationTiers: {
            type: [
                {
                    amount: { type: Number, required: true, min: 1 },
                    label: { type: String, trim: true, default: "" },
                    popular: { type: Boolean, default: false },
                },
            ],
            default: [],
        },

        targetAmount: {
            type: Number,
            required: true,
            min: 1,
        },

        raisedAmount: {
            type: Number,
            default: 0,
            min: 0,
        },

        donorsCount: {
            type: Number,
            default: 0,
            min: 0,
        },

        category: {
            type: String,
            default: "Community",
            trim: true,
        },

        hasTaxBenefit: {
            type: Boolean,
            default: true,
        },

        startDate: Date,
        endDate: Date,

        status: {
            type: String,
            default: "Active",
        },

        featured: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Campaign", campaignSchema);
