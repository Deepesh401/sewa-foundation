const express = require("express");
const router = express.Router();
const { getStorySlides, updateStorySlides } = require("../controllers/storySliderController");

router.get("/", getStorySlides);
router.put("/", updateStorySlides);

module.exports = router;
