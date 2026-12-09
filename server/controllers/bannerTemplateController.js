const SiteSettings = require("../models/SiteSettings");

// GET /api/banner-templates — public, returns spotlight banner templates
const getBannerTemplates = async (req, res) => {
    try {
        let settings = await SiteSettings.findOne();
        if (!settings) settings = await SiteSettings.create({});
        const templates = (settings.bannerTemplates || [])
            .sort((a, b) => a.order - b.order);
        res.json({ success: true, templates });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// PUT /api/banner-templates — admin, replaces spotlight banner templates
const updateBannerTemplates = async (req, res) => {
    try {
        const { templates } = req.body;
        if (!Array.isArray(templates)) {
            return res.status(400).json({ success: false, message: "templates must be an array" });
        }
        if (templates.length > 10) {
            return res.status(400).json({ success: false, message: "Maximum 10 banner templates allowed" });
        }

        const normalised = templates.map((t, i) => ({
            highlightTitle: t.highlightTitle || "",
            title:          t.title          || "",
            subtitle:       t.subtitle       || "",
            buttonLabel:    t.buttonLabel    || "DONATE NOW",
            buttonLink:     t.buttonLink     || "/campaigns",
            image:          t.image          || "",
            bgColor:        t.bgColor        || "#fdfaf6",
            order:          i,
        }));

        let settings = await SiteSettings.findOne();
        if (!settings) settings = await SiteSettings.create({});
        settings.bannerTemplates = normalised;
        await settings.save();

        res.json({ success: true, templates: settings.bannerTemplates });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

module.exports = { getBannerTemplates, updateBannerTemplates };
