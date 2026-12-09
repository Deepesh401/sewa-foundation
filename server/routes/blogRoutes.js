const express = require("express");
const router = express.Router();
const {
    getBlogs,
    getBlogByIdOrSlug,
    createBlog,
    updateBlog,
    deleteBlog,
} = require("../controllers/blogController");

router.get("/", getBlogs);
router.get("/:id", getBlogByIdOrSlug);
router.post("/", createBlog);
router.put("/:id", updateBlog);
router.delete("/:id", deleteBlog);

module.exports = router;

