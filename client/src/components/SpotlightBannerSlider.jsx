import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { getBannerTemplates } from "../services/api";
import "./SpotlightBannerSlider.css";

const DEFAULT_TEMPLATES = [
    {
        highlightTitle: "They Sleep Hungry.",
        title: "But How Can They Sleep Freezing?",
        subtitle: "Support 1000 Children",
        buttonLabel: "DONATE A BLANKET",
        buttonLink: "/campaigns",
        image: "/images/impact-children.png",
        bgColor: "#fdfaf6",
    },
    {
        highlightTitle: "Every Stray Deserves Care.",
        title: "Help Feed & Heal Innocent Lives",
        subtitle: "Support 500+ Community Animals",
        buttonLabel: "SUPPORT ANIMAL CARE",
        buttonLink: "/campaigns",
        image: "/images/hero-volunteer-dog.png",
        bgColor: "#fdfaf6",
    },
    {
        highlightTitle: "A Warm Meal Sparks Hope.",
        title: "Nourish Families & Elders Today",
        subtitle: "Serve Nutritious Meals Daily",
        buttonLabel: "DONATE MEALS NOW",
        buttonLink: "/campaigns",
        image: "/images/Sewaam Foundation Community Care Collage.png",
        bgColor: "#fdfaf6",
    },
];

function getPositionClass(diff) {
    if (diff === 0) return "sb-card--center";
    if (diff === -1) return "sb-card--prev";
    if (diff === 1) return "sb-card--next";
    return diff < 0 ? "sb-card--hidden-left" : "sb-card--hidden-right";
}

export default function SpotlightBannerSlider() {
    const [templates, setTemplates] = useState(() => {
        try {
            const local = JSON.parse(localStorage.getItem("sewaam_banner_templates") || "[]");
            return local.length > 0 ? local : DEFAULT_TEMPLATES;
        } catch (_) {
            return DEFAULT_TEMPLATES;
        }
    });
    const [activeIdx, setActiveIdx] = useState(0);
    const [paused, setPaused] = useState(false);
    const timerRef = useRef(null);

    const loadTemplates = useCallback(() => {
        getBannerTemplates()
            .then((d) => {
                if (d?.templates?.length > 0) {
                    setTemplates(d.templates);
                    try {
                        localStorage.setItem("sewaam_banner_templates", JSON.stringify(d.templates));
                    } catch (_) {}
                }
            })
            .catch(() => {
                try {
                    const local = JSON.parse(localStorage.getItem("sewaam_banner_templates") || "[]");
                    if (local.length > 0) setTemplates(local);
                } catch (_) {}
            });
    }, []);

    useEffect(() => {
        loadTemplates();
        const onUpdate = () => {
            try {
                const local = JSON.parse(localStorage.getItem("sewaam_banner_templates") || "[]");
                if (local.length > 0) {
                    setTemplates(local);
                    setActiveIdx(0);
                }
            } catch (_) {}
            loadTemplates();
        };
        window.addEventListener("sewaam_banners_updated", onUpdate);
        return () => window.removeEventListener("sewaam_banners_updated", onUpdate);
    }, [loadTemplates]);

    // If there are exactly 2 templates, duplicate once so left & right peek cards both render cleanly
    const displaySlides = useMemo(() => {
        if (templates.length === 2) return [...templates, ...templates];
        return templates;
    }, [templates]);

    const total = displaySlides.length;

    useEffect(() => {
        if (activeIdx >= total && total > 0) setActiveIdx(0);
    }, [total, activeIdx]);

    const goNext = useCallback(() => {
        if (total < 2) return;
        setActiveIdx((prev) => (prev + 1) % total);
    }, [total]);

    const goPrev = useCallback(() => {
        if (total < 2) return;
        setActiveIdx((prev) => (prev - 1 + total) % total);
    }, [total]);

    useEffect(() => {
        if (paused || total < 2) return;
        timerRef.current = setInterval(goNext, 5500);
        return () => clearInterval(timerRef.current);
    }, [paused, total, goNext]);

    if (total === 0) return null;

    return (
        <section
            className="sb-section"
            aria-label="Featured Cause Banners"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
        >
            <div className="sb-stage">
                {total > 1 && (
                    <button
                        type="button"
                        className="sb-nav-btn sb-nav-btn--prev"
                        onClick={goPrev}
                        aria-label="Previous campaign banner"
                    >
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="15 18 9 12 15 6" />
                        </svg>
                    </button>
                )}

                <div className="sb-track">
                    {displaySlides.map((item, idx) => {
                        let diff = idx - activeIdx;
                        if (diff > total / 2) diff -= total;
                        if (diff < -total / 2) diff += total;

                        const posClass = total === 1 ? "sb-card--center" : getPositionClass(diff);

                        return (
                            <article
                                key={`${item._id || item.title || "tpl"}-${idx}`}
                                className={`sb-card ${posClass}`}
                                style={{ background: item.bgColor || "#fdfaf6" }}
                                onClick={() => {
                                    if (diff !== 0) setActiveIdx(idx);
                                }}
                                aria-hidden={diff !== 0}
                            >
                                <div className="sb-content">
                                    <h3 className="sb-headline">
                                        {item.highlightTitle && (
                                            <span className="sb-headline-accent">
                                                {item.highlightTitle}{" "}
                                            </span>
                                        )}
                                        <span>{item.title}</span>
                                    </h3>

                                    {item.subtitle && (
                                        <p className="sb-subtitle">{item.subtitle}</p>
                                    )}

                                    <Link
                                        to={item.buttonLink || "/campaigns"}
                                        className="sb-cta-btn"
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        {item.buttonLabel || "DONATE NOW"}
                                    </Link>
                                </div>

                                <div className="sb-media">
                                    <img
                                        src={item.image || "/images/impact-children.png"}
                                        alt={`${item.highlightTitle || ""} ${item.title || "Campaign banner"}`.trim()}
                                    />
                                </div>
                            </article>
                        );
                    })}
                </div>

                {total > 1 && (
                    <button
                        type="button"
                        className="sb-nav-btn sb-nav-btn--next"
                        onClick={goNext}
                        aria-label="Next campaign banner"
                    >
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="9 18 15 12 9 6" />
                        </svg>
                    </button>
                )}
            </div>
        </section>
    );
}
