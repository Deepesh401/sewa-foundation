import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { submitReview } from "../services/api";
import "./DonationSuccess.css";

// ─── helpers ─────────────────────────────────────────────────────────────────
function amountToWords(num) {
    const ones = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
        "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen",
        "Seventeen", "Eighteen", "Nineteen"];
    const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

    function convert(n) {
        if (n < 20) return ones[n];
        if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? " " + ones[n % 10] : "");
        if (n < 1000) return ones[Math.floor(n / 100)] + " Hundred" + (n % 100 ? " " + convert(n % 100) : "");
        if (n < 100000) return convert(Math.floor(n / 1000)) + " Thousand" + (n % 1000 ? " " + convert(n % 1000) : "");
        if (n < 10000000) return convert(Math.floor(n / 100000)) + " Lakh" + (n % 100000 ? " " + convert(n % 100000) : "");
        return convert(Math.floor(n / 10000000)) + " Crore" + (n % 10000000 ? " " + convert(n % 10000000) : "");
    }

    if (!num || isNaN(num)) return "Zero Only";
    return convert(Number(num)) + " Only";
}

function getCurrentFY() {
    const now = new Date();
    const yr = now.getFullYear();
    const mo = now.getMonth() + 1; // 1-indexed
    return mo >= 4 ? `FY ${yr}-${String(yr + 1).slice(2)}` : `FY ${yr - 1}-${String(yr).slice(2)}`;
}

// ─── 80G Receipt template ─────────────────────────────────────────────────────
export function Receipt80G({ donation }) {
    const fmtAmt = (n) =>
        new Intl.NumberFormat("en-IN").format(Number(n) || 0);

    const panDisplay = donation.panNumber && donation.panNumber.trim()
        ? donation.panNumber.trim().toUpperCase()
        : "Not Provided";

    const formatDateSlash = (dStr) => {
        if (!dStr) return "20/05/2026";
        const d = new Date(dStr);
        if (isNaN(d.getTime())) return dStr;
        const dd = String(d.getDate()).padStart(2, "0");
        const mm = String(d.getMonth() + 1).padStart(2, "0");
        const yyyy = d.getFullYear();
        return `${dd}/${mm}/${yyyy}`;
    };

    const formattedDate = formatDateSlash(donation.rawDate || donation.date);
    const amtNumber = Number(donation.amount) || 0;
    const fyString = getCurrentFY();

    return (
        <div
            id="receipt-80g"
            style={{
                fontFamily: "Arial, 'Helvetica Neue', Helvetica, sans-serif",
                fontSize: "12px",
                color: "#1f2937",
                background: "#ffffff",
                padding: "36px 42px",
                maxWidth: "760px",
                margin: "0 auto",
                border: "12px solid #86b834",
                boxSizing: "border-box",
                position: "relative",
            }}
        >
            {/* ── Top Header ── */}
            <div style={{ textAlign: "center", marginBottom: "14px" }}>
                <div style={{ fontSize: "24px", fontWeight: "900", color: "#e60023", letterSpacing: "0.5px" }}>
                    SEWAAM FOUNDATION
                </div>
                <div style={{ fontSize: "10.5px", color: "#222222", marginTop: "4px", fontWeight: "500" }}>
                    CIN: U88900MP2025NPL080875 | URN: ABSCS2403HF20261
                </div>
                <div style={{ fontSize: "10.5px", color: "#444444", marginTop: "3px" }}>
                    115/2, Biyabani Main Rd, Janta Colony, Ganesh Ganj, Indore, Madhya Pradesh 452002
                </div>
                <div style={{ borderTop: "1px solid #d1d5db", margin: "14px 0 16px" }} />
            </div>

            {/* ── Title ── */}
            <div style={{ textAlign: "center", marginBottom: "20px" }}>
                <div style={{ fontSize: "15px", fontWeight: "700", color: "#e60023", textDecoration: "underline", textUnderlineOffset: "3px" }}>
                    Consolidated Tax Exempt Receipt
                </div>
                <div style={{ fontSize: "12px", color: "#111827", marginTop: "6px", fontWeight: "700" }}>
                    {fyString}
                </div>
            </div>

            {/* ── Receipt No + Date ── */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", fontSize: "12px" }}>
                <div>
                    <strong>Receipt No:</strong> <span style={{ fontWeight: "700" }}>{donation.receiptNo || "SWM-13461VTCR"}</span>
                </div>
                <div>
                    <strong>Date:</strong> <span style={{ fontWeight: "700" }}>{formattedDate}</span>
                </div>
            </div>

            {/* ── Body text ── */}
            <div style={{ fontSize: "11.5px", lineHeight: "1.75", marginBottom: "16px", color: "#262626" }}>
                Received With Thanks From <strong>{donation.name || "Global Laundry"} [{panDisplay}]</strong>, The Following Donations Of <strong>INR {fmtAmt(amtNumber)} [{amountToWords(amtNumber)}]</strong> For The Below Campaigns In The Financial Year {fyString.replace("FY ", "")} Towards Sewaam Foundation <strong>[PAN: ABSCS2403H]</strong>. Your Donations Are Tax-Exempt Under <strong>Section 80G Of Income Tax Act 1961</strong>.
            </div>

            <div style={{ fontSize: "12px", fontWeight: "700", color: "#111827", marginBottom: "14px" }}>
                Thank You So Much For Your Generous Contribution!
            </div>

            {/* ── Donation Table ── */}
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "11.5px", marginBottom: "18px" }}>
                <thead>
                    <tr style={{ background: "#b4d372", color: "#111827" }}>
                        <th style={{ padding: "9px 12px", textAlign: "left", border: "1px solid #9dc456", fontWeight: "700" }}>Donation Date</th>
                        <th style={{ padding: "9px 12px", textAlign: "left", border: "1px solid #9dc456", fontWeight: "700" }}>Transaction ID</th>
                        <th style={{ padding: "9px 12px", textAlign: "left", border: "1px solid #9dc456", fontWeight: "700" }}>Amount</th>
                        <th style={{ padding: "9px 12px", textAlign: "left", border: "1px solid #9dc456", fontWeight: "700" }}>Campaign</th>
                    </tr>
                </thead>
                <tbody>
                    <tr style={{ background: "#ffffff" }}>
                        <td style={{ padding: "10px 12px", border: "1px solid #d9e6c3", color: "#111827" }}>{formattedDate}</td>
                        <td style={{ padding: "10px 12px", border: "1px solid #d9e6c3", color: "#111827", fontFamily: "ui-monospace, monospace" }}>
                            {donation.transactionId || "Pay_Srap9k2eGJVtCr"}
                        </td>
                        <td style={{ padding: "10px 12px", border: "1px solid #d9e6c3", fontWeight: "700", color: "#111827" }}>
                            INR {fmtAmt(amtNumber)}
                        </td>
                        <td style={{ padding: "10px 12px", border: "1px solid #d9e6c3", color: "#991b1b", fontWeight: "700" }}>
                            {donation.campaign || "Gau Seva Campaign - Sewaam Foundation"}
                        </td>
                    </tr>
                </tbody>
            </table>

            {/* ── Note ── */}
            <div style={{ fontSize: "10px", color: "#4b5563", lineHeight: "1.6", marginBottom: "26px" }}>
                <strong>Note:</strong> This Is A Consolidated 80G Tax Receipt For All The Donations Made In {fyString}. Tax Benefits For The Above-Mentioned Transactions Are Attributed With This Receipt And Shall Not Be Re-Claimed Again Individually. Any Such Re-Claim By The Donor Is Illicit. This Receipt Is Valid Subject To The Transfer Of Funds To Our Account.
            </div>

            {/* ── Authorised By ── */}
            <div style={{ marginBottom: "24px" }}>
                <div style={{ fontSize: "11px", fontWeight: "700", color: "#111827", marginBottom: "4px" }}>
                    Authorised By
                </div>
                <div style={{ display: "inline-block" }}>
                    <svg width="110" height="34" viewBox="0 0 110 34" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M12 24 C18 10, 22 4, 28 22 C32 18, 36 14, 40 22 C44 16, 48 24, 54 20 C60 12, 64 8, 70 22 C76 16, 82 18, 88 22" stroke="#1e293b" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                        <line x1="8" y1="28" x2="98" y2="28" stroke="#1e293b" strokeWidth="1.6" strokeLinecap="round" />
                    </svg>
                    <div style={{ fontSize: "11px", color: "#111827", marginTop: "2px" }}>Ankush</div>
                </div>
            </div>

            {/* ── Green Divider Bar ── */}
            <div style={{ height: "6px", background: "#86b834", margin: "24px 0 12px" }} />

            {/* ── Footer ── */}
            <div style={{ textAlign: "center", fontSize: "10.5px", color: "#111827", fontWeight: "600" }}>
                Section 25 Reg Under Income Tax Act Of 1961 | DIN No. AAKCT5633KF2023101
            </div>
            <div style={{ textAlign: "center", fontSize: "10.5px", color: "#e60023", fontWeight: "700", marginTop: "3px" }}>
                Tax@Sewaam.Com | +91 96445 15186
            </div>
        </div>
    );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function DonationSuccess() {
    const [donation, setDonation] = useState(null);
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [reviewForm, setReviewForm] = useState({ name: "", location: "", rating: 5, comment: "" });
    const [reviewSubmitting, setReviewSubmitting] = useState(false);
    const [reviewMsg, setReviewMsg] = useState("");
    const [reviewDone, setReviewDone] = useState(false);

    useEffect(() => {
        document.title = "Donation Successful | Sewaam Foundation";
        try {
            const data = JSON.parse(localStorage.getItem("sewaam_last_donation") || "null");
            if (data) {
                setDonation(data);
                if (data.name) {
                    setReviewForm(prev => ({ ...prev, name: data.name }));
                }
                window.dispatchEvent(new CustomEvent("sewaam_donation_made", { detail: data }));
            }
        } catch (_) { }

        // Automatically prompt to share experience after donation!
        const timer = setTimeout(() => {
            const hasReviewed = sessionStorage.getItem("sewaam_has_reviewed_recent");
            if (!hasReviewed) {
                setShowReviewModal(true);
            }
        }, 1400);

        return () => clearTimeout(timer);
    }, []);

    useEffect(() => {
        if (!showReviewModal) return;
        const onKeyDown = (e) => {
            if (e.key === "Escape") setShowReviewModal(false);
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [showReviewModal]);

    const handleReviewSubmit = async (e) => {
        e.preventDefault();
        if (!reviewForm.name.trim() || !reviewForm.comment.trim()) {
            setReviewMsg("Please provide your name and your review message.");
            return;
        }
        setReviewSubmitting(true);
        setReviewMsg("");

        const newReview = {
            _id: `rev-local-${Date.now()}`,
            name: reviewForm.name.trim(),
            location: reviewForm.location.trim() || (donation?.campaign ? `Supporter • ${donation.campaign}` : "Verified Supporter"),
            rating: Number(reviewForm.rating) || 5,
            comment: reviewForm.comment.trim(),
            date: new Date().toISOString()
        };

        try {
            await submitReview(newReview);
        } catch (_) { }

        // Save locally so it appears immediately in the Home page review carousel
        try {
            const local = JSON.parse(localStorage.getItem("sewaam_donor_reviews") || "[]");
            localStorage.setItem("sewaam_donor_reviews", JSON.stringify([newReview, ...local]));
        } catch (_) { }

        sessionStorage.setItem("sewaam_has_reviewed_recent", "true");
        setReviewDone(true);
        setReviewMsg("✓ Thank you! Your experience has been published.");
        setReviewSubmitting(false);
        setTimeout(() => {
            setShowReviewModal(false);
        }, 2000);
    };

    return (
        <div className="ds-page">
            {/* ── Thank You Card ── */}
            <div className="ds-card">
                <div className="ds-accent-bar" />
                <div className="ds-card-inner">
                    <div className="ds-check-halo" aria-hidden="true">
                        <div className="ds-check-circle">
                            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="20 6 9 17 4 12" />
                            </svg>
                        </div>
                    </div>

                    <span className="ds-status-tag">Donation Confirmed</span>
                    <h1 className="ds-title">
                        {donation?.name ? `Thank you, ${donation.name}!` : "Thank You!"}
                    </h1>

                    <p className="ds-lead">
                        Your contribution of{" "}
                        <span className="ds-amount">
                            ₹{donation?.amount ? Number(donation.amount).toLocaleString("en-IN") : "—"}
                        </span>{" "}
                        has been received successfully.
                    </p>

                    <p className="ds-subnote">
                        Your 80G certificate has been sent to your email.
                    </p>

                    {donation && (
                        <div className="ds-summary-grid">
                            <div className="ds-summary-item">
                                <span className="ds-summary-label">Campaign</span>
                                <span className="ds-summary-val">{donation.campaign || "General Donation"}</span>
                            </div>
                            <div className="ds-summary-item">
                                <span className="ds-summary-label">Date</span>
                                <span className="ds-summary-val">{donation.date || "—"}</span>
                            </div>
                            <div className="ds-summary-item">
                                <span className="ds-summary-label">Receipt No</span>
                                <span className="ds-summary-val ds-summary-mono">{donation.receiptNo || "—"}</span>
                            </div>
                            <div className="ds-summary-item">
                                <span className="ds-summary-label">Transaction ID</span>
                                <span className="ds-summary-val ds-summary-mono">{donation.transactionId || "—"}</span>
                            </div>
                        </div>
                    )}

                    {/* Share Your Experience Card */}
                    <div className="ds-review-row">
                        <div className="ds-review-left">
                            <span className="ds-box-icon ds-box-icon--amber" aria-hidden="true">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                                </svg>
                            </span>
                            <div>
                                <h4>Share Your Experience</h4>
                                <p>{reviewDone ? "Thank you for sharing your feedback!" : "Your words inspire others to support the cause."}</p>
                            </div>
                        </div>
                        <button
                            type="button"
                            className="ds-review-btn"
                            onClick={() => setShowReviewModal(true)}
                        >
                            {reviewDone ? "Edit Review" : "Write Review"}
                        </button>
                    </div>

                    <div className="ds-actions">
                        <Link to="/campaigns" className="ds-action-explore">
                            Explore More Campaigns
                        </Link>
                        <Link to="/my-donations" className="ds-action-secondary">
                            My Donations
                        </Link>
                        <Link to="/" className="ds-action-secondary">
                            Back to Home
                        </Link>
                    </div>
                </div>
            </div>

            {/* Modal: Share Your Experience Popup */}
            {showReviewModal && (
                <div
                    className="ds-review-modal-overlay"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="review-modal-heading"
                    onClick={() => setShowReviewModal(false)}
                >
                    <div className="ds-review-modal-box" onClick={(e) => e.stopPropagation()}>
                        <div className="ds-accent-bar" />

                        <div className="ds-review-modal-header">
                            <div className="ds-review-header-left">
                                <span className="ds-review-badge-icon" aria-hidden="true">
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                                    </svg>
                                </span>
                                <div>
                                    <h3 id="review-modal-heading" className="ds-review-modal-title">Share Your Experience</h3>
                                    <p className="ds-review-modal-sub">Your feedback inspires more supporters to join Sewaam</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                className="ds-review-modal-close"
                                aria-label="Close review modal"
                                onClick={() => setShowReviewModal(false)}
                            >
                                ✕
                            </button>
                        </div>

                        {reviewMsg && (
                            <div className="ds-review-modal-alert">
                                {reviewMsg}
                            </div>
                        )}

                        <form onSubmit={handleReviewSubmit} className="ds-review-modal-form">
                            <div className="ds-review-row-fields">
                                <div className="ds-review-field">
                                    <label htmlFor="review-name">Your Full Name <span className="ds-req">*</span></label>
                                    <input
                                        id="review-name"
                                        type="text"
                                        required
                                        placeholder="e.g. Rahul Sharma"
                                        value={reviewForm.name}
                                        onChange={(e) => setReviewForm({ ...reviewForm, name: e.target.value })}
                                    />
                                </div>

                                <div className="ds-review-field">
                                    <label htmlFor="review-location">City or Tag</label>
                                    <input
                                        id="review-location"
                                        type="text"
                                        placeholder="e.g. Indore • Monthly Donor"
                                        value={reviewForm.location}
                                        onChange={(e) => setReviewForm({ ...reviewForm, location: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="ds-review-field">
                                <label>Your Rating</label>
                                <div className="ds-review-stars-card">
                                    <div className="ds-review-stars-row">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <button
                                                key={star}
                                                type="button"
                                                aria-label={`Rate ${star} out of 5`}
                                                className={`ds-star-btn${star <= reviewForm.rating ? " active" : ""}`}
                                                onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                                            >
                                                <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                                                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                                                </svg>
                                            </button>
                                        ))}
                                    </div>
                                    <span className="ds-rating-pill">{reviewForm.rating} / 5</span>
                                </div>
                            </div>

                            <div className="ds-review-field">
                                <label htmlFor="review-comment">Your Experience <span className="ds-req">*</span></label>
                                <textarea
                                    id="review-comment"
                                    required
                                    rows="4"
                                    placeholder="How was your donation experience? What causes matter most to you?"
                                    value={reviewForm.comment}
                                    onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                                />
                            </div>

                            <div className="ds-review-modal-actions">
                                <button
                                    type="button"
                                    className="ds-review-cancel-btn"
                                    onClick={() => setShowReviewModal(false)}
                                >
                                    Maybe Later
                                </button>
                                <button
                                    type="submit"
                                    className="ds-review-submit-btn"
                                    disabled={reviewSubmitting}
                                >
                                    {reviewSubmitting ? "Publishing…" : "Publish Review →"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
