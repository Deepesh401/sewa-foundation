const SiteSettings = require("../models/SiteSettings");

// GET /api/story-slides — public, returns Our Stories photo slides
const getStorySlides = async (req, res) => {
    try {
        let settings = await SiteSettings.findOne();
        if (!settings) settings = await SiteSettings.create({});
        const slides = (settings.storySlides || [])
            .sort((a, b) => a.order - b.order);
        res.json({ success: true, slides });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// PUT /api/story-slides — admin, replaces Our Stories photo slides
const updateStorySlides = async (req, res) => {
    try {
        const { slides } = req.body;
        if (!Array.isArray(slides)) {
            return res.status(400).json({ success: false, message: "slides must be an array" });
        }
        if (slides.length > 12) {
            return res.status(400).json({ success: false, message: "Maximum 12 story slides allowed" });
        }

        const normalised = slides.map((s, i) => ({
            image:     s.image     || "",
            mediaType: s.mediaType === "video" ? "video" : "image",
            title:     s.title     || "",
            message:   s.message   || "",
            iconType:  s.iconType  || "heart",
            order:     i,
        }));

        let settings = await SiteSettings.findOne();
        if (!settings) settings = await SiteSettings.create({});
        settings.storySlides = normalised;
        await settings.save();

        res.json({ success: true, slides: settings.storySlides });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

module.exports = { getStorySlides, updateStorySlides };
