import { useEffect, useRef, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import CampaignCard from "../components/CampaignCard";
import { getCampaigns, getDonationItems, createOrder, verifyPayment, getHeroSlides, recordLocalDonation, getReviews, submitReview } from "../services/api";
import { Group, Text, Title, ActionIcon, Button, SimpleGrid, Stack, Center, Paper, Divider, ThemeIcon, Badge, Box } from "@mantine/core";
import { IconChevronLeft, IconChevronRight, IconArrowRight, IconHeart, IconUsers, IconFileText, IconChartBar, IconAward, IconToolsKitchen2, IconMapPin, IconBrandInstagram, IconBrandFacebook } from "@tabler/icons-react";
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
                            {["P", "R", "A", "M"].map((letter, i) => (
                                <div key={i} className="hero-avatar hero-avatar-initials"
                                    style={{ background: ["#15803d","#e8630a","#1e3a5f","#7c3aed"][i] }}>
                                    {letter}
                                </div>
                            ))}
                        </div>
                        <div className="hero-proof-text">
                            <div className="hero-proof-stars">
                                {[1,2,3,4,5].map(i => (
                                    <svg key={i} width="14" height="14" viewBox="0 0 24 24" fill="#f5a623" stroke="none">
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
                <Group gap={10} align="center" justify="center" mb={10}>
                    <span className="campaigns-eyebrow-line" />
                    <Text size="xs" fw={800} tt="uppercase" lts={2} c="green.7">
                        Voices of Trust
                    </Text>
                    <span className="campaigns-eyebrow-line" />
                </Group>
                <Title
                    order={2}
                    fw={800}
                    ta="center"
                    lh={1.1}
                    style={{ fontSize: "clamp(26px, 4.5vw, 40px)", color: "#1a2e1a" }}
                >
                    What Our{" "}
                    <Text component="span" inherit c="yellow.6">Donors</Text> Say
                </Title>
                <Text ta="center" c="dimmed" size="sm" mt={8}>
                    Real words from people who've made a difference.
                </Text>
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
const DONATION_JOURNEY = [
    {
        num: "01",
        title: "You Donate",
        text: "Your contribution makes a meaningful difference.",
        emphasis: "meaningful difference",
        Icon: IconHeart,
        accent: "#218a4a",
        iconBg: "#e6f6ec",
        iconColor: "#2f9e57",
        cardBg: "#f3faf6",
        cardBorder: "#d7f0e2",
        divider: "#8fd4a8",
    },
    {
        num: "02",
        title: "Grassroot Partner Receives",
        text: "Your donation reaches our trusted grassroots partners.",
        emphasis: "trusted grassroots partners",
        Icon: IconUsers,
        accent: "#e07a2f",
        iconBg: "#fff1e6",
        iconColor: "#ef8b3a",
        cardBg: "#fff8f3",
        cardBorder: "#ffe4d0",
        divider: "#f5c29a",
    },
    {
        num: "03",
        title: "You Receive an Acknowledgement",
        text: "You will receive an instant receipt upon donation and a follow-up call and mail to express our gratitude.",
        emphasis: "instant receipt",
        Icon: IconFileText,
        accent: "#5b6ee1",
        iconBg: "#eef0ff",
        iconColor: "#6d7ef0",
        cardBg: "#f6f7ff",
        cardBorder: "#e0e4fb",
        divider: "#c5cdf5",
    },
    {
        num: "04",
        title: "We Share Quarterly Highlights with You",
        text: "Stay updated with impact stories and progress updates.",
        emphasis: "impact stories",
        Icon: IconChartBar,
        accent: "#8b5cf6",
        iconBg: "#f3eefe",
        iconColor: "#9b6cf0",
        cardBg: "#faf7ff",
        cardBorder: "#eadffb",
        divider: "#d4c4f5",
    },
];

function JourneyText({ text, emphasis }) {
    if (!emphasis || !text.includes(emphasis)) return text;
    const [before, after] = text.split(emphasis);
    return (
        <>
            {before}
            <Text span fw={700} c="#1c2430">{emphasis}</Text>
            {after}
        </>
    );
}

function DonationJourney() {
    return (
        <>
            <Box hiddenFrom="md">
                <Box
                    style={{
                        display: "grid",
                        gridTemplateColumns: "44px minmax(0, 1fr)",
                        columnGap: 12,
                        rowGap: 12,
                    }}
                >
                    {DONATION_JOURNEY.map((step, index) => {
                        const StepIcon = step.Icon;
                        const isLast = index === DONATION_JOURNEY.length - 1;
                        return (
                            <Box key={step.num} style={{ display: "contents" }}>
                                <Box
                                    pos="relative"
                                    style={{ display: "flex", alignItems: "center", justifyContent: "center" }}
                                >
                                    {!isLast && (
                                        <Box
                                            pos="absolute"
                                            w={2}
                                            style={{
                                                top: "50%",
                                                height: "calc(100% + 12px)",
                                                left: "50%",
                                                transform: "translateX(-50%)",
                                                background: "#3da96a",
                                                zIndex: 0,
                                            }}
                                        />
                                    )}
                                    <ThemeIcon
                                        size={44}
                                        radius="xl"
                                        variant="transparent"
                                        style={{
                                            background: step.iconBg,
                                            color: step.iconColor,
                                            border: "3px solid #fff",
                                            boxShadow: "0 0 0 1px rgba(22, 40, 28, 0.04)",
                                            position: "relative",
                                            zIndex: 1,
                                            flexShrink: 0,
                                        }}
                                    >
                                        <StepIcon size={20} stroke={2} />
                                    </ThemeIcon>
                                </Box>
                                <Paper
                                    radius="lg"
                                    px="md"
                                    py={12}
                                    ta="left"
                                    style={{
                                        flex: 1,
                                        minWidth: 0,
                                        background: step.cardBg,
                                        border: `1px solid ${step.cardBorder}`,
                                        boxShadow: "0 1px 2px rgba(16, 24, 40, 0.04)",
                                    }}
                                >
                                    <Text fz={12} fw={800} c={step.accent} lh={1.2} mb={2} ta="left">
                                        {step.num}
                                    </Text>
                                    <Text fw={800} fz={15} c="#172033" lh={1.3} mb={4} ta="left">
                                        {step.title}
                                    </Text>
                                    <Text fz="sm" c="#5c6775" lh={1.5} ta="left">
                                        <JourneyText text={step.text} emphasis={step.emphasis} />
                                    </Text>
                                </Paper>
                            </Box>
                        );
                    })}
                </Box>
            </Box>

            <SimpleGrid visibleFrom="md" cols={4} spacing="lg">
                {DONATION_JOURNEY.map((step) => {
                    const StepIcon = step.Icon;
                    return (
                        <Paper
                            key={step.num}
                            radius="xl"
                            p="xl"
                            h="100%"
                            style={{
                                background: step.cardBg,
                                border: `1px solid ${step.cardBorder}`,
                                textAlign: "center",
                            }}
                        >
                            <Center mb={16}>
                                <ThemeIcon
                                    size={64}
                                    radius="xl"
                                    variant="transparent"
                                    style={{ background: step.iconBg, color: step.iconColor }}
                                >
                                    <StepIcon size={28} />
                                </ThemeIcon>
                            </Center>
                            <Text fz={13} fw={800} c={step.accent} mb={8}>{step.num}</Text>
                            <Text fw={800} fz={16} c="#172033" lh={1.35} mb={10}>{step.title}</Text>
                            <Divider color={step.divider} size={2} w={36} mx="auto" mb={12} />
                            <Text size="sm" c="#5c6775" lh={1.55}>
                                <JourneyText text={step.text} emphasis={step.emphasis} />
                            </Text>
                        </Paper>
                    );
                })}
            </SimpleGrid>
        </>
    );
}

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
        <section className="cs-section" style={{ background: "#F9F7E6" }}>
            <div className="cs-container">
                {/* ── LEFT PANEL ── */}
                <div className="cs-left" style={{ background: "#F9F7E6" }}>
                    {/* Eyebrow */}
                    <Group gap={8} align="center" mb={12}>
                        <span className="campaigns-eyebrow-line" aria-hidden="true" style={{ background: "#16834B" }} />
                        <Text size="xs" fw={800} tt="uppercase" lts={2} style={{ color: "#16834B" }}>
                            {campaign.category || "Active Campaign"}
                        </Text>
                        <span className="campaigns-eyebrow-line" aria-hidden="true" style={{ background: "#16834B" }} />
                    </Group>

                    {/* Title */}
                    <Title
                        order={2}
                        fw={800}
                        lh={1.1}
                        mb={10}
                        key={campaign._id || campaign.title}
                        style={{ fontSize: "clamp(32px, 5vw, 52px)", color: "#14532D", letterSpacing: "-0.5px" }}
                    >
                        {(() => {
                            const words = (campaign.title || "").split(" ");
                            if (words.length <= 1) return (
                                <Text component="span" inherit style={{ color: "#F5A623" }}>{campaign.title}</Text>
                            );
                            const mid = Math.ceil(words.length / 2);
                            return (
                                <>
                                    {words.slice(0, mid).join(" ")}{" "}
                                    <Text component="span" inherit style={{ color: "#F5A623" }}>
                                        {words.slice(mid).join(" ")}
                                    </Text>
                                    <Text component="span" inherit style={{ color: "#F5A623" }}>.</Text>
                                </>
                            );
                        })()}
                    </Title>

                    {/* Description */}
                    <Text
                        size="md"
                        fs="italic"
                        mb={24}
                        style={{ fontFamily: "'Georgia', serif", lineHeight: 1.6, color: "#16834B" }}
                    >
                        {campaign.description
                            ? campaign.description.replace(/<[^>]*>/g, "").slice(0, 160) + (campaign.description.length > 160 ? "…" : "")
                            : "Support this cause and make a real difference in the lives of those who need it most."}
                    </Text>

                    {/* CTA buttons */}
                    <Group gap="sm" mb={20} wrap="wrap">
                        <Button
                            component={Link}
                            to={campaignLink}
                            radius="xl"
                            size="md"
                            fw={700}
                            rightSection={<IconArrowRight size={16} />}
                            style={{ backgroundColor: "#159447", color: "#fff" }}
                        >
                            Donate Now
                        </Button>
                        <Button
                            component={Link}
                            to="/campaigns"
                            variant="outline"
                            radius="xl"
                            size="md"
                            fw={600}
                            style={{ borderColor: "#1a2e1a", color: "#1a2e1a" }}
                        >
                            View Campaign ◎
                        </Button>
                    </Group>

                    {/* Info pills */}
                    <Group gap="sm" mb={24} wrap="wrap">
                        {[
                            { icon: <IconAward size={14} />, label: "Annual 80G Certificate" },
                            { icon: <IconToolsKitchen2 size={14} />, label: "3,600+ Daily Meals" },
                            { icon: <IconMapPin size={14} />, label: "100% Ground Impact" },
                        ].map(({ icon, label }) => (
                            <Badge
                                key={label}
                                variant="light"
                                color="forest"
                                radius="xl"
                                size="lg"
                                leftSection={
                                    <ThemeIcon size={22} radius="xl" variant="filled" color="forest" style={{ marginLeft: -2 }}>
                                        {icon}
                                    </ThemeIcon>
                                }
                                style={{ paddingLeft: 4, fontWeight: 500 }}
                            >
                                {label}
                            </Badge>
                        ))}
                    </Group>

                    {/* Stats row */}
                    <Group gap={0} wrap="nowrap">
                        {[
                            { num: "26K+", label: "ACTIVE SUPPORTERS" },
                            { num: "3,600+", label: "MEALS DISTRIBUTED" },
                            { num: "2,000+", label: "ACTIVE DONORS" },
                        ].map(({ num, label }, i) => (
                            <Group key={label} gap={0} wrap="nowrap" align="stretch">
                                {i > 0 && <Divider orientation="vertical" mx="lg" />}
                                <Stack gap={2}>
                                    <Text fw={900} style={{ fontSize: "clamp(22px, 3vw, 32px)", color: "#14532D", lineHeight: 1 }}>
                                        {num}
                                    </Text>
                                    <Text size="xs" fw={700} tt="uppercase" lts={1} style={{ color: "#16834B", opacity: 0.7 }}>
                                        {label}
                                    </Text>
                                </Stack>
                            </Group>
                        ))}
                    </Group>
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
                            {/* ── Eyebrow ── */}
                            <Group gap={10} align="center" mb={10}>
                                <span className="campaigns-eyebrow-line" aria-hidden="true" />
                                <Text
                                    size="xs"
                                    fw={800}
                                    tt="uppercase"
                                    lts={2}
                                    c="green.7"
                                >
                                    Active Campaigns
                                </Text>
                                <span className="campaigns-eyebrow-line" aria-hidden="true" />
                            </Group>

                            {/* ── Main heading ── */}
                            <Title
                                order={2}
                                fw={800}
                                lh={1.1}
                                style={{ fontSize: "clamp(28px, 5vw, 44px)", color: "#1a2e1a" }}
                            >
                                Choose your{" "}
                                <Text component="span" inherit c="yellow.6">
                                    impact
                                </Text>
                                <Text component="span" inherit c="yellow.6">.</Text>
                            </Title>

                            {/* ── Sub text ── */}
                            <Group gap={6} align="center" mt={8}>
                                <Text
                                    size="sm"
                                    fw={600}
                                    c="green.7"
                                    fs="italic"
                                    style={{ fontFamily: "'Georgia', serif" }}
                                >
                                    every one of them verified
                                </Text>
                                <svg
                                    width="16"
                                    height="16"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="#16a34a"
                                    strokeWidth="2.8"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                >
                                    <polyline points="20 6 9 17 4 12" />
                                </svg>
                            </Group>
                        </div>
                        <div className="campaigns-header-side">
                            <Group gap={10} align="center">
                                <ActionIcon
                                    variant="default"
                                    size={40}
                                    radius="xl"
                                    onClick={() => scrollCampaigns("prev")}
                                    aria-label="Previous campaigns"
                                >
                                    <IconChevronLeft size={18} />
                                </ActionIcon>
                                <ActionIcon
                                    variant="default"
                                    size={40}
                                    radius="xl"
                                    onClick={() => scrollCampaigns("next")}
                                    aria-label="Next campaigns"
                                >
                                    <IconChevronRight size={18} />
                                </ActionIcon>
                                <Button
                                    component={Link}
                                    to="/campaigns"
                                    color="forest"
                                    radius="xl"
                                    size="md"
                                    fw={700}
                                    rightSection={<IconArrowRight size={16} />}
                                >
                                    All Campaigns
                                </Button>
                            </Group>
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

                    <Stack align="center" gap={8} mb={{ base: 28, md: 48 }} px={{ base: 4, sm: 0 }}>
                        <Group gap={10} align="center" wrap="nowrap">
                            <span className="campaigns-eyebrow-line" />
                            <Text size="xs" fw={800} tt="uppercase" lts={1.6} c="forest.5">
                                Your Impact Journey
                            </Text>
                            <span className="campaigns-eyebrow-line" />
                        </Group>
                        <Title
                            order={2}
                            fw={800}
                            ta="center"
                            lh={1.15}
                            style={{ fontSize: "clamp(26px, 6vw, 38px)", color: "#1a2e1a", letterSpacing: "-0.4px" }}
                        >
                            What Happens After You{" "}
                            <Text component="span" inherit c="forest.4">Donate?</Text>
                        </Title>
                        <Text c="dimmed" size="sm" ta="center" maw={440} lh={1.55}>
                            From your contribution to real change. Together, every step creates impact.
                        </Text>
                    </Stack>

                    <DonationJourney />
                </div>
            </section>



            {/* ── 5. DYNAMIC CAMPAIGN SHOWCASE ──────────────────────── */}
            <CampaignShowcase campaigns={campaignList} />

            {/* ── 6. VOICES OF TRUST ────────────────────────────────── */}
            <VoicesOfTrust />

            {/* ── 6b. OUR STORIES (IMAGE SLIDES WITH MESSAGE) ───────── */}
            <OurStoriesSlider />

            {/* ── 7. SOCIAL PROOF STATS ─────────────────────────────── */}
            <Box
                py={56}
                px={{ base: 16, sm: 24 }}
                style={{
                    background: "linear-gradient(135deg, #0d3d22 0%, #0a5c30 50%, #0d3d22 100%)",
                }}
            >
                <SimpleGrid
                    cols={{ base: 2, sm: 2, md: 4 }}
                    spacing="lg"
                    style={{ maxWidth: 1100, margin: "0 auto" }}
                >
                    {[
                        {
                            icon: <IconBrandInstagram size={26} />,
                            num: "61.8K+",
                            label: "Instagram",
                            active: true,
                        },
                        {
                            icon: <IconToolsKitchen2 size={26} />,
                            num: "3,600+",
                            label: "Meals Distributed",
                        },
                        {
                            icon: <IconHeart size={26} />,
                            num: "2,000+",
                            label: "Active Donors",
                        },
                        {
                            icon: <IconBrandFacebook size={26} />,
                            num: "24K+",
                            label: "Facebook",
                        },
                    ].map(({ icon, num, label, active }) => (
                        <Paper
                            key={label}
                            radius="xl"
                            p="xl"
                            ta="center"
                            style={{
                                background: active
                                    ? "rgba(255,255,255,0.13)"
                                    : "rgba(255,255,255,0.07)",
                                border: "1px solid rgba(255,255,255,0.12)",
                                backdropFilter: "blur(8px)",
                                transition: "transform 0.2s, background 0.2s",
                                cursor: "default",
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.transform = "translateY(-6px)";
                                e.currentTarget.style.background = "rgba(255,255,255,0.18)";
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.transform = "translateY(0)";
                                e.currentTarget.style.background = active
                                    ? "rgba(255,255,255,0.13)"
                                    : "rgba(255,255,255,0.07)";
                            }}
                        >
                            <Center mb={12}>
                                <ThemeIcon
                                    size={52}
                                    radius="xl"
                                    style={{
                                        background: "rgba(245,166,35,0.15)",
                                        border: "1.5px solid rgba(245,166,35,0.3)",
                                        color: "#f5a623",
                                    }}
                                    variant="transparent"
                                >
                                    {icon}
                                </ThemeIcon>
                            </Center>
                            <Text
                                fw={900}
                                c="white"
                                style={{ fontSize: "clamp(24px, 3.5vw, 36px)", lineHeight: 1.1 }}
                            >
                                {num}
                            </Text>
                            <Text
                                size="xs"
                                fw={700}
                                tt="uppercase"
                                lts={1.5}
                                mt={6}
                                style={{ color: "rgba(255,255,255,0.6)" }}
                            >
                                {label}
                            </Text>
                        </Paper>
                    ))}
                </SimpleGrid>
            </Box>

        </div>
    );
}
