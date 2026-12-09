const express = require("express");
const router = express.Router();
const { getBannerTemplates, updateBannerTemplates } = require("../controllers/bannerTemplateController");

router.get("/", getBannerTemplates);
router.put("/", updateBannerTemplates);

module.exports = router;
