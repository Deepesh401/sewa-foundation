import { useEffect, useRef, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import CampaignCard from "../components/CampaignCard";
import { getCampaigns, getDonationItems, createOrder, verifyPayment, getHeroSlides, recordLocalDonation, getReviews, submitReview } from "../services/api";
import OurStoriesSlider from "../components/OurStoriesSlider";
import "./Home.css";

const DEFAULT_HERO_SLIDES = [
    {
        image: "/images/hero-banner.jpg",
        title: "Together, We Can Make a Difference",
        subtitle: "Every small act of kindness can change a life. Join Sewaam Foundation in creating hope.",
        buttonLabel: "Donate Now",
        buttonLink: "/donate"
    }
];

// ── Hero Slider Component ────────────────────────────────────────────
function HeroSlider() {
    const [slides, setSlides] = useState(DEFAULT_HERO_SLIDES);
    const [current, setCurrent] = useState(0);
    const [loaded, setLoaded] = useState(false);
    const timerRef = useRef(null);

    useEffect(() => {
        getHeroSlides()
            .then((d) => {
                if (d?.slides?.length > 0) {
                    const withFallbackImages = d.slides.map(s => ({
                        ...s,
                        image: s.image && s.image.trim() !== "" ? s.image : "/images/hero-banner.jpg"
                    }));
                    setSlides(withFallbackImages);
                }
            })
            .catch(() => { })
            .finally(() => setLoaded(true));
    }, []);

    const next = useCallback(() => {
        setCurrent((c) => (c + 1) % slides.length);
    }, [slides.length]);

    const prev = useCallback(() => {
        setCurrent((c) => (c - 1 + slides.length) % slides.length);
    }, [slides.length]);

    // Auto-advance every 4 s
    useEffect(() => {
        if (slides.length < 2) return;
        timerRef.current = setInterval(next, 2000);
        return () => clearInterval(timerRef.current);
    }, [slides.length, next]);

    const pause = () => clearInterval(timerRef.current);
    const resume = () => {
        if (slides.length >= 2) timerRef.current = setInterval(next, 2000);
    };

    // Nothing to show yet or no slides configured
    if (!loaded || slides.length === 0) return null;

    const slide = slides[current];

    return (
        <section
            className="hero-slider-wrap"
            onMouseEnter={pause}
            onMouseLeave={resume}
        >
            <div className="hero-slider-card">
                {/* Background image */}
                <div
                    className="hero-slider-bg"
                    style={{ 
                        backgroundImage: `url(${slide?.image || "/images/hero-banner.jpg"})`
                    }}
                />
                {/* Dark gradient overlay */}
                <div className="hero-slider-overlay" />

                {/* Content */}
                <div className="hero-slider-content">
                    <h1 className="hero-slider-title">{slide.title}</h1>
                    {slide.subtitle && (
                        <p className="hero-slider-subtitle">{slide.subtitle}</p>
                    )}
                    <div className="hero-slider-actions">
                        <Link
                            to={slide.buttonLink || "/donate"}
                            className="hero-slider-btn hero-slider-btn--primary"
                        >
                            {slide.buttonLabel || "Donate Now"} ♥
                        </Link>
                        <Link to="/monthly-giving" className="hero-slider-btn hero-slider-btn--outline">
                            Give Monthly →
                        </Link>
                    </div>

                    {/* Social proof row */}
                    <div className="hero-social-proof">
                        <div className="hero-avatars">
                            <img src="/images/hero-volunteer-dog.png" alt="donor" className="hero-avatar" />
                            <img src="/images/campaign-child-education.jpg" alt="donor" className="hero-avatar" />
                            <img src="/images/campaign-elderly.jpg" alt="donor" className="hero-avatar" />
                            <img src="/images/hero-banner.jpg" alt="donor" className="hero-avatar" />
                        </div>
                        <div className="hero-proof-text">
                            <div className="hero-proof-stars">
                                {[1,2,3,4,5].map(i => (
                                    <svg key={i} width="14" height="14" viewBox="0 0 24 24" fill={i <= 4 ? "#f5a623" : "#f5a623"} stroke="none">
                                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                                    </svg>
                                ))}
                                <span className="hero-proof-rating">4.9/5</span>
                            </div>
                            <p className="hero-proof-label">Trusted by 12,400+ donors across India</p>
                        </div>
                    </div>
                </div>

                {/* Slide counter */}
                <div className="hero-slider-counter">
                    <span className="hero-counter-current">
                        {String(current + 1).padStart(2, "0")}
                    </span>
                    <span className="hero-counter-sep">/</span>
                    <span className="hero-counter-total">
                        {String(slides.length).padStart(2, "0")}
                    </span>
                </div>


            </div>

            {/* Dot navigation */}
            {slides.length > 1 && (
                <div className="hero-slider-dots">
                    {slides.map((_, i) => (
                        <button
                            key={i}
                            className={`hero-dot${i === current ? " active" : ""}`}
                            onClick={() => setCurrent(i)}
                            aria-label={`Go to slide ${i + 1}`}
                        />
                    ))}
                </div>
            )}
        </section>
    );
}

// Sample campaigns — only used as fallback if no campaigns exist in DB or localStorage
const sampleCampaigns = [];

// Fallback essential needs — used only when API is unavailable
const fallbackNeeds = [
    { id: "atta-10kg", title: "10 Kg Aata", subtitle: "Provide food for a family.", price: 501, image: "/images/atta-10kg.png" },
    { id: "atta-50kg", title: "50 Kg Aata", subtitle: "Support a community kitchen.", price: 2500, image: "/images/atta-50kg.png" },
    { id: "first-aid-kit", title: "First Aid Kit", subtitle: "Essential care for emergency support.", price: 501, image: "/images/first-aid-kit.png" },
    { id: "medical-care-kit", title: "Medical Care Kit", subtitle: "Support basic healthcare needs.", price: 1000, image: "/images/medical-care-kit.png" },
];


// ── Animated Dynamic Counter Component ────────────────────────────────
function DynamicStatNumber({ target = 100, suffix = "+", isK = false, duration = 1800 }) {
    const [count, setCount] = useState(0);
    const elemRef = useRef(null);
    const animatedRef = useRef(false);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting && !animatedRef.current) {
                    animatedRef.current = true;
                    const startTime = performance.now();

                    const step = (now) => {
                        const elapsed = now - startTime;
                        const progress = Math.min(elapsed / duration, 1);
                        // Ease-out cubic
                        const easeOut = 1 - Math.pow(1 - progress, 3);
                        const currentVal = Math.floor(easeOut * target);
                        setCount(currentVal);

                        if (progress < 1) {
                            requestAnimationFrame(step);
                        } else {
                            setCount(target);
                        }
                    };
                    requestAnimationFrame(step);
                }
            },
            { threshold: 0.15 }
        );

        if (elemRef.current) observer.observe(elemRef.current);
        return () => observer.disconnect();
    }, [target, duration]);

    return (
        <span ref={elemRef} className="floating-stat-number dynamic-stat-number">
            {count.toLocaleString("en-IN")}{isK ? "K" : ""}{suffix}
        </span>
    );
}

// ── Voices of Trust Component ────────────────────────────────────────
const FALLBACK_REVIEWS = [
    { _id: "1", name: "Priya Nair", role: "Donor & Supporter", rating: 5, comment: "I am amazed by Sewaam Foundation's dedicated relief efforts and genuine transparency in transforming underprivileged lives." },
    { _id: "2", name: "Rajesh Sharma", role: "Regular Donor", rating: 5, comment: "Supporting Sewaam Foundation has been deeply fulfilling. Their transparent programs truly empower communities." },
    { _id: "3", name: "Ananya Deshmukh", role: "Community Partner", rating: 5, comment: "Sewaam's grassroots initiatives for child welfare and women empowerment are creating real impact across rural India." },
    { _id: "4", name: "Ramesh Gupta", role: "Monthly Contributor", rating: 5, comment: "Every rupee donated to Sewaam Foundation reaches the needy directly with regular updates and complete accountability." },
    { _id: "5", name: "Meera Joshi", role: "Annual Donor", rating: 5, comment: "The team at Sewaam Foundation works tirelessly. Their dedication to the cause is truly inspiring and trust-worthy." },
    { _id: "6", name: "Amit Verma", role: "Care Champion", rating: 5, comment: "Donating on Sewaam Foundation is simple and reassuring. The 80G certificate process works seamlessly from start to finish." },
];

function StarRating({ count = 5 }) {
    return (
        <div className="vot-stars">
            {Array.from({ length: 5 }).map((_, i) => (
                <svg key={i} width="16" height="16" viewBox="0 0 24 24"
                    fill={i < count ? "#f5a623" : "#e5e7eb"}
                    stroke={i < count ? "#f5a623" : "#e5e7eb"}
                    strokeWidth="1.5">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
            ))}
        </div>
    );
}

function getInitials(name = "") {
    return name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
}

const AVATAR_COLORS = ["#15803d", "#e8630a", "#1e3a5f", "#7c3aed", "#db2777", "#0891b2"];

function VoicesOfTrust() {
    const [reviews, setReviews] = useState(FALLBACK_REVIEWS);
    const [activeIdx, setActiveIdx] = useState(0);
    const trackRef = useRef(null);
    const timerRef = useRef(null);
    const VISIBLE = 3; // cards visible at once

    useEffect(() => {
        getReviews()
            .then(data => {
                const list = data?.reviews || data?.data || [];
                if (list.length >= 3) setReviews(list);
            })
            .catch(() => {});
    }, []);

    const total = reviews.length;
    const maxIdx = Math.max(0, total - VISIBLE);

    const next = useCallback(() => setActiveIdx(i => (i >= maxIdx ? 0 : i + 1)), [maxIdx]);
    const prev = useCallback(() => setActiveIdx(i => (i <= 0 ? maxIdx : i - 1)), [maxIdx]);

    useEffect(() => {
        clearInterval(timerRef.current);
        timerRef.current = setInterval(next, 4000);
        return () => clearInterval(timerRef.current);
    }, [next]);

    const pause = () => clearInterval(timerRef.current);
    const resume = () => { timerRef.current = setInterval(next, 4000); };

    return (
        <section className="vot-section">
            <div className="vot-header">
                <div className="campaigns-eyebrow" style={{ justifyContent: "center" }}>
                    <span className="campaigns-eyebrow-line" />
                    <span>VOICES OF TRUST</span>
                    <span className="campaigns-eyebrow-line" />
                </div>
                <h2 className="vot-title">
                    What Our <span className="campaigns-title-accent">Donors</span> Say
                </h2>
                <p className="vot-sub">Real words from people who've made a difference.</p>
            </div>

            <div className="vot-slider-wrap"
                onMouseEnter={pause}
                onMouseLeave={resume}>

                {/* Prev arrow */}
                <button className="vot-arrow vot-arrow--left" onClick={() => { prev(); pause(); resume(); }} aria-label="Previous">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>
                    </svg>
                </button>

                {/* Cards track */}
                <div className="vot-track-outer">
                    <div
                        className="vot-track"
                        ref={trackRef}
                        style={{ transform: `translateX(calc(-${activeIdx} * (100% / ${VISIBLE} + 8px)))` }}
                    >
                        {reviews.map((r, i) => (
                            <div key={r._id || i} className={`vot-card${activeIdx === i ? " vot-card--active" : ""}`}>
                                <StarRating count={r.rating || 5} />
                                <p className="vot-quote">"{r.comment || r.text || r.message}"</p>
                                <div className="vot-author">
                                    <div className="vot-avatar" style={{ background: AVATAR_COLORS[i % AVATAR_COLORS.length] }}>
                                        {r.avatar
                                            ? <img src={r.avatar} alt={r.name} />
                                            : <span>{getInitials(r.name || "Donor")}</span>
                                        }
                                    </div>
                                    <div className="vot-author-info">
                                        <div className="vot-author-name">
                                            {r.name || "Anonymous"}
                                            <svg width="14" height="14" viewBox="0 0 24 24" fill="#15803d" style={{ marginLeft: 4, verticalAlign: "middle" }}>
                                                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                                                <polyline points="22 4 12 14.01 9 11.01" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
                                            </svg>
                                        </div>
                                        <div className="vot-author-role">{r.role || r.location || "Donor"}</div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Next arrow */}
                <button className="vot-arrow vot-arrow--right" onClick={() => { next(); pause(); resume(); }} aria-label="Next">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
                    </svg>
                </button>
            </div>

            {/* Dot indicators */}
            <div className="vot-dots">
                {Array.from({ length: maxIdx + 1 }).map((_, i) => (
                    <button
                        key={i}
                        className={`vot-dot${i === activeIdx ? " vot-dot--active" : ""}`}
                        onClick={() => setActiveIdx(i)}
                        aria-label={`Page ${i + 1}`}
                    />
                ))}
            </div>
        </section>
    );
}

// ── Campaign Showcase Component ─────────────────────────────────────
function CampaignShowcase({ campaigns = [] }) {
    const [activeIdx, setActiveIdx] = useState(0);
    const timerRef = useRef(null);

    const list = campaigns.length > 0 ? campaigns : [];
    const campaign = list[activeIdx] || null;

    const startTimer = useCallback(() => {
        clearInterval(timerRef.current);
        if (list.length > 1) {
            timerRef.current = setInterval(() => {
                setActiveIdx((i) => (i + 1) % list.length);
            }, 4000);
        }
    }, [list.length]);

    useEffect(() => {
        setActiveIdx(0);
    }, [campaigns.length]);

    useEffect(() => {
        startTimer();
        return () => clearInterval(timerRef.current);
    }, [startTimer]);

    if (!campaign) return null;

    const raised = campaign.raisedAmount || 0;
    const goal = campaign.targetAmount || 1;
    const pct = Math.min(100, Math.round((raised / goal) * 100));
    const campaignId = campaign._id || campaign.id || campaign.slug;
    const campaignLink = `/campaigns/${campaign.slug || campaignId}`;

    const fmtINR = (n) => "₹" + Number(n).toLocaleString("en-IN");

    return (
        <section className="cs-section">
            <div className="cs-container">
                {/* ── LEFT PANEL ── */}
                <div className="cs-left">
                    {/* Eyebrow */}
                    <div className="campaigns-eyebrow">
                        <span className="campaigns-eyebrow-line" aria-hidden="true" />
                        <span>{campaign.category || "ACTIVE CAMPAIGN"}</span>
                        <span className="campaigns-eyebrow-line" aria-hidden="true" />
                    </div>

                    {/* Title — animates per campaign */}
                    <h2 className="cs-title" key={campaign._id || campaign.title}>
                        {(() => {
                            const words = (campaign.title || "").split(" ");
                            if (words.length <= 1) return <span className="cs-title-accent">{campaign.title}</span>;
                            const mid = Math.ceil(words.length / 2);
                            return (
                                <>
                                    {words.slice(0, mid).join(" ")}{" "}
                                    <span className="cs-title-accent">{words.slice(mid).join(" ")}</span>.
                                </>
                            );
                        })()}
                    </h2>

                    <p className="cs-desc">
                        <em>
                        {campaign.description
                            ? campaign.description.replace(/<[^>]*>/g, "").slice(0, 160) + (campaign.description.length > 160 ? "…" : "")
                            : "Support this cause and make a real difference in the lives of those who need it most."}
                        </em>
                    </p>

                    {/* CTA buttons */}
                    <div className="cs-actions">
                        <Link to={campaignLink} className="cs-btn-primary">
                            Donate Now →
                        </Link>
                        <Link to="/campaigns" className="cs-btn-outline">
                            View Campaign ◎
                        </Link>
                    </div>

                    {/* Info pills */}
                    <div className="cs-pills">
                        <span className="cs-pill cs-pill--icon">
                            <span className="cs-pill-icon-circle">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <circle cx="12" cy="8" r="6"/><path d="M9 12v8l3-2 3 2v-8"/>
                                </svg>
                            </span>
                            Annual 80G Certificate
                        </span>
                        <span className="cs-pill cs-pill--icon">
                            <span className="cs-pill-icon-circle">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M18 2v8a3 3 0 0 1-3 3h-2"/><path d="M15 2v8"/><path d="M12 2v8"/><path d="M6 2v10a3 3 0 0 0 3 3h1"/><path d="M10 22V12"/>
                                </svg>
                            </span>
                            3,600+ Daily Meals
                        </span>
                        <span className="cs-pill cs-pill--icon">
                            <span className="cs-pill-icon-circle">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
                                </svg>
                            </span>
                            100% Ground Impact
                        </span>
                    </div>

                    {/* Stats row */}
                    <div className="cs-stats-row">
                        <div className="cs-stat-item">
                            <span className="cs-stat-num">26K+</span>
                            <span className="cs-stat-label">ACTIVE SUPPORTERS</span>
                        </div>
                        <div className="cs-stat-divider" />
                        <div className="cs-stat-item">
                            <span className="cs-stat-num">3,600+</span>
                            <span className="cs-stat-label">MEALS DISTRIBUTED</span>
                        </div>
                        <div className="cs-stat-divider" />
                        <div className="cs-stat-item">
                            <span className="cs-stat-num">2,000+</span>
                            <span className="cs-stat-label">ACTIVE DONORS</span>
                        </div>
                    </div>
                </div>

                {/* ── RIGHT PANEL — campaign card ── */}
                <div className="cs-right">
                    <div className="cs-card" key={campaign._id || campaign.title}>
                        {/* Campaign image */}
                        <div className="cs-card-img-wrap">
                            <img
                                src={campaign.image || "/images/hero-banner.jpg"}
                                alt={campaign.title}
                                className="cs-card-img"
                            />
                            <span className="cs-card-category">{campaign.category || "Community"}</span>
                            {/* External link FAB — top right of image */}
                            <Link to={campaignLink} className="cs-card-fab" aria-label="View campaign">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
                                    <polyline points="15 3 21 3 21 9"/>
                                    <line x1="10" y1="14" x2="21" y2="3"/>
                                </svg>
                            </Link>
                        </div>

                        {/* Card body */}
                        <div className="cs-card-body">
                            <h3 className="cs-card-title">{campaign.title}</h3>

                            {/* Progress */}
                            <div className="cs-progress-wrap">
                                <div className="cs-progress-header">
                                    <span className="cs-progress-label">FUNDED PROGRESS</span>
                                    <span className="cs-funded-badge">{pct}% Funded</span>
                                </div>
                                <div className="cs-progress-track">
                                    <div className="cs-progress-fill" style={{ width: `${pct}%` }} />
                                </div>
                                <div className="cs-progress-nums">
                                    <div>
                                        <div className="cs-num-label">RAISED</div>
                                        <div className="cs-num-val">{fmtINR(raised)}</div>
                                    </div>
                                    <div style={{ textAlign: "right" }}>
                                        <div className="cs-num-label">GOAL</div>
                                        <div className="cs-num-val">{fmtINR(goal)}</div>
                                    </div>
                                </div>
                            </div>

                            <Link to={campaignLink} className="cs-donate-btn">
                                ♥ Donate to this Cause →
                            </Link>
                        </div>
                    </div>

                    {/* Dot indicators */}
                    {list.length > 1 && (
                        <div className="cs-dots">
                            {list.map((_, i) => (
                                <button
                                    key={i}
                                    className={`cs-dot${i === activeIdx ? " cs-dot--active" : ""}`}
                                    onClick={() => { setActiveIdx(i); startTimer(); }}
                                    aria-label={`Campaign ${i + 1}`}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}

export default function Home() {
    const navigate = useNavigate();
    const [campaignList, setCampaignList] = useState(sampleCampaigns);
    const [essentialNeeds, setEssentialNeeds] = useState(fallbackNeeds);
    const [quantities, setQuantities] = useState({});

    // Cart state
    const [cart, setCart] = useState([]); // [{item, qty}]
    const [cartCustom, setCartCustom] = useState("");
    const [cartPaying, setCartPaying] = useState(false);
    const [cartError, setCartError] = useState("");
    const [donorName, setDonorName] = useState("");
    const [donorEmail, setDonorEmail] = useState("");
    const [donorPhone, setDonorPhone] = useState("");
    const [want80G, setWant80G] = useState(false);
    const [panNumber, setPanNumber] = useState("");
    const CART_PRESETS = [1000, 2000, 5000, 10000, 20000, 50000];
    const cartRef = useRef(null);
    const campaignsTrackRef = useRef(null);

    const scrollCampaigns = (dir) => {
        const track = campaignsTrackRef.current;
        if (!track) return;
        const firstCard = track.firstElementChild;
        const step = firstCard ? firstCard.getBoundingClientRect().width + 20 : 380;
        const maxScroll = track.scrollWidth - track.clientWidth;

        if (dir === "next") {
            if (track.scrollLeft >= maxScroll - 8) {
                track.scrollTo({ left: 0, behavior: "smooth" });
            } else {
                track.scrollBy({ left: step, behavior: "smooth" });
            }
        } else {
            if (track.scrollLeft <= 8) {
                track.scrollTo({ left: maxScroll, behavior: "smooth" });
            } else {
                track.scrollBy({ left: -step, behavior: "smooth" });
            }
        }
    };

    const { user } = useAuth();

    // Auto-fill donor details if user is logged in
    useEffect(() => {
        if (user) {
            if (!donorName && user.name) setDonorName(user.name);
            if (!donorEmail && user.email) setDonorEmail(user.email);
            if (!donorPhone && user.phone) setDonorPhone(user.phone);
        }
    }, [user]);

    useEffect(() => {
        const loadCampaigns = () => {
            // Fetch fresh from API (MongoDB) — always use latest data including raisedAmount/donorsCount
            getCampaigns()
                .then((data) => {
                    const apiCampaigns = data?.campaigns || [];
                    if (apiCampaigns.length > 0) {
                        setCampaignList(apiCampaigns);
                        // Keep localStorage in sync with latest DB data
                        try {
                            localStorage.setItem("sewaam_custom_campaigns", JSON.stringify(apiCampaigns));
                        } catch (_) { }
                    } else {
                        // API returned empty — fall back to localStorage
                        let local = [];
                        try { local = JSON.parse(localStorage.getItem("sewaam_custom_campaigns") || "[]"); } catch (_) { }
                        setCampaignList(local.length > 0 ? local : sampleCampaigns);
                    }
                })
                .catch(() => {
                    // API failed — use localStorage as fallback
                    let local = [];
                    try { local = JSON.parse(localStorage.getItem("sewaam_custom_campaigns") || "[]"); } catch (_) { }
                    setCampaignList(local.length > 0 ? local : sampleCampaigns);
                });
        };

        loadCampaigns();

        // Re-load when user comes back to this tab
        const handleVisibility = () => {
            if (document.visibilityState === "visible") loadCampaigns();
        };
        document.addEventListener("visibilitychange", handleVisibility);

        const handleStorage = (e) => {
            if (e.key === "sewaam_custom_campaigns") loadCampaigns();
        };
        window.addEventListener("storage", handleStorage);

        // ── Load essential needs from API; fall back to hardcoded if unavailable ──
        getDonationItems()
            .then((data) => {
                if (data?.items?.length > 0) {
                    // Map backend fields → display shape used by the cards
                    const mapped = data.items.map((item) => ({
                        id: item._id,
                        title: item.name,
                        subtitle: item.description,
                        price: item.price,
                        image: item.image || "/images/atta-10kg.png",
                    }));
                    setEssentialNeeds(mapped);
                }
            })
            .catch(() => { /* keep fallback */ });
    }, []);

    const updateQuantity = (id, delta) => {
        setQuantities((prev) => {
            const current = prev[id] || 0;
            const updated = Math.max(0, Math.min(99, current + delta));
            return { ...prev, [id]: updated };
        });
    };

    // Add to cart
    const handleAddNeedToDonate = (item) => {
        const qty = quantities[item.id] || 0;
        if (qty === 0) return;
        setCart((prev) => {
            const exists = prev.find((c) => c.item.id === item.id);
            if (exists) {
                return prev.map((c) => c.item.id === item.id ? { ...c, qty: c.qty + qty } : c);
            }
            return [...prev, { item, qty }];
        });
        // Scroll to cart on mobile
        if (window.innerWidth < 900 && cartRef.current) {
            cartRef.current.scrollIntoView({ behavior: "smooth" });
        }
    };

    // Update qty inside cart
    const updateCartQty = (itemId, delta) => {
        setCart((prev) => prev
            .map((c) => c.item.id === itemId ? { ...c, qty: Math.max(0, c.qty + delta) } : c)
            .filter((c) => c.qty > 0)
        );
    };

    const removeFromCart = (itemId) => {
        setCart((prev) => prev.filter((c) => c.item.id !== itemId));
    };

    const itemsTotal = cart.reduce((sum, c) => sum + c.item.price * c.qty, 0);
    const customAmtNum = Math.max(0, Number(cartCustom) || 0);
    const grandTotal = itemsTotal + customAmtNum;

    // Complete donation & redirect to 80G receipt
    const finishCartDonation = (paymentId) => {
        const itemDesc = cart.map((c) => `${c.item.title} x${c.qty}`).join(", ") || "Essential Needs Donation";
        const receiptData = {
            name: donorName.trim() || "Generous Donor",
            email: donorEmail.trim(),
            phone: donorPhone.trim(),
            amount: grandTotal,
            campaign: itemDesc,
            transactionId: paymentId || `SWM-TXN-${Date.now().toString().slice(-6)}`,
            date: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "2-digit", year: "numeric" }),
            want80G: Boolean(want80G || panNumber.trim()),
            panNumber: panNumber.trim().toUpperCase(),
            receiptNo: "SWM-" + Math.random().toString(36).substring(2, 8).toUpperCase() + Math.random().toString(36).substring(2, 6).toUpperCase(),
        };
        try {
            localStorage.setItem("sewaam_last_donation", JSON.stringify(receiptData));
            recordLocalDonation(receiptData);
            window.dispatchEvent(new CustomEvent("sewaam_donation_made", { detail: receiptData }));
        } catch (_) { }
        navigate("/donation-success");
    };

    // Razorpay payment from cart
    const handleCartPay = async () => {
        setCartError("");
        if (grandTotal < 1) return setCartError("Add items or enter an amount to proceed.");
        if (!donorName.trim()) return setCartError("Please enter your Full Name.");
        if (!donorEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(donorEmail.trim())) {
            return setCartError("Please enter a valid Email ID (for receipt).");
        }
        if (panNumber.trim() && !/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(panNumber.trim().toUpperCase())) {
            return setCartError("Please enter a valid 10-character PAN number (e.g. ABCDE1234F).");
        }
        if (!window.Razorpay) return setCartError("Payment gateway not loaded. Check your connection.");

        setCartPaying(true);
        try {
            const itemDesc = cart.map((c) => `${c.item.title} x${c.qty}`).join(", ") || "Custom Donation";
            const details = {
                amount: grandTotal,          // server multiplies by 100
                donorName: donorName.trim(),
                email: donorEmail.trim(),
                phone: donorPhone.trim() || "9000000000",
                campaignId: "essential-needs",
                message: itemDesc,
                isAnonymous: false,
                panNumber: panNumber.trim().toUpperCase(),
                want80G: Boolean(want80G || panNumber.trim()),
            };
            const orderRes = await createOrder(details);
            const resp = orderRes?.data ?? orderRes;
            if (!resp?.order?.id) throw new Error(resp?.message || "Could not create order.");

            const rp = new window.Razorpay({
                key: resp.keyId || import.meta.env.VITE_RAZORPAY_KEY_ID,
                amount: resp.order.amount,
                currency: resp.order.currency || "INR",
                name: "Sewaam Foundation",
                description: itemDesc,
                image: `${window.location.origin}/images/sewaam-logo.png`,
                order_id: resp.order.id,
                prefill: {
                    name: donorName.trim(),
                    email: donorEmail.trim(),
                    contact: donorPhone.trim(),
                },
                theme: { color: "#15803d" },
                handler: async (rzpResp) => {
                    try {
                        await verifyPayment({
                            razorpay_order_id: rzpResp.razorpay_order_id,
                            razorpay_payment_id: rzpResp.razorpay_payment_id,
                            razorpay_signature: rzpResp.razorpay_signature,
                        }).catch(() => { });
                        finishCartDonation(rzpResp.razorpay_payment_id);
                    } catch {
                        finishCartDonation(rzpResp.razorpay_payment_id);
                    } finally {
                        setCartPaying(false);
                    }
                },
                modal: { ondismiss: () => setCartPaying(false) },
            });
            rp.on("payment.failed", (r) => {
                setCartError(r?.error?.description || "Payment failed.");
                setCartPaying(false);
            });
            rp.open();
        } catch (err) {
            const rawMsg = err?.response?.data?.message || err?.message || "Could not start payment.";
            if (rawMsg.includes("Failed to fetch") || rawMsg.includes("NetworkError")) {
                setCartError("SERVER_OFFLINE");
            } else {
                setCartError(rawMsg);
            }
            setCartPaying(false);
        }
    };
    return (
        <div className="home-container">
            {/* ── 1. HERO SLIDER ── */}
            <HeroSlider />

            {/* ── 2. FEATURED CAMPAIGNS & GENERAL DONATION ───────────── */}
            <section className="section-featured-wrap" id="campaigns">
                <div className="section-container">

                    <div className="campaigns-header-row">
                        <div className="campaigns-header-main">
                            <div className="campaigns-eyebrow">
                                <span className="campaigns-eyebrow-line" aria-hidden="true" />
                                <span>ACTIVE CAMPAIGNS</span>
                                <span className="campaigns-eyebrow-line" aria-hidden="true" />
                            </div>
                            <h2 className="campaigns-title-text">
                                Choose your <span className="campaigns-title-accent">impact</span>.
                            </h2>
                            <p className="campaigns-sub-text">
                                <span>every one of them verified</span>
                                <svg
                                    className="campaigns-verified-check"
                                    width="19"
                                    height="19"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2.8"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                >
                                    <polyline points="20 6 9 17 4 12" />
                                </svg>
                            </p>
                        </div>
                        <div className="campaigns-header-side">
                            <button
                                type="button"
                                className="campaigns-nav-circle"
                                onClick={() => scrollCampaigns("prev")}
                                aria-label="Previous campaigns"
                            >
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                    <line x1="19" y1="12" x2="5" y2="12" />
                                    <polyline points="12 19 5 12 12 5" />
                                </svg>
                            </button>
                            <button
                                type="button"
                                className="campaigns-nav-circle"
                                onClick={() => scrollCampaigns("next")}
                                aria-label="Next campaigns"
                            >
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                    <line x1="5" y1="12" x2="19" y2="12" />
                                    <polyline points="12 5 19 12 12 19" />
                                </svg>
                            </button>
                            <Link to="/campaigns" className="view-all-campaigns-btn">
                                <span>All Campaigns</span>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                    <line x1="5" y1="12" x2="19" y2="12" />
                                    <polyline points="12 5 19 12 12 19" />
                                </svg>
                            </Link>
                        </div>
                    </div>

                    <div className="featured-cards-track-wrap">
                        <button
                            type="button"
                            className="campaigns-nav-circle campaigns-nav-overlay campaigns-nav-overlay--left"
                            onClick={() => scrollCampaigns("prev")}
                            aria-label="Previous campaigns"
                        >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="19" y1="12" x2="5" y2="12" />
                                <polyline points="12 19 5 12 12 5" />
                            </svg>
                        </button>

                        <div className="featured-cards-grid" ref={campaignsTrackRef}>
                            {campaignList.map((campaign) => (
                                <CampaignCard
                                    key={campaign._id || campaign.id || campaign.title}
                                    campaign={campaign}
                                />
                            ))}
                        </div>

                        <button
                            type="button"
                            className="campaigns-nav-circle campaigns-nav-overlay campaigns-nav-overlay--right"
                            onClick={() => scrollCampaigns("next")}
                            aria-label="Next campaigns"
                        >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="5" y1="12" x2="19" y2="12" />
                                <polyline points="12 5 19 12 12 19" />
                            </svg>
                        </button>
                    </div>
                </div>
            </section>

            {/* ── 4b. WHAT HAPPENS AFTER YOU DONATE ─────────────────── */}
            <section className="whd-section">
                <div className="whd-container">
                    <h2 className="whd-title">What Happens After You <span style={{color:"#15803d"}}>Donate?</span></h2>
                    <p className="whd-sub">From your contribution to real change – together, every step creates impact. ✓</p>

                    <div className="whd-steps">
                        {/* Step 1 */}
                        <div className="whd-card whd-card--green">
                            <div className="whd-icon-wrap whd-icon-wrap--green">
                                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                                    <path d="M12 21.23V5.67" opacity="0"/>
                                </svg>
                            </div>
                            <div className="whd-step-num whd-step-num--green">01</div>
                            <h3 className="whd-step-title">You Donate</h3>
                            <div className="whd-step-line whd-step-line--green"/>
                            <p className="whd-step-desc">Your contribution makes a <strong>meaningful difference</strong>.</p>
                        </div>

                        {/* Step 2 */}
                        <div className="whd-card whd-card--orange">
                            <div className="whd-icon-wrap whd-icon-wrap--orange">
                                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                                    <circle cx="9" cy="7" r="4"/>
                                    <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                                    <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                                </svg>
                            </div>
                            <div className="whd-step-num whd-step-num--orange">02</div>
                            <h3 className="whd-step-title">Grassroot Partner Receives</h3>
                            <div className="whd-step-line whd-step-line--orange"/>
                            <p className="whd-step-desc">Your donation reaches our trusted <strong>grassroots partners</strong>.</p>
                        </div>

                        {/* Step 3 */}
                        <div className="whd-card whd-card--dark">
                            <div className="whd-icon-wrap whd-icon-wrap--dark">
                                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                                    <polyline points="14 2 14 8 20 8"/>
                                    <circle cx="10" cy="17" r="2"/>
                                    <path d="M20 17h-6"/>
                                </svg>
                            </div>
                            <div className="whd-step-num whd-step-num--dark">03</div>
                            <h3 className="whd-step-title">You Receive an Acknowledgement</h3>
                            <div className="whd-step-line whd-step-line--dark"/>
                            <p className="whd-step-desc">You will receive an instant receipt upon donation and a follow-up call &amp; mail to express our gratitude.</p>
                        </div>

                        {/* Step 4 */}
                        <div className="whd-card whd-card--gray">
                            <div className="whd-icon-wrap whd-icon-wrap--gray">
                                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <line x1="18" y1="20" x2="18" y2="10"/>
                                    <line x1="12" y1="20" x2="12" y2="4"/>
                                    <line x1="6" y1="20" x2="6" y2="14"/>
                                    <polyline points="22 10 18 6 14 10"/>
                                </svg>
                            </div>
                            <div className="whd-step-num whd-step-num--gray">04</div>
                            <h3 className="whd-step-title">We Share Quarterly Highlights with You</h3>
                            <div className="whd-step-line whd-step-line--gray"/>
                            <p className="whd-step-desc">Stay updated with impact stories and progress updates.</p>
                        </div>
                    </div>
                </div>
            </section>



            {/* ── 5. DYNAMIC CAMPAIGN SHOWCASE ──────────────────────── */}
            <CampaignShowcase campaigns={campaignList} />

            {/* ── 6. VOICES OF TRUST ────────────────────────────────── */}
            <VoicesOfTrust />

            {/* ── 6b. OUR STORIES (IMAGE SLIDES WITH MESSAGE) ───────── */}
            <OurStoriesSlider />

            {/* ── 7. SOCIAL PROOF STATS ─────────────────────────────── */}
            <section className="sps-section">
                <div className="sps-container">
                    {/* Instagram */}
                    <div className="sps-card sps-card--active">
                        <div className="sps-icon-circle">
                            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#f5a623" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
                                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
                                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
                            </svg>
                        </div>
                        <div className="sps-num">61.8K+</div>
                        <div className="sps-label">INSTAGRAM</div>
                    </div>

                    {/* Meals Distributed */}
                    <div className="sps-card">
                        <div className="sps-icon-circle">
                            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#f5a623" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M18 2v8a3 3 0 0 1-3 3h-2"/><path d="M15 2v8"/><path d="M12 2v8"/><path d="M6 2v10a3 3 0 0 0 3 3h1"/><path d="M10 22V12"/>
                            </svg>
                        </div>
                        <div className="sps-num">3,600+</div>
                        <div className="sps-label">MEALS DISTRIBUTED</div>
                    </div>

                    {/* Active Donors */}
                    <div className="sps-card">
                        <div className="sps-icon-circle">
                            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#f5a623" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                            </svg>
                        </div>
                        <div className="sps-num">2,000+</div>
                        <div className="sps-label">ACTIVE DONORS</div>
                    </div>

                    {/* Facebook */}
                    <div className="sps-card">
                        <div className="sps-icon-circle">
                            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#f5a623" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
                            </svg>
                        </div>
                        <div className="sps-num">24K+</div>
                        <div className="sps-label">FACEBOOK</div>
                    </div>
                </div>
            </section>

        </div>
    );
}
