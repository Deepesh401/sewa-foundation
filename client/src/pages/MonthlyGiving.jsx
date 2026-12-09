import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getCampaigns, createOrder, verifyPayment, recordLocalDonation } from "../services/api";
import CtaBanner from "../components/CtaBanner";
import "./MonthlyGiving.css";

const PRESET_AMOUNTS = [500, 1000, 2000, 5000];

const sampleCampaigns = [
    { _id: "elders-shelter",   title: "Meals for Elders & Hungry Families" },
    { _id: "animal-rescue",    title: "Rescue & Care for Stray Animals" },
    { _id: "child-education",  title: "Support Child Education" },
    { _id: "community-dev",    title: "Strengthen Communities" },
];

const pillars = [
    { icon: "🍲", label: "Feed the\nHungry" },
    { icon: "🐾", label: "Rescue &\nCare for Animals" },
    { icon: "🎓", label: "Support\nChild Education" },
    { icon: "🤝", label: "Strengthen\nCommunities" },
];

const WHY_DONATE_CARDS = [
    {
        title: "80G Tax Benefits",
        icon: (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2l2.4 2.4 3.4-.5.5 3.4L21 9.6l-1.5 3 1.5 3-2.7 2.3-.5 3.4-3.4-.5L12 22l-2.4-2.4-3.4.5-.5-3.4L3 14.4l1.5-3L3 8.4l2.7-2.3.5-3.4 3.4.5L12 2z" />
                <polyline points="9 12 11 14 15 10" />
            </svg>
        ),
    },
    {
        title: "Secure Payment Gateways",
        icon: (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="4" y="11" width="16" height="10" rx="2" />
                <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                <circle cx="12" cy="16" r="1" fill="currentColor" />
            </svg>
        ),
    },
    {
        title: "Regular Donor Updates",
        icon: (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
        ),
    },
    {
        title: "Verified NGO Transparency",
        icon: (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="3" y1="21" x2="21" y2="21" />
                <line x1="3" y1="10" x2="21" y2="10" />
                <polyline points="5 6 12 3 19 6" />
                <line x1="6" y1="10" x2="6" y2="21" />
                <line x1="12" y1="10" x2="12" y2="21" />
                <line x1="18" y1="10" x2="18" y2="21" />
            </svg>
        ),
    },
];

export default function MonthlyGiving() {
    const navigate = useNavigate();
    const [campaigns, setCampaigns]           = useState([]);
    const [selectedCampaign, setSelectedCampaign] = useState(null);
    const [dropdownOpen, setDropdownOpen]     = useState(false);
    const [amount, setAmount]                 = useState(1000);
    const [customAmount, setCustomAmount]     = useState("");
    const [form, setForm]                     = useState({ name: "", email: "", phone: "" });
    const [want80G, setWant80G]               = useState(false);
    const [panNumber, setPanNumber]           = useState("");
    const [authorized, setAuthorized]         = useState(false);
    const [loading, setLoading]               = useState(false);
    const [error, setError]                   = useState("");

    useEffect(() => {
        getCampaigns()
            .then((d) => {
                const list = d?.campaigns || [];
                const final = list.length > 0 ? list : sampleCampaigns;
                setCampaigns(final);
                setSelectedCampaign(final[0]);
            })
            .catch(() => {
                setCampaigns(sampleCampaigns);
                setSelectedCampaign(sampleCampaigns[0]);
            });
    }, []);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handler = (e) => {
            if (!e.target.closest(".mg-dropdown-wrap")) setDropdownOpen(false);
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    const finalAmount = customAmount ? parseInt(customAmount) || 0 : amount;

    const handleAmountSelect = (val) => {
        setAmount(val);
        setCustomAmount("");
    };

    const handleCustomChange = (e) => {
        const val = e.target.value.replace(/\D/g, "");
        setCustomAmount(val);
        setAmount(0);
    };

    const handleFormChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!finalAmount || finalAmount < 10)               return setError("Minimum donation amount is ₹10.");
        if (!form.name.trim())                              return setError("Please enter your full name.");
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return setError("Please enter a valid email.");
        if (!/^[6-9]\d{9}$/.test(form.phone))              return setError("Please enter a valid 10-digit mobile number.");
        if (want80G && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(panNumber.trim().toUpperCase())) {
            return setError("Please enter a valid 10-character PAN number (e.g. ABCDE1234F) for your 80G certificate.");
        }
        if (!authorized)                                    return setError("Please authorise the monthly mandate.");
        if (!window.Razorpay)                               return setError("Payment gateway not loaded. Please refresh.");

        setLoading(true);
        try {
            const cleanPan = want80G ? panNumber.trim().toUpperCase() : "";
            const orderRes = await createOrder({
                amount: finalAmount,
                campaignId: selectedCampaign._id,
                message: selectedCampaign.title,
                donorName: form.name.trim(),
                email: form.email.trim(),
                phone: form.phone.trim(),
                isMonthly: true,
                want80G: Boolean(want80G),
                panNumber: cleanPan,
            });

            const resp = orderRes?.data ?? orderRes;
            if (!resp?.order?.id) throw new Error(resp?.message || "Could not create order.");

            const rp = new window.Razorpay({
                key: resp.keyId || import.meta.env.VITE_RAZORPAY_KEY_ID,
                amount: resp.order.amount,
                currency: resp.order.currency || "INR",
                name: "Sewaam Foundation",
                description: `Monthly: ${selectedCampaign.title}`,
                image: `${window.location.origin}/images/sewaam-logo.png`,
                order_id: resp.order.id,
                prefill: { name: form.name.trim(), email: form.email.trim(), contact: form.phone.trim() },
                theme: { color: "#15803d" },
                handler: async (rzpResp) => {
                    try {
                        await verifyPayment({
                            razorpay_order_id: rzpResp.razorpay_order_id,
                            razorpay_payment_id: rzpResp.razorpay_payment_id,
                            razorpay_signature: rzpResp.razorpay_signature,
                        });
                        const toastData = {
                            name: form.name.trim(),
                            email: form.email.trim(),
                            phone: form.phone.trim(),
                            amount: finalAmount,
                            campaign: selectedCampaign.title,
                            campaignId: selectedCampaign._id,
                            transactionId: rzpResp.razorpay_payment_id || `SWM-${Date.now().toString().slice(-6)}`,
                            createdAt: new Date().toISOString(),
                            date: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "2-digit", year: "numeric" }),
                            want80G: Boolean(want80G),
                            panNumber: cleanPan,
                            receiptNo: "SWM-" + Math.random().toString(36).substring(2, 8).toUpperCase() + Math.random().toString(36).substring(2, 6).toUpperCase(),
                        };
                        try {
                            localStorage.setItem("sewaam_last_donation", JSON.stringify(toastData));
                            recordLocalDonation(toastData);
                        } catch (_) {}
                        navigate("/donation-success");
                    } catch {
                        setError("Payment verified but confirmation failed. Contact support.");
                    } finally { setLoading(false); }
                },
                modal: { ondismiss: () => setLoading(false) },
            });
            rp.on("payment.failed", (r) => {
                setError(r?.error?.description || "Payment failed. Please try again.");
                setLoading(false);
            });
            rp.open();
        } catch (err) {
            setError(err?.message || "Could not start payment.");
            setLoading(false);
        }
    };

    return (
        <div className="mg-page">

            {/* ══ HERO + FORM ══ */}
            <section className="mg-hero-section">

                {/* ── LEFT ── */}
                <div className="mg-hero-left">

                    {/* Eyebrow sticker badge */}
                    <div className="mg-hero-eyebrow-badge">
                        <img
                            src="/images/sewaam_foundation_logo_dark_text_transparent.png"
                            alt="Sewaam Foundation"
                            className="mg-sticker-img"
                        />
                    </div>

                    {/* Big image-clipped text */}
                    <h1 className="mg-clip-heading">
                        Give Once.<br />
                        Change Lives<br />
                        Every Month.
                    </h1>

                    <p className="mg-hero-sub">
                        A small recurring gift creates more impact than a large one-time donation. Join our growing community of monthly donors who are quietly changing India — ₹100 at a time.
                    </p>

                    {/* Trust pills */}
                    <div className="mg-trust-pills">
                        <span className="mg-trust-pill">
                            <span className="mg-pill-icon">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>
                                </svg>
                            </span>
                            Pause Anytime
                        </span>
                        <span className="mg-trust-pill">
                            <span className="mg-pill-icon">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <circle cx="12" cy="8" r="6"/>
                                    <path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"/>
                                </svg>
                            </span>
                            Annual 80G Certificate
                        </span>
                        <span className="mg-trust-pill">
                            <span className="mg-pill-icon">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <ellipse cx="12" cy="6" rx="8" ry="3"/>
                                    <path d="M4 6v4c0 1.657 3.582 3 8 3s8-1.343 8-3V6"/>
                                    <path d="M4 10v4c0 1.657 3.582 3 8 3s8-1.343 8-3v-4"/>
                                </svg>
                            </span>
                            Zero Hidden Fees
                        </span>
                    </div>
                </div>

                {/* ── RIGHT: Form Card ── */}
                <div className="mg-form-card">
                    <h2 className="mg-form-card-title">Become a Monthly Giver</h2>
                    <p className="mg-form-card-sub">Choose a cause and make a lasting difference, one month at a time.</p>

                    <form onSubmit={handleSubmit} className="mg-form" noValidate>

                        {/* Amount */}
                        <div className="mg-field">
                            <label className="mg-label">Choose Your Monthly Amount</label>
                            <p className="mg-amount-hint">Select an amount or enter your own. Minimum ₹10.</p>
                            <div className="mg-amount-grid">
                                {PRESET_AMOUNTS.map((val) => (
                                    <button
                                        key={val}
                                        type="button"
                                        className={`mg-amount-btn ${amount === val && !customAmount ? "active" : ""}`}
                                        onClick={() => handleAmountSelect(val)}
                                    >
                                        {val === 1000 && <span className="mg-most-impactful">MOST IMPACTFUL</span>}
                                        ₹{val.toLocaleString("en-IN")}
                                    </button>
                                ))}
                            </div>
                            <div className="mg-custom-wrap">
                                <span className="mg-rupee">₹</span>
                                <input
                                    type="text"
                                    className="mg-custom-input"
                                    placeholder="Enter custom amount"
                                    value={customAmount}
                                    onChange={handleCustomChange}
                                />
                            </div>
                        </div>

                        {/* Name + Email */}
                        <div className="mg-row">
                            <div className="mg-field">
                                <label className="mg-label">Full Name <span className="mg-required">*</span></label>
                                <input type="text" name="name" className="mg-input" placeholder="Enter full name" value={form.name} onChange={handleFormChange} />
                            </div>
                            <div className="mg-field">
                                <label className="mg-label">Email ID <span className="mg-required">*</span></label>
                                <input type="email" name="email" className="mg-input" placeholder="Enter email address" value={form.email} onChange={handleFormChange} />
                            </div>
                        </div>

                        {/* Phone */}
                        <div className="mg-field">
                            <label className="mg-label">Mobile Number <span className="mg-required">*</span></label>
                            <input type="tel" name="phone" className="mg-input" placeholder="Enter 10 digit mobile number" maxLength={10} value={form.phone} onChange={handleFormChange} />
                        </div>

                        {/* 80G Certificate Toggle */}
                        <div className="mg-80g-wrap">
                            <label className="mg-80g-toggle">
                                <input
                                    type="checkbox"
                                    checked={want80G}
                                    onChange={(e) => {
                                        setWant80G(e.target.checked);
                                        if (!e.target.checked) setPanNumber("");
                                    }}
                                    className="mg-80g-checkbox-input"
                                />
                                <span className={`mg-80g-circle${want80G ? " checked" : ""}`} aria-hidden="true">
                                    {want80G && (
                                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                            <polyline points="20 6 9 17 4 12" />
                                        </svg>
                                    )}
                                </span>
                                <span className="mg-80g-text">I Want An 80G Tax Exemption Certificate</span>
                            </label>

                            {want80G && (
                                <div className="mg-pan-reveal">
                                    <input
                                        type="text"
                                        placeholder="ENTER PAN NUMBER (REQUIRED FOR 80G) *"
                                        value={panNumber}
                                        maxLength={10}
                                        className="mg-pan-input"
                                        onChange={(e) => setPanNumber(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10))}
                                    />
                                </div>
                            )}
                        </div>

                        {/* Authorise */}
                        <label className="mg-authorize">
                            <input type="checkbox" checked={authorized} onChange={(e) => setAuthorized(e.target.checked)} className="mg-checkbox" />
                            <span>I Authorise The Selected Amount As A Recurring Monthly Mandate Until Cancellation.</span>
                        </label>

                        {error && <p className="mg-error">{error}</p>}

                        <button type="submit" className="mg-submit-btn" disabled={loading}>
                            {loading ? "Processing…" : `Donate ₹${(finalAmount || 0).toLocaleString("en-IN")} Monthly`}
                            {!loading && <span>→</span>}
                        </button>

                        <p className="mg-secure-note">🔒 Secure monthly payment powered by Razorpay</p>
                    </form>
                </div>
            </section>

            {/* ══ WHY DONATE TO SEWAAM FOUNDATION ══ */}
            <section className="mg-why-donate-section">
                <div className="mg-container">
                    <h2 className="mg-why-donate-title">Why Donate to Sewaam Foundation</h2>
                    <div className="mg-why-donate-grid">
                        {WHY_DONATE_CARDS.map((card) => (
                            <div key={card.title} className="mg-why-donate-card">
                                <div className="mg-wd-halo" aria-hidden="true">
                                    <div className="mg-wd-circle">{card.icon}</div>
                                </div>
                                <h3 className="mg-wd-label">{card.title}</h3>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ══ CTA BANNER ══ */}
            <CtaBanner />

        </div>
    );
}
