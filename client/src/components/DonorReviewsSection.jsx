import { useCallback, useEffect, useRef, useState } from "react";
import { getReviews } from "../services/api";
import "./DonorReviewsSection.css";

const DEFAULT_DONOR_REVIEWS = [
    {
        _id: "rev-1",
        name: "Anit Sharma",
        location: "Monthly Donor • Delhi",
        rating: 5,
        comment: "Donating on Sewaam Foundation is simple and reassuring. I could support a cause quickly, and the best part is how smoothly the 80G certificate process works from start to finish.",
    },
    {
        _id: "rev-2",
        name: "Rohan Das",
        location: "Verified Supporter • Mumbai",
        rating: 5,
        comment: "What I like most is that the platform stays focused on impact — supporting urgent needs and helping people when funds are the biggest barrier. It feels like donations here are treated with true honesty.",
    },
    {
        _id: "rev-3",
        name: "Amit Verma",
        location: "Annual Contributor • Bangalore",
        rating: 5,
        comment: "I've donated to many NGOs, but Sewaam stands out for its honesty and passion. Seeing the real stories of lives changed motivates me to continue contributing every month.",
    },
    {
        _id: "rev-4",
        name: "Neha Reddy",
        location: "Care Champion • Hyderabad",
        rating: 5,
        comment: "Sewaam's campaigns are touching and well-organized. I appreciate how they share updates about where funds go — it builds genuine trust and an emotional connection.",
    },
    {
        _id: "rev-5",
        name: "Pooja Malhotra",
        location: "Active Donor • Pune",
        rating: 5,
        comment: "Knowing that even ₹500 provides nutritious meals to children who need it most gives immense satisfaction. The donation experience was seamless with instant receipt download.",
    },
    {
        _id: "rev-6",
        name: "Deepesh Anjana",
        location: "Supporter • Indore",
        rating: 5,
        comment: "The transparency and dedication of the on-ground team is incredible. Receiving our 80G tax receipt immediately after payment made the process completely worry-free.",
    },
];

// Green-theme avatar palette matching Sewaam Foundation's brand
const AVATAR_COLORS = [
    "#15803d",
    "#16a34a",
    "#059669",
    "#2d7a1f",
    "#047857",
    "#22c55e",
];

function getDonorInitials(name) {
    if (!name || !name.trim()) return "S";
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getCardPositionClass(diff) {
    if (diff === 0) return "voices-card--center";
    if (diff === -1) return "voices-card--prev-1";
    if (diff === 1) return "voices-card--next-1";
    if (diff === -2) return "voices-card--prev-2";
    if (diff === 2) return "voices-card--next-2";
    return diff < 0 ? "voices-card--hidden-left" : "voices-card--hidden-right";
}

export default function DonorReviewsSection() {
    const [reviews, setReviews] = useState(() => {
        try {
            const local = JSON.parse(localStorage.getItem("sewaam_donor_reviews") || "[]");
            return [...local, ...DEFAULT_DONOR_REVIEWS];
        } catch (_) {
            return DEFAULT_DONOR_REVIEWS;
        }
    });
    const [activeIndex, setActiveIndex] = useState(0);
    const [paused, setPaused] = useState(false);
    const pausedRef = useRef(false);
    const timerRef = useRef(null);

    // Fetch from backend API and keep at least 5 reviews so the stacked deck looks full
    useEffect(() => {
        getReviews()
            .then((data) => {
                if (data && data.length > 0) {
                    try {
                        const local = JSON.parse(localStorage.getItem("sewaam_donor_reviews") || "[]");
                        const seen = new Set(local.map((l) => l._id || l.comment));
                        const merged = [...local];
                        for (const item of data) {
                            const key = item._id || item.comment;
                            if (!seen.has(key)) {
                                seen.add(key);
                                merged.push(item);
                            }
                        }
                        if (merged.length < 5) {
                            for (const def of DEFAULT_DONOR_REVIEWS) {
                                const key = def._id || def.comment;
                                if (!seen.has(key)) {
                                    seen.add(key);
                                    merged.push(def);
                                }
                                if (merged.length >= 6) break;
                            }
                        }
                        setReviews(merged);
                    } catch (_) {
                        setReviews(data.length >= 5 ? data : [...data, ...DEFAULT_DONOR_REVIEWS].slice(0, 6));
                    }
                }
            })
            .catch(() => {});
    }, []);

    const total = reviews.length;

    const goNext = useCallback(() => {
        if (total === 0) return;
        setActiveIndex((prev) => (prev + 1) % total);
    }, [total]);

    const goPrev = useCallback(() => {
        if (total === 0) return;
        setActiveIndex((prev) => (prev - 1 + total) % total);
    }, [total]);

    // Keep pausedRef in sync with paused state
    useEffect(() => { pausedRef.current = paused; }, [paused]);

    // Auto-play every 1.5s — uses ref so it never goes stale
    useEffect(() => {
        if (total < 2) return;
        timerRef.current = setInterval(() => {
            if (!pausedRef.current) {
                setActiveIndex((prev) => (prev + 1) % total);
            }
        }, 1000);
        return () => clearInterval(timerRef.current);
    }, [total]);

    if (total === 0) return null;

    return (
        <section
            className="voices-section"
            aria-label="Donor Voices"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
        >
            <div className="voices-container">
                {/* Header */}
                <div className="voices-header">
                    <div className="voices-eyebrow">
                        <span className="voices-eyebrow-line" />
                        <span>VOICES</span>
                        <span className="voices-eyebrow-line" />
                    </div>
                    <h2 className="voices-heading">
                        And this is the <span className="voices-heading-accent">difference</span> it makes.
                    </h2>
                    <p className="voices-subtitle">
                        Stories from people who&apos;ve already helped.
                    </p>
                </div>

                {/* 3D Stacked Carousel Stage */}
                <div className="voices-stage">
                    <button
                        type="button"
                        className="voices-nav-btn voices-nav-btn--prev"
                        onClick={goPrev}
                        aria-label="Previous testimonial"
                    >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="15 18 9 12 15 6" />
                        </svg>
                    </button>

                    <div className="voices-deck">
                        {reviews.map((rev, idx) => {
                            let diff = idx - activeIndex;
                            if (diff > total / 2) diff -= total;
                            if (diff < -total / 2) diff += total;

                            const posClass = getCardPositionClass(diff);
                            const initials = getDonorInitials(rev.name);
                            const avatarBg = AVATAR_COLORS[idx % AVATAR_COLORS.length];
                            const rating = Math.min(5, Math.max(1, Number(rev.rating) || 5));

                            return (
                                <article
                                    key={rev._id || idx}
                                    className={`voices-card ${posClass}`}
                                    onClick={() => {
                                        if (diff !== 0) setActiveIndex(idx);
                                    }}
                                    aria-hidden={diff !== 0}
                                >
                                    <div>
                                        <div className="voices-card-top">
                                            <span className="voices-quote-icon" aria-hidden="true">
                                                <svg width="28" height="22" viewBox="0 0 28 22" fill="currentColor">
                                                    <path d="M11.2 0C5.3 2.4 1.6 7.4 1.6 13.7c0 4.3 2.7 7.3 6.2 7.3 3.1 0 5.4-2.3 5.4-5.2 0-2.8-2.1-4.9-4.8-4.9-.6 0-1.3.1-1.8.3.6-3.1 2.7-6 6-7.6L11.2 0zm14.8 0c-5.9 2.4-9.6 7.4-9.6 13.7 0 4.3 2.7 7.3 6.2 7.3 3.1 0 5.4-2.3 5.4-5.2 0-2.8-2.1-4.9-4.8-4.9-.6 0-1.3.1-1.8.3.6-3.1 2.7-6 6-7.6L26 0z" />
                                                </svg>
                                            </span>
                                            <div className="voices-stars" aria-label={`${rating} out of 5 stars`}>
                                                {Array.from({ length: rating }).map((_, sIdx) => (
                                                    <svg key={sIdx} width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                                                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                                                    </svg>
                                                ))}
                                            </div>
                                        </div>

                                        <p className="voices-quote-body">{rev.comment}</p>
                                    </div>

                                    <div className="voices-card-footer">
                                        <div
                                            className="voices-avatar"
                                            style={{ backgroundColor: avatarBg }}
                                        >
                                            {initials}
                                        </div>
                                        <div className="voices-author-meta">
                                            <span className="voices-author-name">{rev.name}</span>
                                            {rev.location && (
                                                <span className="voices-author-tag">{rev.location}</span>
                                            )}
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>

                    <button
                        type="button"
                        className="voices-nav-btn voices-nav-btn--next"
                        onClick={goNext}
                        aria-label="Next testimonial"
                    >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="9 18 15 12 9 6" />
                        </svg>
                    </button>
                </div>

                {/* Progress indicator bars */}
                <div className="voices-indicators">
                    {reviews.map((_, idx) => (
                        <button
                            key={idx}
                            className={`voices-indicator${idx === activeIndex ? " active" : ""}`}
                            onClick={() => setActiveIndex(idx)}
                            aria-label={`Go to review ${idx + 1}`}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}
