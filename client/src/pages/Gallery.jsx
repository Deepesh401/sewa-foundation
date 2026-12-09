import { useEffect, useState, useCallback } from "react";
import PageHeroBanner from "../components/PageHeroBanner";
import { getGalleryItems } from "../services/api";
import "./Gallery.css";

const CATEGORIES = [
    "All",
    "Campaign",
    "Event",
    "Food Distribution",
    "Education",
    "Healthcare",
    "Other",
];

/**
 * Extracts a YouTube video ID from common youtube.com and youtu.be URLs.
 */
function getYouTubeId(url) {
    if (!url) return null;
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/))([a-zA-Z0-9_-]{11})/);
    return match ? match[1] : null;
}

export default function Gallery() {
    const [items, setItems] = useState(() => {
        try {
            const cached = JSON.parse(localStorage.getItem("sewaam_gallery") || "[]");
            return Array.isArray(cached) ? cached : [];
        } catch (_) {
            return [];
        }
    });
    const [loading, setLoading] = useState(true);
    const [activeCategory, setActiveCategory] = useState("All");
    const [mediaFilter, setMediaFilter] = useState("All");
    const [selectedIndex, setSelectedIndex] = useState(null);

    const loadGallery = useCallback(() => {
        getGalleryItems()
            .then((res) => {
                const list = Array.isArray(res?.items) ? res.items : Array.isArray(res) ? res : [];
                setItems(list);
                try {
                    localStorage.setItem("sewaam_gallery", JSON.stringify(list));
                } catch (_) {}
            })
            .catch(() => {})
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => {
        loadGallery();
        const onVis = () => {
            if (document.visibilityState === "visible") loadGallery();
        };
        document.addEventListener("visibilitychange", onVis);
        return () => document.removeEventListener("visibilitychange", onVis);
    }, [loadGallery]);

    const filtered = items.filter((item) => {
        const catMatch = activeCategory === "All" || item.category === activeCategory;
        const typeMatch = mediaFilter === "All" || item.mediaType === mediaFilter;
        return catMatch && typeMatch;
    });

    const selectedItem = selectedIndex !== null ? filtered[selectedIndex] : null;
    const hasVideos = items.some((i) => i.mediaType === "Video");

    useEffect(() => {
        if (selectedIndex === null) return;
        document.body.style.overflow = "hidden";
        const onKeyDown = (e) => {
            if (e.key === "Escape") setSelectedIndex(null);
            if (e.key === "ArrowRight") setSelectedIndex((idx) => (idx + 1) % filtered.length);
            if (e.key === "ArrowLeft") setSelectedIndex((idx) => (idx - 1 + filtered.length) % filtered.length);
        };
        window.addEventListener("keydown", onKeyDown);
        return () => {
            window.removeEventListener("keydown", onKeyDown);
            document.body.style.overflow = "";
        };
    }, [selectedIndex, filtered.length]);

    return (
        <div className="gallery-page">
            {/* ── Full-Width Photo Collage Hero Banner ── */}
            <PageHeroBanner title="Our Gallery" />

            {/* ── Main Content Container ── */}
            <div className="gallery-container">
                {/* Centered Filter Pills */}
                <div className="gallery-filters-wrap">
                    <div className="gallery-cat-pills" role="tablist" aria-label="Filter gallery by category">
                        {CATEGORIES.map((cat) => (
                            <button
                                key={cat}
                                type="button"
                                className={`gallery-filter-btn${activeCategory === cat ? " active" : ""}`}
                                onClick={() => {
                                    setActiveCategory(cat);
                                    setSelectedIndex(null);
                                }}
                            >
                                {cat === "All" ? "All" : cat.toUpperCase()}
                            </button>
                        ))}
                    </div>

                    {hasVideos && (
                        <div className="gallery-type-pills" role="group" aria-label="Filter gallery by media type">
                            {["All", "Image", "Video"].map((type) => (
                                <button
                                    key={type}
                                    type="button"
                                    className={`gallery-type-btn${mediaFilter === type ? " active" : ""}`}
                                    onClick={() => {
                                        setMediaFilter(type);
                                        setSelectedIndex(null);
                                    }}
                                >
                                    {type === "All" ? "All Media" : type === "Image" ? "Photos" : "Videos"}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* 3-Column Photo / Video Grid */}
                {loading && items.length === 0 ? (
                    <div className="gallery-empty">Loading gallery…</div>
                ) : filtered.length === 0 ? (
                    <div className="gallery-empty">
                        No gallery photos or videos in this category yet.
                    </div>
                ) : (
                    <div className="gallery-grid">
                        {filtered.map((item, idx) => {
                            const isVideo = item.mediaType === "Video";
                            const ytId = isVideo ? getYouTubeId(item.mediaUrl) : null;
                            const thumbSrc =
                                item.thumbnailUrl ||
                                (ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : "") ||
                                (!isVideo ? item.mediaUrl : "");

                            return (
                                <button
                                    key={item._id || idx}
                                    type="button"
                                    className="gallery-card"
                                    aria-label={item.title}
                                    onClick={() => setSelectedIndex(idx)}
                                >
                                    {isVideo && !thumbSrc ? (
                                        <video
                                            src={item.mediaUrl}
                                            muted
                                            playsInline
                                            preload="metadata"
                                            className="gallery-card-img"
                                        />
                                    ) : (
                                        <img
                                            src={thumbSrc}
                                            alt={item.title}
                                            className="gallery-card-img"
                                            loading="lazy"
                                        />
                                    )}

                                    {/* Vertical striped shutter curtain effect + orange overlay on hover */}
                                    <span className="gallery-card-shutter" aria-hidden="true">
                                        <span />
                                        <span />
                                        <span />
                                        <span />
                                        <span />
                                        <span />
                                    </span>

                                    <span className="gallery-card-hover-overlay" aria-hidden="true">
                                        <span className="gallery-plus-circle">
                                            {isVideo ? (
                                                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                                                    <polygon points="6 4 20 12 6 20 6 4" />
                                                </svg>
                                            ) : (
                                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                                    <line x1="12" y1="5" x2="12" y2="19" />
                                                    <line x1="5" y1="12" x2="19" y2="12" />
                                                </svg>
                                            )}
                                        </span>
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Lightbox Modal with Shutter Reveal */}
            {selectedItem && (
                <div
                    className="gallery-lightbox"
                    role="dialog"
                    aria-modal="true"
                    aria-label={selectedItem.title}
                    onClick={() => setSelectedIndex(null)}
                >
                    <div className="gallery-lightbox-box" onClick={(e) => e.stopPropagation()}>
                        <button
                            type="button"
                            className="gallery-lb-close"
                            onClick={() => setSelectedIndex(null)}
                            aria-label="Close gallery preview"
                        >
                            ✕
                        </button>

                        {filtered.length > 1 && (
                            <>
                                <button
                                    type="button"
                                    className="gallery-lb-nav gallery-lb-prev"
                                    onClick={() => setSelectedIndex((idx) => (idx - 1 + filtered.length) % filtered.length)}
                                    aria-label="Previous item"
                                >
                                    ‹
                                </button>
                                <button
                                    type="button"
                                    className="gallery-lb-nav gallery-lb-next"
                                    onClick={() => setSelectedIndex((idx) => (idx + 1) % filtered.length)}
                                    aria-label="Next item"
                                >
                                    ›
                                </button>
                            </>
                        )}

                        <div className="gallery-lb-media">
                            {selectedItem.mediaType === "Video" ? (
                                getYouTubeId(selectedItem.mediaUrl) ? (
                                    <iframe
                                        src={`https://www.youtube.com/embed/${getYouTubeId(selectedItem.mediaUrl)}?autoplay=1`}
                                        title={selectedItem.title}
                                        className="gallery-lb-video"
                                        allow="autoplay; encrypted-media; picture-in-picture"
                                        allowFullScreen
                                    />
                                ) : (
                                    <video
                                        src={selectedItem.mediaUrl}
                                        controls
                                        autoPlay
                                        playsInline
                                        className="gallery-lb-video"
                                    />
                                )
                            ) : (
                                <img
                                    src={selectedItem.mediaUrl}
                                    alt={selectedItem.title}
                                    className="gallery-lb-img"
                                />
                            )}
                            <span className="gallery-lb-shutter" key={selectedItem._id || selectedIndex} aria-hidden="true">
                                <span />
                                <span />
                                <span />
                                <span />
                                <span />
                                <span />
                            </span>
                        </div>

                        {(selectedItem.title || selectedItem.description) && (
                            <div className="gallery-lb-meta">
                                <span className="gallery-lb-badge">{selectedItem.category || "Other"}</span>
                                <h2>{selectedItem.title}</h2>
                                {selectedItem.description && <p>{selectedItem.description}</p>}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
