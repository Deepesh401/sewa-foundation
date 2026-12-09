import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
    getCampaignById,
    getCampaigns,
    getCampaignDonations,
    createOrder,
    verifyPayment,
    recordLocalDonation,
} from "../services/api";
import "./CampaignDetails.css";

// Default donation tiers (aligned with reference presets)
const DEFAULT_TIERS = [
    { amount: 500, label: "Essential food, clean drinking water & warm care" },
    { amount: 1000, label: "Emergency care & nutrition kit for a family" },
    { amount: 2000, label: "Medical aid & essential support for 5 lives" },
    { amount: 5000, label: "Complete relief kits, meals & medical aid", popular: true },
];

function getYouTubeId(url = "") {
    const match = String(url).match(
        /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/i
    );
    return match ? match[1] : null;
}

function getYouTubeEmbedUrl(url = "") {
    const ytId = getYouTubeId(url);
    return ytId ? `https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0` : null;
}

function formatDonorTimestamp(rawDate) {
    if (!rawDate) return "";
    const d = new Date(rawDate);
    if (isNaN(d.getTime())) return String(rawDate);
    return d.toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
    });
}

// Simple markdown renderer
function renderMarkdown(text) {
    if (!text) return <p>No description available.</p>;
    const lines = text.split("\n");
    const elements = [];
    let listItems = [];

    const flushList = () => {
        if (listItems.length > 0) {
            elements.push(<ul key={`ul-${elements.length}`} className="cd-md-list">{listItems}</ul>);
            listItems = [];
        }
    };

    const inlineFormat = (str, key) => {
        const parts = str.split(/(\*\*\*.*?\*\*\*|\*\*.*?\*\*|\*.*?\*)/g);
        return (
            <span key={key}>
                {parts.map((p, i) => {
                    if (p.startsWith("***") && p.endsWith("***")) return <strong key={i}><em>{p.slice(3, -3)}</em></strong>;
                    if (p.startsWith("**") && p.endsWith("**")) return <strong key={i}>{p.slice(2, -2)}</strong>;
                    if (p.startsWith("*") && p.endsWith("*")) return <em key={i}>{p.slice(1, -1)}</em>;
                    return p;
                })}
            </span>
        );
    };

    lines.forEach((line, i) => {
        if (/^### /.test(line)) { flushList(); elements.push(<h4 key={i} className="cd-md-h4">{inlineFormat(line.slice(4), i)}</h4>); }
        else if (/^## /.test(line)) { flushList(); elements.push(<h3 key={i} className="cd-md-h3">{inlineFormat(line.slice(3), i)}</h3>); }
        else if (/^# /.test(line)) { flushList(); elements.push(<h2 key={i} className="cd-md-h2">{inlineFormat(line.slice(2), i)}</h2>); }
        else if (/^[-*] /.test(line)) { listItems.push(<li key={i}>{inlineFormat(line.slice(2), i)}</li>); }
        else if (line.trim() === "") { flushList(); }
        else { flushList(); elements.push(<p key={i} className="cd-md-p">{inlineFormat(line, i)}</p>); }
    });
    flushList();
    return elements;
}

export default function CampaignDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [campaign, setCampaign] = useState(null);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [imgIndex, setImgIndex] = useState(0);
    const [videoModalOpen, setVideoModalOpen] = useState(false);
    const [activeTab, setActiveTab] = useState("Story");
    const [leaderTab, setLeaderTab] = useState("top");
    const [leaderDonors, setLeaderDonors] = useState([]);

    const [amount, setAmount] = useState(5000);
    const [amountInput, setAmountInput] = useState("5000");
    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [want80G, setWant80G] = useState(false);
    const [panNumber, setPanNumber] = useState("");
    const [paying, setPaying] = useState(false);
    const [payError, setPayError] = useState("");
    const debounce = useRef(null);
    const checkoutFormRef = useRef(null);
    const nameInputRef = useRef(null);

    // Auto-fill from logged-in user
    useEffect(() => {
        if (user) {
            if (!fullName && user.name) setFullName(user.name);
            if (!email && user.email) setEmail(user.email);
            if (!phone && user.phone) setPhone(user.phone);
        }
    }, [user]);

    // Load campaign details + sync default selected tier
    useEffect(() => {
        setLoading(true);
        getCampaignById(id)
            .then((data) => {
                if (data?.campaign) {
                    setCampaign(data.campaign);
                    const cTiers = data.campaign.donationTiers;
                    if (Array.isArray(cTiers) && cTiers.length > 0) {
                        const pop = cTiers.find((t) => t.popular) || cTiers[cTiers.length - 1];
                        setAmount(pop.amount);
                        setAmountInput(String(pop.amount));
                    }
                    setLoading(false);
                    return;
                }
                throw new Error("Not found");
            })
            .catch(() => {
                try {
                    const local = JSON.parse(localStorage.getItem("sewaam_custom_campaigns") || "[]");
                    const found = local.find((c) => c._id === id || c.slug === id) || null;
                    if (found) {
                        setCampaign(found);
                        const cTiers = found.donationTiers;
                        if (Array.isArray(cTiers) && cTiers.length > 0) {
                            const pop = cTiers.find((t) => t.popular) || cTiers[cTiers.length - 1];
                            setAmount(pop.amount);
                            setAmountInput(String(pop.amount));
                        }
                    }
                } catch (_) { }
                setLoading(false);
            });
    }, [id]);

    // Load cause categories for right sidebar
    useEffect(() => {
        const computeCounts = (list) => {
            const counts = {};
            list.forEach((c) => {
                if (c?.category) {
                    counts[c.category] = (counts[c.category] || 0) + 1;
                }
            });
            return Object.entries(counts).sort((a, b) => a[0].localeCompare(b[0]));
        };

        getCampaigns()
            .then((d) => {
                const list = d?.campaigns || [];
                if (list.length > 0) {
                    setCategories(computeCounts(list));
                    return;
                }
                throw new Error("Empty");
            })
            .catch(() => {
                try {
                    const local = JSON.parse(localStorage.getItem("sewaam_custom_campaigns") || "[]");
                    setCategories(computeCounts(local));
                } catch (_) { }
            });
    }, []);

    // Close video modal on Escape
    useEffect(() => {
        if (!videoModalOpen) return;
        const onKeyDown = (e) => {
            if (e.key === "Escape") setVideoModalOpen(false);
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [videoModalOpen]);

    // Load campaign donor leaderboard (API + localStorage + live events)
    useEffect(() => {
        if (!campaign) return;
        const cId = campaign._id || id;

        const getLocalMatches = () => {
            try {
                const rawLocal = JSON.parse(localStorage.getItem("sewaam_local_donations") || "[]");
                const rawHistory = JSON.parse(localStorage.getItem("sewaam_donations_history") || "[]");
                const combined = [...rawLocal, ...rawHistory];
                return combined
                    .filter((d) => {
                        const title = typeof d.campaign === "string" ? d.campaign : d.campaign?.title;
                        return title === campaign.title || d.campaignId === cId;
                    })
                    .map((d) => ({
                        donorName: d.name || d.donorName || "Anonymous",
                        amount: Number(d.amount) || 0,
                        createdAt: d.createdAt || d.date || new Date().toISOString(),
                    }));
            } catch (_) {
                return [];
            }
        };

        const localMatches = getLocalMatches();
        setLeaderDonors(localMatches);

        if (/^[a-f\d]{24}$/i.test(cId)) {
            getCampaignDonations(cId)
                .then((res) => {
                    const apiList = (res?.donations || []).map((d) => ({
                        donorName: d.donorName || "Anonymous",
                        amount: Number(d.amount) || 0,
                        createdAt: d.createdAt || "",
                    }));
                    // Merge API donations with any newer local ones
                    const merged = [...apiList];
                    localMatches.forEach((loc) => {
                        const dup = merged.some(
                            (m) =>
                                m.donorName.toLowerCase() === loc.donorName.toLowerCase() &&
                                m.amount === loc.amount
                        );
                        if (!dup) merged.push(loc);
                    });
                    setLeaderDonors(merged);
                })
                .catch(() => { });
        }

        const handler = (e) => {
            if (e.detail) {
                const d = e.detail;
                const dTitle = typeof d.campaign === "string" ? d.campaign : d.campaign?.title;
                if (!dTitle || dTitle === campaign.title || d.campaignId === cId) {
                    setLeaderDonors((prev) => [
                        {
                            donorName: d.name || d.donorName || "Anonymous",
                            amount: Number(d.amount) || 0,
                            createdAt: d.createdAt || new Date().toISOString(),
                        },
                        ...prev,
                    ]);
                }
            }
        };
        window.addEventListener("sewaam_donation_made", handler);
        return () => window.removeEventListener("sewaam_donation_made", handler);
    }, [campaign, id]);

    const handleAmtChange = (e) => {
        const raw = e.target.value;
        setAmountInput(raw);
        clearTimeout(debounce.current);
        debounce.current = setTimeout(() => setAmount(Math.max(1, Number(raw) || 1)), 250);
    };

    const handleAmtBlur = () => {
        clearTimeout(debounce.current);
        const parsed = Math.max(1, Number(amountInput) || 1);
        setAmount(parsed);
        setAmountInput(String(parsed));
    };

    const selectPreset = (val) => {
        setAmount(val);
        setAmountInput(String(val));
    };

    const handleQuickDonateClick = () => {
        const isFilled =
            fullName.trim() &&
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) &&
            /^[6-9]\d{9}$/.test(phone);

        if (isFilled && !paying) {
            handlePay();
            return;
        }
        checkoutFormRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        setTimeout(() => nameInputRef.current?.focus(), 420);
    };

    const handlePay = async (e) => {
        if (e) e.preventDefault();
        setPayError("");
        if (!fullName.trim()) return setPayError("Please enter your name.");
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setPayError("Enter a valid email.");
        if (!/^[6-9]\d{9}$/.test(phone)) return setPayError("Enter a valid 10-digit mobile number.");
        if (want80G && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(panNumber.trim().toUpperCase())) {
            return setPayError("Please enter a valid 10-character PAN number (e.g. ABCDE1234F) for your 80G receipt.");
        }
        if (!window.Razorpay) return setPayError("Payment gateway not loaded.");

        setPaying(true);
        try {
            const isValidObjectId = /^[a-f\d]{24}$/i.test(campaign._id || id);
            const cleanPan = want80G ? panNumber.trim().toUpperCase() : "";
            const orderRes = await createOrder({
                amount,
                donorName: fullName.trim(),
                email: email.trim(),
                phone: phone.trim(),
                campaignId: isValidObjectId ? (campaign._id || id) : undefined,
                message: campaign.title,
                isAnonymous: false,
                panNumber: cleanPan,
                want80G: Boolean(want80G),
            });
            const resp = orderRes?.data ?? orderRes;
            if (!resp?.order?.id) throw new Error(resp?.message || "Could not create order.");

            const rp = new window.Razorpay({
                key: resp.keyId || import.meta.env.VITE_RAZORPAY_KEY_ID,
                amount: resp.order.amount,
                currency: resp.order.currency || "INR",
                name: "Sewaam Foundation",
                description: campaign.title,
                image: `${window.location.origin}/images/sewaam-logo.png`,
                order_id: resp.order.id,
                prefill: { name: fullName.trim(), email: email.trim(), contact: phone.trim() },
                theme: { color: "#15803d" },
                handler: async (rzpResp) => {
                    try {
                        await verifyPayment({
                            razorpay_order_id: rzpResp.razorpay_order_id,
                            razorpay_payment_id: rzpResp.razorpay_payment_id,
                            razorpay_signature: rzpResp.razorpay_signature,
                        });
                        const toastData = {
                            name: fullName.trim(),
                            email: email.trim(),
                            phone: phone.trim(),
                            amount,
                            campaign: campaign.title,
                            campaignId: campaign._id || id,
                            transactionId: rzpResp.razorpay_payment_id || `SWM-${Date.now().toString().slice(-6)}`,
                            createdAt: new Date().toISOString(),
                            date: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "2-digit", year: "numeric" }),
                            want80G: Boolean(want80G),
                            panNumber: want80G ? panNumber.trim().toUpperCase() : "",
                            receiptNo: "SWM-" + Math.random().toString(36).substring(2, 8).toUpperCase() + Math.random().toString(36).substring(2, 6).toUpperCase(),
                        };
                        try {
                            localStorage.setItem("sewaam_last_donation", JSON.stringify(toastData));
                            recordLocalDonation(toastData);
                            window.dispatchEvent(new CustomEvent("sewaam_donation_made", { detail: toastData }));
                        } catch (_) { }
                        navigate("/donation-success");
                    } catch {
                        setPayError("Payment verified but confirmation failed.");
                    } finally {
                        setPaying(false);
                    }
                },
                modal: { ondismiss: () => setPaying(false) },
            });
            rp.on("payment.failed", (r) => {
                setPayError(r?.error?.description || "Payment failed.");
                setPaying(false);
            });
            rp.open();
        } catch (err) {
            const msg = err?.response?.data?.message || err?.message || "Could not start payment.";
            setPayError(
                msg === "Failed to fetch"
                    ? "Could not connect to the payment server. Please ensure the backend is running."
                    : msg
            );
            setPaying(false);
        }
    };

    if (loading) return <div className="cd-page"><div className="cd-spinner" aria-label="Loading…" /></div>;
    if (!campaign) {
        return (
            <div className="cd-page">
                <div className="cd-not-found">
                    <h2>Campaign not found</h2>
                    <Link to="/campaigns" className="cd-back-link">← Back to Campaigns</Link>
                </div>
            </div>
        );
    }

    const images = Array.isArray(campaign.gallery) && campaign.gallery.length > 0 ? campaign.gallery : campaign.image ? [campaign.image] : [];
    const campaignVideo = typeof campaign.videoUrl === "string" ? campaign.videoUrl.trim() : "";
    const youtubeId = campaignVideo ? getYouTubeId(campaignVideo) : null;
    const youtubeEmbed = youtubeId ? `https://www.youtube.com/embed/${youtubeId}?autoplay=1&rel=0` : null;
    const target = Number(campaign.targetAmount) || 0;
    const raised = Number(campaign.raisedAmount) || 0;
    const donors = campaign.donorsCount || Math.max(leaderDonors.length, raised > 0 ? Math.max(1, Math.round(raised / 1250)) : 0);
    const pct = target > 0 ? Math.min(100, Math.round((raised / target) * 100)) : 0;
    const tiers = (campaign.donationTiers && campaign.donationTiers.length > 0) ? campaign.donationTiers : DEFAULT_TIERS;
    const stickyPresets = tiers.slice(0, 4).map((t) => t.amount);
    const activeTierHint = tiers.find((t) => Number(t.amount) === Number(amount))?.label;

    const sortedLeaderboard = [...leaderDonors]
        .sort((a, b) =>
            leaderTab === "top"
                ? Number(b.amount) - Number(a.amount)
                : new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
        )
        .slice(0, 5);

    return (
        <div className="cd-page">
            <div className="cd-container">

                {/* Breadcrumb */}
                <nav className="cd-breadcrumb">
                    <Link to="/campaigns">Campaigns</Link>
                    <span> › </span>
                    <span>{campaign.title}</span>
                </nav>

                {/* Main Two-Column Grid */}
                <div className="cd-grid">

                    {/* ── LEFT MAIN CARD ── */}
                    <div className="cd-left">
                        <div className="cd-main-card">

                            {/* Image / Video Hero */}
                            <div
                                className={`cd-img-wrap${campaignVideo ? " has-video" : ""}`}
                                onClick={campaignVideo && images.length <= 1 ? () => setVideoModalOpen(true) : undefined}
                            >
                                {images.length > 0 ? (
                                    <div className="cd-slider-track" style={{ transform: `translateX(-${imgIndex * 100}%)` }}>
                                        {images.map((src, i) => (
                                            <img key={i} src={src} alt={`${campaign.title} ${i + 1}`} className="cd-slide-img" />
                                        ))}
                                    </div>
                                ) : campaignVideo ? (
                                    youtubeId ? (
                                        <img
                                            src={`https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`}
                                            alt={campaign.title}
                                            className="cd-slide-img"
                                        />
                                    ) : (
                                        <video
                                            src={campaignVideo}
                                            muted
                                            playsInline
                                            preload="metadata"
                                            className="cd-slide-img"
                                        />
                                    )
                                ) : (
                                    <div className="cd-img-placeholder" aria-hidden="true">
                                        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#15803d" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                                        </svg>
                                    </div>
                                )}
                                {images.length > 1 && (
                                    <button className="cd-arrow cd-arrow--prev" onClick={() => setImgIndex((i) => (i === 0 ? images.length - 1 : i - 1))} aria-label="Previous">
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6" /></svg>
                                    </button>
                                )}
                                {images.length > 1 && (
                                    <button className="cd-arrow cd-arrow--next" onClick={() => setImgIndex((i) => (i === images.length - 1 ? 0 : i + 1))} aria-label="Next">
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6" /></svg>
                                    </button>
                                )}
                                {images.length > 1 && (
                                    <div className="cd-dots">
                                        {images.map((_, i) => (
                                            <button key={i} className={`cd-dot${i === imgIndex ? " active" : ""}`} onClick={() => setImgIndex(i)} aria-label={`Slide ${i + 1}`} />
                                        ))}
                                    </div>
                                )}
                                {campaignVideo && (
                                    <button
                                        type="button"
                                        className="cd-video-trigger"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setVideoModalOpen(true);
                                        }}
                                        aria-label="Play campaign video"
                                        title="Play campaign video"
                                    >
                                        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                            <polygon points="7 4 20 12 7 20 7 4" />
                                        </svg>
                                    </button>
                                )}
                            </div>

                            {/* Card Inner Body Below Image */}
                            <div className="cd-main-body">

                                {/* Badges Row */}
                                <div className="cd-badges-row">
                                    {campaign.category && (
                                        <span className="cd-cat-pill">{campaign.category}</span>
                                    )}
                                    {(campaign.hasTaxBenefit !== false) && (
                                        <span className="cd-tax-pill">
                                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                                <polyline points="14 2 14 8 20 8" />
                                                <line x1="9" y1="15" x2="15" y2="15" />
                                            </svg>
                                            <span>80G Tax Exemption Available</span>
                                        </span>
                                    )}
                                </div>

                                {/* Title */}
                                <h1 className="cd-title">{campaign.title}</h1>

                                {/* Floating Percentage Bubble Progress Bar */}
                                <div className="cd-progress-section">
                                    <div className="cd-progress-track-outer">
                                        <div
                                            className="cd-progress-fill-outer"
                                            style={{ width: `${Math.max(pct, 3)}%` }}
                                        >
                                            <span className="cd-pct-bubble">{pct}%</span>
                                            <span className="cd-progress-thumb" />
                                        </div>
                                    </div>
                                </div>

                                {/* 3-Column Raised / Goal / Donors Strip */}
                                <div className="cd-stats-strip">
                                    <div className="cd-stat-cell">
                                        <span className="cd-stat-val">₹{raised.toLocaleString("en-IN")}</span>
                                        <span className="cd-stat-lbl">Raised</span>
                                    </div>
                                    <div className="cd-stat-cell cd-stat-cell--center">
                                        <span className="cd-stat-val">₹{target.toLocaleString("en-IN")}</span>
                                        <span className="cd-stat-lbl">Goal</span>
                                    </div>
                                    <div className="cd-stat-cell cd-stat-cell--right">
                                        <span className="cd-stat-donors">
                                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                                                <circle cx="9" cy="7" r="4" />
                                                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                                                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                                            </svg>
                                            <strong>{donors}</strong>
                                        </span>
                                        <span className="cd-stat-lbl">Donors</span>
                                    </div>
                                </div>

                                {/* Give Once / Monthly Toggle Row */}
                                <div className="cd-donate-section" ref={checkoutFormRef}>
                                    <div className="cd-frequency-row">
                                        <div className="cd-give-once-banner">
                                            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                                            </svg>
                                            <span>Give Once</span>
                                        </div>
                                        <Link to="/monthly-giving" className="cd-monthly-chip">
                                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                                <polyline points="23 4 23 10 17 10" />
                                                <polyline points="1 20 1 14 7 14" />
                                                <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
                                            </svg>
                                            <span>Monthly</span>
                                            <span className="cd-monthly-badge">Give Monthly</span>
                                        </Link>
                                    </div>

                                    {/* Custom Amount Box (Top, Dashed Border) */}
                                    <div className="cd-custom-amt-wrap">
                                        <label htmlFor="cd-custom-amount" className="cd-custom-amt-label">
                                            ENTER CUSTOM AMOUNT
                                        </label>
                                        <div className="cd-custom-amt-box">
                                            <span className="cd-custom-amt-icon">₹</span>
                                            <input
                                                id="cd-custom-amount"
                                                type="number"
                                                min="1"
                                                value={amountInput}
                                                onChange={handleAmtChange}
                                                onBlur={handleAmtBlur}
                                                className="cd-custom-amt-input"
                                            />
                                        </div>
                                    </div>

                                    <div className="cd-section-divider" />

                                    {/* Preset Tiers Grid */}
                                    <div className="cd-left-tiers">
                                        <p className="cd-left-tiers-label">OR CHOOSE A PRESET AMOUNT</p>
                                        <div className="cd-tiers-grid">
                                            {tiers.map((tier) => {
                                                const isActive = Number(amount) === Number(tier.amount);
                                                return (
                                                    <button
                                                        key={tier.amount}
                                                        type="button"
                                                        className={`cd-tier-box${isActive ? " active" : ""}${tier.popular ? " popular" : ""}`}
                                                        onClick={() => selectPreset(tier.amount)}
                                                    >
                                                        {tier.popular && <span className="cd-tier-popular-badge">POPULAR</span>}
                                                        <span className="cd-tier-amount">₹{Number(tier.amount).toLocaleString("en-IN")}</span>
                                                        {tier.label && <span className="cd-tier-label">{tier.label}</span>}
                                                    </button>
                                                );
                                            })}
                                        </div>

                                        {activeTierHint && (
                                            <div className="cd-impact-callout">
                                                <strong>₹{Number(amount).toLocaleString("en-IN")}</strong>{" "}
                                                <span>{activeTierHint.toLowerCase()}</span>
                                            </div>
                                        )}
                                    </div>

                                    {/* Donor Details & Razorpay Pay Form */}
                                    <form onSubmit={handlePay} noValidate className="cd-checkout-form">
                                        <div className="cd-checkout-grid cd-checkout-grid--three">
                                            <input
                                                ref={nameInputRef}
                                                type="text"
                                                placeholder="Your full name *"
                                                value={fullName}
                                                onChange={(e) => setFullName(e.target.value)}
                                                className="cd-field"
                                                required
                                            />
                                            <input
                                                type="email"
                                                placeholder="Email address *"
                                                value={email}
                                                onChange={(e) => setEmail(e.target.value)}
                                                className="cd-field"
                                                required
                                            />
                                            <input
                                                type="tel"
                                                placeholder="10-digit mobile *"
                                                value={phone}
                                                inputMode="numeric"
                                                className="cd-field"
                                                required
                                                onChange={(e) => {
                                                    let v = e.target.value.replace(/\D/g, "");
                                                    if (v.startsWith("91") && v.length > 10) v = v.slice(2);
                                                    if (v.startsWith("0")) v = v.slice(1);
                                                    setPhone(v.slice(0, 10));
                                                }}
                                            />
                                        </div>

                                        {/* 80G Toggle Row */}
                                        <label className="cd-80g-toggle">
                                            <input
                                                type="checkbox"
                                                checked={want80G}
                                                onChange={(e) => {
                                                    setWant80G(e.target.checked);
                                                    if (!e.target.checked) setPanNumber("");
                                                }}
                                                className="cd-80g-checkbox-input"
                                            />
                                            <span className={`cd-80g-circle${want80G ? " checked" : ""}`} aria-hidden="true">
                                                {want80G && (
                                                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                                        <polyline points="20 6 9 17 4 12" />
                                                    </svg>
                                                )}
                                            </span>
                                            <span className="cd-80g-text">I Want An 80G Tax Exemption Receipt</span>
                                        </label>

                                        {want80G && (
                                            <div className="cd-pan-reveal">
                                                <input
                                                    type="text"
                                                    placeholder="ENTER PAN NUMBER (REQUIRED FOR 80G) *"
                                                    value={panNumber}
                                                    maxLength={10}
                                                    className="cd-pan-input"
                                                    onChange={(e) => setPanNumber(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10))}
                                                    required
                                                />
                                            </div>
                                        )}

                                        {payError && <div className="cd-pay-error" role="alert">{payError}</div>}

                                        <button type="submit" className="cd-pay-btn" disabled={paying}>
                                            {paying ? "Processing…" : `₹ ${Number(amount).toLocaleString("en-IN")} — Donate Now →`}
                                        </button>
                                    </form>
                                </div>

                                {/* Story / Budget / FAQs Tabs */}
                                <div className="cd-tabs">
                                    <button className={`cd-tab${activeTab === "Story" ? " active" : ""}`} onClick={() => setActiveTab("Story")}>Story</button>
                                    <button className={`cd-tab${activeTab === "Budget" ? " active" : ""}`} onClick={() => setActiveTab("Budget")}>Budget</button>
                                    <button className={`cd-tab${activeTab === "FAQs" ? " active" : ""}`} onClick={() => setActiveTab("FAQs")}>FAQs</button>
                                    <a href={`https://wa.me/?text=${encodeURIComponent(campaign.title + " " + window.location.href)}`} target="_blank" rel="noopener noreferrer" className="cd-tab-share">Share ↗</a>
                                </div>

                                <div className="cd-tab-body">
                                    {activeTab === "Story" && <div className="cd-about">{renderMarkdown(campaign.description)}</div>}

                                    {activeTab === "Budget" && (
                                        <div className="cd-budget">
                                            {Array.isArray(campaign.budget) && campaign.budget.length > 0 ? (
                                                <table className="cd-budget-table">
                                                    <thead><tr><th>Item</th><th>Amount</th></tr></thead>
                                                    <tbody>
                                                        {campaign.budget.map((b, i) => (
                                                            <tr key={i}><td>{b.item}</td><td>₹{Number(b.amount).toLocaleString("en-IN")}</td></tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            ) : <p className="cd-empty">No budget breakdown available.</p>}
                                        </div>
                                    )}

                                    {activeTab === "FAQs" && (
                                        <div className="cd-faqs">
                                            {Array.isArray(campaign.faqs) && campaign.faqs.length > 0
                                                ? campaign.faqs.map((f, i) => <div key={i} className="cd-faq-item"><h4>{f.q}</h4><p>{f.a}</p></div>)
                                                : <p className="cd-empty">No FAQs yet.</p>}
                                        </div>
                                    )}
                                </div>

                            </div>
                        </div>
                    </div>

                    {/* ── RIGHT SIDEBAR: Donor Leaderboard + Cause Categories ── */}
                    <aside className="cd-right">

                        {/* Donor Leaderboard Card */}
                        <div className="cd-leaderboard">
                            <div className="cd-lb-header">
                                <span className="cd-lb-trophy" aria-hidden="true">
                                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#e09510" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
                                        <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
                                        <path d="M4 22h16" />
                                        <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
                                        <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
                                        <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
                                    </svg>
                                </span>
                                <h3 className="cd-lb-title">Donor Leaderboard</h3>
                            </div>
                            <hr className="cd-lb-divider" />
                            <div className="cd-lb-tabs">
                                <button
                                    type="button"
                                    className={`cd-lb-tab${leaderTab === "top" ? " active" : ""}`}
                                    onClick={() => setLeaderTab("top")}
                                >
                                    Top Donors
                                </button>
                                <button
                                    type="button"
                                    className={`cd-lb-tab${leaderTab === "recent" ? " active" : ""}`}
                                    onClick={() => setLeaderTab("recent")}
                                >
                                    Recent Donors
                                </button>
                            </div>
                            {sortedLeaderboard.length === 0 ? (
                                <p className="cd-lb-empty">Be the first to donate to this cause!</p>
                            ) : (
                                <ul className="cd-lb-list">
                                    {sortedLeaderboard.map((d, i) => (
                                        <li key={i} className="cd-lb-row">
                                            <span className={`cd-lb-rank cd-lb-rank--${i + 1}`}>#{i + 1}</span>
                                            <div className="cd-lb-info">
                                                <span className="cd-lb-name">{d.donorName || "Anonymous"}</span>
                                                <span className="cd-lb-date">{formatDonorTimestamp(d.createdAt)}</span>
                                            </div>
                                            <span className="cd-lb-amount">₹{Number(d.amount).toLocaleString("en-IN")}</span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>

                        {/* Cause Categories Card */}
                        {categories.length > 0 && (
                            <div className="cd-categories-card">
                                <h3 className="cd-categories-title">Cause Categories</h3>
                                <hr className="cd-lb-divider" />
                                <ul className="cd-categories-list">
                                    {categories.map(([catName, count]) => (
                                        <li key={catName}>
                                            <Link
                                                to={`/campaigns?category=${encodeURIComponent(catName)}`}
                                                className={`cd-category-link${campaign.category === catName ? " active" : ""}`}
                                            >
                                                <span className="cd-category-arrow">→</span>
                                                <span>{catName} ({count})</span>
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {/* Trust Badges Card */}
                        <div className="cd-trust-bar">
                            <div className="cd-trust-item">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>
                                <span>GOVT. REGISTERED</span>
                            </div>
                            <div className="cd-trust-item">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2" /><line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" /></svg>
                                <span>80G TAX BENEFITS</span>
                            </div>
                            <div className="cd-trust-item">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
                                <span>100% SECURE</span>
                            </div>
                        </div>

                    </aside>
                </div>
            </div>

            {/* ── FLOATING STICKY BOTTOM QUICK-DONATE BAR ── */}
            <div className="cd-floating-bar" role="region" aria-label="Quick Donate Bar">
                <div className="cd-floating-presets">
                    {stickyPresets.map((preset) => (
                        <button
                            key={preset}
                            type="button"
                            className={`cd-floating-pill${Number(amount) === Number(preset) ? " active" : ""}`}
                            onClick={() => selectPreset(preset)}
                        >
                            ₹{Number(preset).toLocaleString("en-IN")}
                        </button>
                    ))}
                </div>

                <div className="cd-floating-input-wrap">
                    <span>₹</span>
                    <input
                        type="number"
                        min="1"
                        value={amountInput}
                        onChange={handleAmtChange}
                        onBlur={handleAmtBlur}
                        aria-label="Quick donate amount"
                        className="cd-floating-input"
                    />
                </div>

                <button
                    type="button"
                    className="cd-floating-donate-btn"
                    onClick={handleQuickDonateClick}
                    disabled={paying}
                >
                    {paying ? "Processing…" : "Donate Now"}
                </button>
            </div>

            {/* ── CAMPAIGN VIDEO LIGHTBOX MODAL ── */}
            {videoModalOpen && campaignVideo && (
                <div
                    className="cd-video-modal-backdrop"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Campaign video"
                    onClick={() => setVideoModalOpen(false)}
                >
                    <button
                        type="button"
                        className="cd-video-modal-close"
                        onClick={() => setVideoModalOpen(false)}
                        aria-label="Close campaign video"
                    >
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="18" y1="6" x2="6" y2="18" />
                            <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                    </button>

                    <div className="cd-video-modal-inner" onClick={(e) => e.stopPropagation()}>
                        <div className="cd-video-modal-box">
                            {youtubeEmbed ? (
                                <iframe
                                    src={youtubeEmbed}
                                    title={`${campaign.title} campaign video`}
                                    className="cd-video-modal-player"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                />
                            ) : (
                                <video
                                    src={campaignVideo}
                                    poster={campaign.image || undefined}
                                    controls
                                    autoPlay
                                    playsInline
                                    className="cd-video-modal-player"
                                />
                            )}
                        </div>
                        <p className="cd-video-modal-caption">Campaign video</p>
                    </div>
                </div>
            )}
        </div>
    );
}
