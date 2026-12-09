import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getBlogs } from "../services/api";
import "./Blog.css";

// No hardcoded default blogs — admin controls all blog content
export const DEFAULT_BLOGS = [];

export default function Blog() {
    const [blogs, setBlogs] = useState(() => {
        try {
            const saved = localStorage.getItem("sewaam_blogs");
            if (saved !== null) {
                return JSON.parse(saved);
            }
        } catch (_) {}
        return [];
    });
    const [loading, setLoading] = useState(true);

    // Helper: load from localStorage, then try backend API
    const refreshBlogs = (setDone) => {
        // Always read localStorage first (most up-to-date offline source)
        try {
            const saved = localStorage.getItem("sewaam_blogs");
            if (saved !== null) {
                setBlogs(JSON.parse(saved));
            }
        } catch (_) {}

        // Then try backend API (source of truth when server is running)
        getBlogs()
            .then((res) => {
                if (res?.blogs && Array.isArray(res.blogs) && res.blogs.length > 0) {
                    setBlogs(res.blogs);
                    try {
                        localStorage.setItem("sewaam_blogs", JSON.stringify(res.blogs));
                    } catch (_) {}
                }
            })
            .catch(() => {})
            .finally(() => { if (setDone) setLoading(false); });
    };

    useEffect(() => {
        // Initial load
        refreshBlogs(true);

        // Re-sync when user switches back to this tab (after publishing in admin)
        const handleVisibility = () => {
            if (document.visibilityState === "visible") {
                refreshBlogs(false);
            }
        };
        document.addEventListener("visibilitychange", handleVisibility);

        // Also listen for cross-tab localStorage changes
        const handleStorage = (e) => {
            if (e.key === "sewaam_blogs") {
                try {
                    setBlogs(JSON.parse(e.newValue || "[]"));
                } catch (_) {}
            }
        };
        window.addEventListener("storage", handleStorage);

        return () => {
            document.removeEventListener("visibilitychange", handleVisibility);
            window.removeEventListener("storage", handleStorage);
        };
    }, []);

    const formatDate = (dateStr) => {
        if (!dateStr) return "Recent";
        try {
            const d = new Date(dateStr);
            return d.toLocaleDateString("en-GB", {
                day: "numeric",
                month: "short",
                year: "numeric",
            });
        } catch (_) {
            return dateStr;
        }
    };

    return (
        <div className="blog-page">
            <div className="blog-container">
                {/* ── Page Header ── */}
                <div className="blog-header">
                    <span className="blog-badge">OUR STORIES &amp; UPDATES</span>
                    <h1 className="blog-title">Sewaam Foundation Blog</h1>
                    <p className="blog-subtitle">
                        Read inspiring stories of impact, on-ground rescue drives, and community empowerment.
                    </p>
                </div>

                {/* ── Blog Cards List ── */}
                <div className="blog-list">
                    {blogs.length === 0 ? (
                        <div style={{ textAlign: "center", padding: "60px 20px", background: "#ffffff", borderRadius: "16px", border: "1px dashed #e0e0e0" }}>
                            <p style={{ fontSize: "16px", fontWeight: "600", color: "#666", margin: "0 0 8px 0" }}>
                                No blog posts published yet.
                            </p>
                            <p style={{ fontSize: "14px", color: "#888", margin: 0 }}>
                                Check back soon for new stories and updates from the field!
                            </p>
                        </div>
                    ) : (
                        blogs.map((post) => (
                            <article key={post._id || post.slug} className="blog-card">
                                {/* Left: Featured Image */}
                                <div className="blog-card-img-wrap">
                                    <Link to={`/blog/${post.slug || post._id}`}>
                                        <img
                                            src={post.image || "/images/donate-hero.jpg"}
                                            alt={post.title}
                                            className="blog-card-img"
                                        />
                                    </Link>
                                    {post.category && (
                                        <span className="blog-card-category-badge">{post.category}</span>
                                    )}
                                </div>

                                {/* Right: Content */}
                                <div className="blog-card-content">
                                    {/* Meta info: Date & Author */}
                                    <div className="blog-card-meta">
                                        <span className="blog-meta-item">
                                            <span className="blog-meta-icon">📅</span>
                                            <time>{formatDate(post.publishedDate)}</time>
                                        </span>
                                        <span className="blog-meta-item">
                                            <span className="blog-meta-icon">👤</span>
                                            <span>{post.author || "Sewaam Foundation"}</span>
                                        </span>
                                    </div>

                                    {/* Title */}
                                    <h2 className="blog-card-heading">
                                        <Link to={`/blog/${post.slug || post._id}`}>
                                            {post.title}
                                        </Link>
                                    </h2>

                                    {/* Excerpt */}
                                    <p className="blog-card-excerpt">
                                        {post.excerpt}
                                    </p>

                                    {/* CTA Button */}
                                    <div className="blog-card-action">
                                        <Link
                                            to={`/blog/${post.slug || post._id}`}
                                            className="blog-read-more-btn"
                                        >
                                            <span>Read More</span>
                                            <span className="blog-btn-arrow">→</span>
                                        </Link>
                                    </div>
                                </div>
                            </article>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}

