const mongoose = require("mongoose");

const blogSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, "Blog title is required"],
            trim: true,
        },
        slug: {
            type: String,
            unique: true,
            trim: true,
        },
        excerpt: {
            type: String,
            default: "",
            trim: true,
        },
        content: {
            type: String,
            required: [true, "Blog content is required"],
        },
        image: {
            type: String,
            default: "/images/donate-hero.jpg",
        },
        author: {
            type: String,
            default: "Sewaam Foundation",
            trim: true,
        },
        category: {
            type: String,
            default: "Community Care",
            trim: true,
        },
        publishedDate: {
            type: Date,
            default: Date.now,
        },
        isPublished: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Blog", blogSchema);

