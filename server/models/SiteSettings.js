
const mongoose = require("mongoose");

const siteSettingsSchema = new mongoose.Schema(
    {
        siteName: {
            type: String,
            default: "Sewaam Foundation",
        },

        tagline: {
            type: String,
            default: "",
        },

        aboutText: {
            type: String,
            default: "",
        },

        logoUrl: {
            type: String,
            default: "",
        },

        heroImageUrl: {
            type: String,
            default: "",
        },

        heroSlides: {
            type: [
                {
                    image:       { type: String, default: "" },
                    title:       { type: String, default: "" },
                    subtitle:    { type: String, default: "" },
                    buttonLabel: { type: String, default: "Donate Now" },
                    buttonLink:  { type: String, default: "/donate" },
                    order:       { type: Number, default: 0 },
                },
            ],
            default: [],
        },

        bannerTemplates: {
            type: [
                {
                    highlightTitle: { type: String, default: "" },
                    title:          { type: String, default: "" },
                    subtitle:       { type: String, default: "" },
                    buttonLabel:    { type: String, default: "DONATE NOW" },
                    buttonLink:     { type: String, default: "/campaigns" },
                    image:          { type: String, default: "" },
                    bgColor:        { type: String, default: "#fdfaf6" },
                    order:          { type: Number, default: 0 },
                },
            ],
            default: [],
        },

        storySlides: {
            type: [
                {
                    image:     { type: String, default: "" },
                    mediaType: { type: String, enum: ["image", "video"], default: "image" },
                    title:     { type: String, default: "" },
                    message:   { type: String, default: "" },
                    iconType:  { type: String, default: "heart" },
                    order:     { type: Number, default: 0 },
                },
            ],
            default: [],
        },

        contactEmail: {
            type: String,
            default: "",
        },

        contactPhone: {
            type: String,
            default: "",
        },

        address: {
            type: String,
            default: "",
        },

        socialLinks: {
            website: { type: String, default: "" },
            instagram: { type: String, default: "" },
            facebook: { type: String, default: "" },
            youtube: { type: String, default: "" },
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model(
    "SiteSettings",
    siteSettingsSchema
);
