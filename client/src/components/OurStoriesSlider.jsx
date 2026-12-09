import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { getStorySlides } from "../services/api";
import "./OurStoriesSlider.css";

const DEFAULT_STORY_SLIDES = [
    {
        title: "Gau Seva",
        message: "Caring, feeding, and protecting sacred cows with fresh green fodder, clean shelter, and timely medical attention.",
        iconType: "cow",
        image: "/images/Sewaam Foundation Community Care Collage.png",
    },
    {
        title: "Feeding Stray Animals",
        message: "Serving daily warm meals and gentle medical care to street dogs so no innocent life sleeps hungry or neglected.",
        iconType: "paw",
        image: "/images/hero-volunteer-dog.png",
    },
    {
        title: "Support for the Needy",
        message: "Sharing nutritious food plates, dignity, and warmth with elderly citizens and families facing hard times.",
        iconType: "community",
        image: "/images/Joyful Community Meal Distribution.png",
    },
    {
        title: "Hope for Children",
        message: "Nourishing young minds with healthy meals, educational support, and brighter smiles every single day.",
        iconType: "heart",
        image: "/images/impact-children.png",
    },
];

function getYouTubeEmbedUrl(url) {
    if (!url) return null;
    const match = url.match(
        /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,})/
    );
    if (!match) return null;
    return `https://www.youtube.com/embed/${match[1]}?autoplay=1&mute=1&rel=0`;
}

function isVideoMedia(slide) {
    if (!slide) return false;
    if (slide.mediaType === "video") return true;
    const url = slide.image || "";
    return (
        url.startsWith("data:video/") ||
        /\/video\/upload\//i.test(url) ||
        /\.(mp4|webm|mov|ogg)(\?|$)/i.test(url) ||
        Boolean(getYouTubeEmbedUrl(url))
    );
}

function StoryCategoryIcon({ type }) {
    switch (type) {
        case "paw":
            return (
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="4" r="2" />
                    <circle cx="18" cy="8" r="2" />
                    <circle cx="4" cy="8" r="2" />
                    <circle cx="20" cy="15" r="2" />
                    <path d="M9 10a5 5 0 0 1 6 5v2a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-2a5 5 0 0 1 2-5z" />
                </svg>
            );
        case "community":
            return (
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
            );
        case "meal":
            return (
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M18 2v8a3 3 0 0 1-3 3h-2" />
                    <path d="M15 2v8" />
                    <path d="M12 2v8" />
                    <path d="M6 2v10a3 3 0 0 0 3 3h1" />
                    <path d="M10 22V12" />
                </svg>
            );
        case "cow":
            return (
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 6c-1.5-2-2-4-1-5 2 1 3 2.5 4 4h10c1-1.5 2-3 4-4 1 1 .5 3-1 5" />
                    <path d="M5 7c0 6 2 11 7 11s7-5 7-11" />
                    <circle cx="9.5" cy="11" r="0.8" fill="currentColor" />
                    <circle cx="14.5" cy="11" r="0.8" fill="currentColor" />
                    <path d="M9 15.5c1 .8 2 1.2 3 1.2s2-.4 3-1.2" />
                </svg>
            );
        default:
            return (
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
            );
    }
}

export default function OurStoriesSlider() {
    const [slides, setSlides] = useState(() => {
        try {
            const local = JSON.parse(localStorage.getItem("sewaam_story_slides") || "[]");
            return local.length > 0 ? local : DEFAULT_STORY_SLIDES;
        } catch (_) {
            return DEFAULT_STORY_SLIDES;
        }
    });
    const [activeIdx, setActiveIdx] = useState(0);
    const timerRef = useRef(null);

    const loadSlides = useCallback(() => {
        getStorySlides()
            .then((d) => {
                if (d?.slides?.length > 0) {
                    setSlides(d.slides);
                    try {
                        localStorage.setItem("sewaam_story_slides", JSON.stringify(d.slides));
                    } catch (_) {}
                }
            })
            .catch(() => {
                try {
                    const local = JSON.parse(localStorage.getItem("sewaam_story_slides") || "[]");
                    if (local.length > 0) setSlides(local);
                } catch (_) {}
            });
    }, []);

    useEffect(() => {
        loadSlides();
        const onUpdate = () => {
            try {
                const local = JSON.parse(localStorage.getItem("sewaam_story_slides") || "[]");
                if (local.length > 0) {
                    setSlides(local);
                    setActiveIdx(0);
                }
            } catch (_) {}
            loadSlides();
        };
        window.addEventListener("sewaam_stories_updated", onUpdate);
        return () => window.removeEventListener("sewaam_stories_updated", onUpdate);
    }, [loadSlides]);

    const total = slides.length;

    useEffect(() => {
        if (activeIdx >= total && total > 0) setActiveIdx(0);
    }, [total, activeIdx]);

    const goNext = useCallback(() => {
        if (total < 2) return;
        setActiveIdx((prev) => (prev + 1) % total);
    }, [total]);

    const currentSlide = slides[activeIdx] || slides[0];
    const currentIsVideo = isVideoMedia(currentSlide);
    const youtubeEmbed = getYouTubeEmbedUrl(currentSlide?.image);

    useEffect(() => {
        if (total < 2) return;
        const delay = currentIsVideo ? 8000 : 2500;
        timerRef.current = setInterval(goNext, delay);
        return () => clearInterval(timerRef.current);
    }, [total, goNext, activeIdx, currentIsVideo]);

    if (total === 0) return null;

    return (
        <section
            className="os-section"
            aria-label="Our Stories"
        >
            <div className="os-container">
                {/* Left Column: Title + Synced Dynamic Message Near the Image */}
                <div className="os-left">
                    <div className="os-eyebrow">
                        <span className="os-eyebrow-line" aria-hidden="true" />
                        <span>OUR STORIES</span>
                        <span className="os-eyebrow-line" aria-hidden="true" />
                    </div>

                    <div className="os-title-wrap">
                        <h2 className="os-heading">
                            Small Acts...
                            <br />
                            <span className="os-heading-amber-row">
                                <span className="os-heading-amber">Big Impact</span>
                                <svg
                                    className="os-heart-doodle"
                                    width="34"
                                    height="32"
                                    viewBox="0 0 36 34"
                                    fill="none"
                                    aria-hidden="true"
                                >
                                    <path
                                        d="M17.5 30.5C17.5 30.5 4 21.8 4 11.8C4 7.4 7.5 4 11.8 4C14.7 4 17 5.6 18 7.8C19 5.6 21.3 4 24.2 4C28.5 4 32 7.4 32 11.8C32 21.8 18.5 30.5 18.5 30.5"
                                        stroke="currentColor"
                                        strokeWidth="3"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                </svg>
                            </span>
                        </h2>
                        <svg
                            className="os-underline-arc"
                            viewBox="0 0 210 12"
                            fill="none"
                            aria-hidden="true"
                        >
                            <path
                                d="M4 9C65 2 145 2 206 8"
                                stroke="currentColor"
                                strokeWidth="3.5"
                                strokeLinecap="round"
                            />
                        </svg>
                    </div>

                    {/* Dynamic message that updates in sync whenever the active image changes */}
                    <div className="os-story-msg-box" key={`msg-${activeIdx}`}>
                        <div className="os-story-msg-top">
                            <div className="os-story-badge">
                                <span className="os-story-badge-icon" aria-hidden="true">
                                    <StoryCategoryIcon type={currentSlide.iconType} />
                                </span>
                                <span>{currentSlide.title}</span>
                            </div>
                        </div>
                        <p className="os-story-message">
                            {currentSlide.message}
                        </p>
                    </div>

                    <div className="os-actions">
                        <Link to="/blog" className="os-btn-primary">
                            <span>Explore More Stories</span>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <line x1="5" y1="12" x2="19" y2="12" />
                                <polyline points="12 5 19 12 12 19" />
                            </svg>
                        </Link>
                        <a
                            href="https://www.instagram.com/sewaamfoundation/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="os-btn-secondary"
                        >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                <polygon points="6 4 20 12 6 20 6 4" />
                            </svg>
                            <span>Watch Stories</span>
                        </a>
                    </div>
                </div>

                {/* Right Column: Single Auto-Rotating Image Slider */}
                <div className="os-right">
                    <div className="os-single-stage">
                        <div className="os-single-frame">
                            {currentIsVideo ? (
                                youtubeEmbed ? (
                                    <iframe
                                        key={`yt-${activeIdx}`}
                                        src={youtubeEmbed}
                                        title={currentSlide.title || "Sewaam story video"}
                                        className="os-single-video"
                                        allow="autoplay; encrypted-media; picture-in-picture"
                                        allowFullScreen
                                    />
                                ) : (
                                    <video
                                        key={`vid-${activeIdx}`}
                                        src={currentSlide.image}
                                        className="os-single-img"
                                        autoPlay
                                        muted
                                        playsInline
                                        controls
                                        onEnded={total > 1 ? goNext : undefined}
                                    />
                                )
                            ) : (
                                <img
                                    key={`img-${activeIdx}`}
                                    src={currentSlide.image || "/images/hero-volunteer-dog.png"}
                                    alt={currentSlide.title || "Sewaam story"}
                                    className="os-single-img"
                                />
                            )}

                            {/* Donate FAB on story image */}
                            <Link to="/campaigns" className="os-donate-fab" aria-label="Donate Now">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.27 2 8.5 2 5.41 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.08C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.41 22 8.5c0 3.77-3.4 6.86-8.55 11.53L12 21.35z"/>
                                </svg>
                            </Link>
                        </div>
                    </div>

                    {total > 1 && (
                        <div className="os-dots" aria-label="Story slide pagination">
                            {slides.map((_, dotIdx) => (
                                <button
                                    key={dotIdx}
                                    type="button"
                                    className={`os-dot${activeIdx === dotIdx ? " active" : ""}`}
                                    onClick={() => setActiveIdx(dotIdx)}
                                    aria-label={`View story ${dotIdx + 1}`}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}
