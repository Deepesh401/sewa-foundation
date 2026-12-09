const Blog = require("../models/Blog");

function generateSlug(text) {
    return text
        .toLowerCase()
        .replace(/[^\w\s-]/g, "")
        .replace(/[\s_-]+/g, "-")
        .replace(/^-+|-+$/g, "");
}

// GET /api/blogs — Public list
exports.getBlogs = async (req, res) => {
    try {
        const blogs = await Blog.find({ isPublished: true }).sort({ publishedDate: -1, createdAt: -1 });
        res.json({ success: true, blogs });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// GET /api/blogs/:idOrSlug — Single blog
exports.getBlogByIdOrSlug = async (req, res) => {
    try {
        const { id } = req.params;
        let blog = null;
        if (id.match(/^[0-9a-fA-F]{24}$/)) {
            blog = await Blog.findById(id);
        }
        if (!blog) {
            blog = await Blog.findOne({ slug: id });
        }
        if (!blog) {
            return res.status(404).json({ success: false, message: "Blog not found" });
        }
        res.json({ success: true, blog });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// POST /api/blogs — Admin create
exports.createBlog = async (req, res) => {
    try {
        const { title, excerpt, content, image, author, category, publishedDate, isPublished } = req.body;
        if (!title || !content) {
            return res.status(400).json({ success: false, message: "Title and content are required." });
        }

        let baseSlug = generateSlug(title);
        if (!baseSlug) baseSlug = `blog-${Date.now()}`;
        let slug = baseSlug;
        let count = 1;
        while (await Blog.findOne({ slug })) {
            slug = `${baseSlug}-${Date.now().toString().slice(-4)}-${count++}`;
        }

        const blog = await Blog.create({
            title,
            slug,
            excerpt: excerpt || (content.length > 180 ? content.slice(0, 180) + "..." : content),
            content,
            image: image || "/images/donate-hero.jpg",
            author: author || "Sewaam Foundation",
            category: category || "Community Care",
            publishedDate: publishedDate ? new Date(publishedDate) : new Date(),
            isPublished: isPublished !== false,
        });

        res.status(201).json({ success: true, blog });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// PUT /api/blogs/:id — Admin update
exports.updateBlog = async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;
        if (updates.title) {
            updates.slug = generateSlug(updates.title);
        }

        const blog = await Blog.findByIdAndUpdate(id, updates, { new: true, runValidators: true });
        if (!blog) {
            return res.status(404).json({ success: false, message: "Blog not found" });
        }
        res.json({ success: true, blog });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// DELETE /api/blogs/:id — Admin delete
exports.deleteBlog = async (req, res) => {
    try {
        const { id } = req.params;
        const blog = await Blog.findByIdAndDelete(id);
        if (!blog) {
            return res.status(404).json({ success: false, message: "Blog not found" });
        }
        res.json({ success: true, message: "Blog deleted successfully" });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

