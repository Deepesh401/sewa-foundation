import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { getBlogById } from "../services/api";
import { DEFAULT_BLOGS } from "./Blog";
import "./BlogDetails.css";

export default function BlogDetails() {
    const { id } = useParams();
    const [blog, setBlog] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check localStorage first
        try {
            const savedRaw = localStorage.getItem("sewaam_blogs");
            const all = savedRaw !== null ? JSON.parse(savedRaw) : DEFAULT_BLOGS;
            const found = all.find((b) => b._id === id || b.slug === id);
            if (found) {
                setBlog(found);
            }
        } catch (_) {}

        // Fetch from API
        getBlogById(id)
            .then((res) => {
                if (res?.blog) {
                    setBlog(res.blog);
                }
            })
            .catch(() => {})
            .finally(() => setLoading(false));
    }, [id]);

    const formatDate = (dateStr) => {
        if (!dateStr) return "Recent";
        try {
            const d = new Date(dateStr);
            return d.toLocaleDateString("en-GB", {
                day: "numeric",
                month: "long",
                year: "numeric",
            });
        } catch (_) {
            return dateStr;
        }
    };

    if (loading && !blog) {
        return (
            <div className="blog-details-loading">
                <div className="blog-details-spinner" />
                <p>Loading article...</p>
            </div>
        );
    }

    if (!blog) {
        return (
            <div className="blog-details-not-found">
                <h2>Article Not Found</h2>
                <p>The story you are looking for may have been moved or updated.</p>
                <Link to="/blog" className="blog-back-btn">
                    ← Back to All Blogs
                </Link>
            </div>
        );
    }

    return (
        <article className="blog-details-page">
            <div className="blog-details-container">
                {/* ── Breadcrumb / Back ── */}
                <div className="blog-details-topbar">
                    <Link to="/blog" className="blog-back-link">
                        ← Back to Blogs
                    </Link>
                    {blog.category && (
                        <span className="blog-details-cat-tag">{blog.category}</span>
                    )}
                </div>

                {/* ── Title & Meta ── */}
                <header className="blog-details-header">
                    <h1 className="blog-details-title">{blog.title}</h1>
                    <div className="blog-details-meta">
                        <span className="blog-meta-item">
                            <span className="blog-meta-icon">📅</span>
                            <time>{formatDate(blog.publishedDate)}</time>
                        </span>
                        <span className="blog-meta-divider">•</span>
                        <span className="blog-meta-item">
                            <span className="blog-meta-icon">👤</span>
                            <span>{blog.author || "Sewaam Foundation"}</span>
                        </span>
                    </div>
                </header>

                {/* ── Featured Image Banner ── */}
                <div className="blog-details-banner-wrap">
                    <img
                        src={blog.image || "/images/donate-hero.jpg"}
                        alt={blog.title}
                        className="blog-details-banner-img"
                    />
                </div>

                {/* ── Content Body ── */}
                <div className="blog-details-content">
                    {blog.content ? (
                        blog.content.split("\n\n").map((para, idx) => {
                            if (para.startsWith("### ")) {
                                return (
                                    <h3 key={idx} className="blog-content-subheading">
                                        {para.replace("### ", "")}
                                    </h3>
                                );
                            }
                            return <p key={idx}>{para}</p>;
                        })
                    ) : (
                        <p>{blog.excerpt}</p>
                    )}
                </div>

                {/* ── Bottom Callout Box — Support Cause ── */}
                <div className="blog-details-cta-card">
                    <div className="blog-cta-content">
                        <h3>Together, We Can Save More Lives</h3>
                        <p>
                            Your support provides emergency veterinary care, warm meals for the elderly,
                            and education for underprivileged children across India.
                        </p>
                    </div>
                    <div className="blog-cta-actions">
                        <Link to="/campaigns" className="blog-cta-donate-btn">
                            Donate Now →
                        </Link>
                        <Link to="/volunteer" className="blog-cta-volunteer-btn">
                            Become a Volunteer
                        </Link>
                    </div>
                </div>
            </div>
        </article>
    );
}

