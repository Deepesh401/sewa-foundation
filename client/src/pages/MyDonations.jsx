import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getLocalDonations } from "../services/api";
import { Receipt80G } from "./DonationSuccess";
import "./MyDonations.css";

const PAGE_SIZE = 8;

export default function MyDonations() {
    const { user, logout, getMyDonations, updateProfile, loading: authLoading } = useAuth();
    const [donations, setDonations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedReceipt, setSelectedReceipt] = useState(null);
    const [activeTab, setActiveTab] = useState("donations"); // "donations" | "settings"
    const [searchQuery, setSearchQuery] = useState("");
    const [filter80G, setFilter80G] = useState("all"); // "all" | "80g"
    const [page, setPage] = useState(1);
    const navigate = useNavigate();

    // Profile update state
    const [profileName, setProfileName] = useState("");
    const [profilePhone, setProfilePhone] = useState("");
    const [isEditingName, setIsEditingName] = useState(false);
    const [isEditingPhone, setIsEditingPhone] = useState(false);
    const [profLoading, setProfLoading] = useState(false);
    const [profMsg, setProfMsg] = useState({ type: "", text: "" });

    useEffect(() => {
        if (user?.name) {
            setProfileName(user.name);
        }
        if (user?.phone) {
            setProfilePhone(user.phone);
        }
    }, [user]);

    const loadDonations = async () => {
        setLoading(true);
        const local = getLocalDonations(user?.email);

        try {
            const apiDonations = await getMyDonations();
            if (Array.isArray(apiDonations) && apiDonations.length > 0) {
                const merged = [...apiDonations];
                for (const loc of local) {
                    const match = merged.some(
                        (a) =>
                            (loc.receiptNo && a.receiptNo === loc.receiptNo) ||
                            (loc.transactionId && a.transactionId === loc.transactionId) ||
                            a._id === loc._id
                    );
                    if (!match) merged.push(loc);
                }
                setDonations(merged);
                setLoading(false);
                return;
            }
        } catch (_) { }

        setDonations(local);
        setLoading(false);
    };

    useEffect(() => {
        if (!authLoading && !user) {
            navigate("/");
            return;
        }
        if (user) {
            loadDonations();
        }
    }, [user, authLoading]);

    useEffect(() => {
        if (!selectedReceipt) return;
        const onKeyDown = (e) => {
            if (e.key === "Escape") setSelectedReceipt(null);
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [selectedReceipt]);

    const formatDateTime = (rawDate) => {
        if (!rawDate) return { dateStr: "Recent", timeStr: "" };
        const d = new Date(rawDate);
        if (isNaN(d.getTime())) return { dateStr: String(rawDate), timeStr: "" };

        const dateStr = d.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });
        const timeStr = d.toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
        });
        return { dateStr, timeStr };
    };

    const stats = useMemo(() => {
        const totalAmount = donations.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
        const count80G = donations.filter((item) => Boolean(item.panNumber || item.want80G)).length;
        const latest = donations[0] ? formatDateTime(donations[0].createdAt || donations[0].date).dateStr : "—";
        return { totalAmount, count: donations.length, count80G, latest };
    }, [donations]);

    const filteredDonations = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return donations.filter((d) => {
            if (filter80G === "80g" && !d.panNumber && !d.want80G) return false;
            if (!q) return true;
            const campTitle = (typeof d.campaign === "string" ? d.campaign : d.campaign?.title || "").toLowerCase();
            const trxId = String(d.transactionId || d.paymentId || "").toLowerCase();
            return campTitle.includes(q) || trxId.includes(q);
        });
    }, [donations, searchQuery, filter80G]);

    const totalPages = Math.max(1, Math.ceil(filteredDonations.length / PAGE_SIZE));
    const currentPage = Math.min(page, totalPages);
    const pagedDonations = filteredDonations.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

    const openReceiptModal = (d) => {
        const { dateStr } = formatDateTime(d.createdAt || d.date);
        setSelectedReceipt({
            name: d.name || d.donorName || user?.name || "Supporter",
            amount: Number(d.amount) || 0,
            campaign: typeof d.campaign === "string" ? d.campaign : (d.campaign?.title || "General Donation"),
            transactionId: d.transactionId || d.paymentId || (d._id ? `Pay_${String(d._id).slice(-14)}` : "Confirmed"),
            date: dateStr,
            rawDate: d.createdAt || d.date,
            panNumber: d.panNumber || "",
            receiptNo: d.receiptNo || d.receiptNumber || (d._id ? `SWM-${String(d._id).slice(-8).toUpperCase()}` : `SWM-${Date.now().toString(36).toUpperCase()}`),
            want80G: true,
        });
    };

    const handlePrintModal = () => {
        const printContent = document.getElementById("receipt-80g");
        if (!printContent) return;

        const win = window.open("", "_blank", "width=850,height=1000");
        win.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8" />
                <title>80G Consolidated Tax Exempt Receipt — Sewaam Foundation</title>
                <style>
                    * { box-sizing: border-box; margin: 0; padding: 0; }
                    body {
                        background: #ffffff;
                        font-family: Arial, 'Helvetica Neue', Helvetica, sans-serif;
                        display: flex;
                        justify-content: center;
                        align-items: center;
                        min-height: 100vh;
                        padding: 20px;
                    }
                    @page {
                        size: A4 portrait;
                        margin: 10mm;
                    }
                    @media print {
                        body {
                            padding: 0;
                            -webkit-print-color-adjust: exact !important;
                            print-color-adjust: exact !important;
                        }
                        #receipt-80g {
                            width: 100% !important;
                            max-width: 100% !important;
                            border: 14px solid #86b834 !important;
                            box-shadow: none !important;
                        }
                    }
                </style>
            </head>
            <body>
                ${printContent.outerHTML}
            </body>
            </html>
        `);
        win.document.close();
        win.focus();
        setTimeout(() => { win.print(); }, 500);
    };



    const handleProfileSubmit = async (e) => {
        e.preventDefault();
        setProfMsg({ type: "", text: "" });

        if (!profileName.trim()) {
            setProfMsg({ type: "error", text: "Name cannot be empty." });
            return;
        }

        if (profilePhone && !/^\d{10}$/.test(profilePhone.replace(/\s/g, ""))) {
            setProfMsg({ type: "error", text: "Please enter a valid 10-digit phone number." });
            return;
        }

        setProfLoading(true);
        try {
            await updateProfile(profileName.trim(), profilePhone.trim());
            setProfMsg({ type: "success", text: "Profile updated successfully!" });
            setIsEditingName(false);
            setIsEditingPhone(false);
        } catch (err) {
            setProfMsg({ type: "error", text: err.message || "Failed to update profile." });
        } finally {
            setProfLoading(false);
        }
    };

    if (authLoading || loading) {
        return (
            <div className="my-donations-loading">
                <div className="my-donations-spinner" />
                <p>Loading your donor portal…</p>
            </div>
        );
    }

    const userInitial = (user?.name || "S").trim().charAt(0).toUpperCase();

    return (
        <div className="donor-dash-page">
            <div className="donor-dash-container">

                {/* ── Clean Portal Header ── */}
                <header className="donor-portal-header">
                    <div>
                        <span className="donor-portal-kicker">DONOR PORTAL</span>
                        <h1 className="donor-portal-title">
                            Welcome back, <span>{user?.name || "Supporter"}</span>
                        </h1>
                        <p className="donor-portal-subtitle">
                            Track your contributions, download 80G tax receipts, and manage your donor profile.
                        </p>
                    </div>
                    <Link to="/campaigns" className="donor-header-cta">
                        Donate to a Cause →
                    </Link>
                </header>

                {/* ── Impact Summary KPI Cards ── */}
                <section className="donor-kpi-grid" aria-label="Donation summary">
                    <div className="donor-kpi-card">
                        <span className="donor-kpi-icon donor-kpi-icon--green" aria-hidden="true">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                            </svg>
                        </span>
                        <div>
                            <span className="donor-kpi-label">Total Contributed</span>
                            <strong className="donor-kpi-value">
                                ₹{stats.totalAmount.toLocaleString("en-IN")}
                            </strong>
                        </div>
                    </div>

                    <div className="donor-kpi-card">
                        <span className="donor-kpi-icon donor-kpi-icon--amber" aria-hidden="true">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                            </svg>
                        </span>
                        <div>
                            <span className="donor-kpi-label">Total Contributions</span>
                            <strong className="donor-kpi-value">{stats.count} Gifts</strong>
                        </div>
                    </div>

                    <div className="donor-kpi-card">
                        <span className="donor-kpi-icon donor-kpi-icon--slate" aria-hidden="true">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                <polyline points="14 2 14 8 20 8" />
                                <line x1="16" y1="13" x2="8" y2="13" />
                            </svg>
                        </span>
                        <div>
                            <span className="donor-kpi-label">80G Tax Receipts</span>
                            <strong className="donor-kpi-value">{stats.count80G || stats.count} Ready</strong>
                            <span className="donor-kpi-meta">Last gift: {stats.latest}</span>
                        </div>
                    </div>
                </section>

                {/* ── 2-Column Grid Layout ── */}
                <div className="donor-layout-grid">

                    {/* ── Left Sidebar Card ── */}
                    <aside className="donor-sidebar-card">
                        <div className="donor-profile-block">
                            <div className="donor-avatar-halo">
                                <div className="donor-avatar-circle">{userInitial}</div>
                            </div>
                            <h3 className="donor-profile-name">{user?.name || "Donor"}</h3>
                            {user?.email && <p className="donor-profile-email">{user.email}</p>}
                            <span className="donor-profile-badge">Verified Supporter</span>
                        </div>

                        <nav className="donor-nav-menu">
                            <button
                                type="button"
                                className={`donor-nav-item ${activeTab === "donations" ? "donor-nav-item--active" : ""}`}
                                onClick={() => setActiveTab("donations")}
                            >
                                <span className="donor-nav-icon" aria-hidden="true">
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <rect x="3" y="4" width="18" height="18" rx="2" />
                                        <line x1="16" y1="2" x2="16" y2="6" />
                                        <line x1="8" y1="2" x2="8" y2="6" />
                                        <line x1="3" y1="10" x2="21" y2="10" />
                                    </svg>
                                </span>
                                <span>My Donations</span>
                            </button>

                            <button
                                type="button"
                                className={`donor-nav-item ${activeTab === "settings" ? "donor-nav-item--active" : ""}`}
                                onClick={() => setActiveTab("settings")}
                            >
                                <span className="donor-nav-icon" aria-hidden="true">
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <circle cx="12" cy="12" r="3" />
                                        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
                                    </svg>
                                </span>
                                <span>Account Settings</span>
                            </button>

                            <Link to="/campaigns" className="donor-nav-item donor-nav-item--link">
                                <span className="donor-nav-icon" aria-hidden="true">
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <circle cx="12" cy="12" r="10" />
                                        <line x1="2" y1="12" x2="22" y2="12" />
                                        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                                    </svg>
                                </span>
                                <span>Explore Campaigns</span>
                            </Link>

                            <button
                                type="button"
                                className="donor-nav-item donor-nav-item--logout"
                                onClick={() => { logout(); navigate("/"); }}
                            >
                                <span className="donor-nav-icon" aria-hidden="true">
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                                        <polyline points="16 17 21 12 16 7" />
                                        <line x1="21" y1="12" x2="9" y2="12" />
                                    </svg>
                                </span>
                                <span>Sign Out</span>
                            </button>
                        </nav>
                    </aside>

                    {/* ── Right Main Card ── */}
                    <main className="donor-main-card">
                        {activeTab === "donations" ? (
                            <div>
                                <div className="donor-content-header">
                                    <div>
                                        <h2 className="donor-content-title">My Giving History</h2>
                                        <p className="donor-content-sub">
                                            Showing {filteredDonations.length} of {donations.length} record{donations.length === 1 ? "" : "s"}
                                        </p>
                                    </div>

                                    {donations.length > 0 && (
                                        <div className="donor-toolbar">
                                            <div className="donor-search-box">
                                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                                    <circle cx="11" cy="11" r="8" />
                                                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                                                </svg>
                                                <input
                                                    type="text"
                                                    placeholder="Search campaign or ID…"
                                                    value={searchQuery}
                                                    onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
                                                />
                                            </div>
                                            <div className="donor-filter-pills">
                                                <button
                                                    type="button"
                                                    className={`donor-filter-pill${filter80G === "all" ? " active" : ""}`}
                                                    onClick={() => { setFilter80G("all"); setPage(1); }}
                                                >
                                                    All
                                                </button>
                                                <button
                                                    type="button"
                                                    className={`donor-filter-pill${filter80G === "80g" ? " active" : ""}`}
                                                    onClick={() => { setFilter80G("80g"); setPage(1); }}
                                                >
                                                    80G Only
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {filteredDonations.length === 0 ? (
                                    <div className="donor-empty-state">
                                        <div className="donor-empty-icon" aria-hidden="true">
                                            <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#15803d" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                                            </svg>
                                        </div>
                                        <h3>{donations.length === 0 ? "No donations recorded yet" : "No matching donations found"}</h3>
                                        <p>
                                            {donations.length === 0
                                                ? "Every contribution makes a real difference. Start your giving journey today."
                                                : "Try clearing your search or filter selection."}
                                        </p>
                                        {donations.length === 0 && (
                                            <Link to="/campaigns" className="donor-cta-btn">
                                                Explore Campaigns →
                                            </Link>
                                        )}
                                    </div>
                                ) : (
                                    <>
                                        <div className="donor-table-wrapper">
                                            <table className="donor-history-table">
                                                <thead>
                                                    <tr>
                                                        <th>Date</th>
                                                        <th>Campaign</th>
                                                        <th>Transaction ID</th>
                                                        <th>Amount</th>
                                                        <th style={{ textAlign: "right" }}>Receipt</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {pagedDonations.map((d, index) => {
                                                        const campTitle = typeof d.campaign === "string" ? d.campaign : (d.campaign?.title || "General Donation");
                                                        const { dateStr, timeStr } = formatDateTime(d.createdAt || d.date);
                                                        const trxId = d.transactionId || d.paymentId || (d._id ? `Pay_${String(d._id).slice(-14)}` : "Direct");

                                                        return (
                                                            <tr key={d._id || d.receiptNo || d.transactionId || index}>
                                                                <td className="td-date-cell">
                                                                    <div className="td-date-main">{dateStr}</div>
                                                                    {timeStr && <div className="td-date-time">{timeStr}</div>}
                                                                </td>
                                                                <td className="td-campaign-cell">
                                                                    <div className="td-campaign-title">{campTitle}</div>
                                                                    {(d.panNumber || d.want80G) && (
                                                                        <span className="td-pan-chip">80G Eligible</span>
                                                                    )}
                                                                </td>
                                                                <td className="td-trx-cell">
                                                                    <code className="td-trx-chip">{trxId}</code>
                                                                </td>
                                                                <td className="td-amount-cell">
                                                                    ₹{Number(d.amount).toLocaleString("en-IN")}
                                                                </td>
                                                                <td className="td-action-cell" style={{ textAlign: "right" }}>
                                                                    <button
                                                                        type="button"
                                                                        className="donor-receipt-btn"
                                                                        onClick={() => openReceiptModal(d)}
                                                                    >
                                                                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                                                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                                                            <polyline points="7 10 12 15 17 10" />
                                                                            <line x1="12" y1="15" x2="12" y2="3" />
                                                                        </svg>
                                                                        <span>80G PDF</span>
                                                                    </button>
                                                                </td>
                                                            </tr>
                                                        );
                                                    })}
                                                </tbody>
                                            </table>
                                        </div>

                                        {totalPages > 1 && (
                                            <div className="donor-pagination">
                                                <span className="donor-page-info">
                                                    Page {currentPage} of {totalPages}
                                                </span>
                                                <div className="donor-page-btns">
                                                    <button
                                                        type="button"
                                                        className="donor-page-btn"
                                                        disabled={currentPage <= 1}
                                                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                                                    >
                                                        ← Previous
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="donor-page-btn"
                                                        disabled={currentPage >= totalPages}
                                                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                                    >
                                                        Next →
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        ) : (
                            /* ── Account Settings Tab ── */
                            <div className="donor-settings-panel">
                                <h2 className="donor-content-title">Account Settings</h2>
                                <p className="donor-settings-sub">
                                    Manage your donor profile details.
                                </p>

                                <div className="settings-section-card">
                                    <h3 className="settings-section-title">Personal Information</h3>
                                    {profMsg.text && (
                                        <div className={`settings-alert-banner settings-alert--${profMsg.type}`}>
                                            {profMsg.text}
                                        </div>
                                    )}
                                    <form onSubmit={handleProfileSubmit} className="settings-form">
                                        <div className="settings-form-group">
                                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                                                <label style={{ margin: 0 }}>Full Name</label>
                                                {!isEditingName ? (
                                                    <button
                                                        type="button"
                                                        onClick={() => setIsEditingName(true)}
                                                        style={{
                                                            background: "transparent",
                                                            border: "none",
                                                            color: "#15803d",
                                                            fontSize: "13px",
                                                            fontWeight: 600,
                                                            cursor: "pointer",
                                                            display: "flex",
                                                            alignItems: "center",
                                                            gap: "4px"
                                                        }}
                                                    >
                                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                                                        </svg>
                                                        Edit
                                                    </button>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setIsEditingName(false);
                                                            setProfileName(user?.name || "");
                                                        }}
                                                        style={{
                                                            background: "transparent",
                                                            border: "none",
                                                            color: "#64748b",
                                                            fontSize: "13px",
                                                            fontWeight: 600,
                                                            cursor: "pointer"
                                                        }}
                                                    >
                                                        Cancel
                                                    </button>
                                                )}
                                            </div>
                                            <input
                                                type="text"
                                                value={profileName}
                                                onChange={(e) => setProfileName(e.target.value)}
                                                placeholder="Enter your full name"
                                                disabled={!isEditingName}
                                                required
                                                style={{
                                                    background: !isEditingName ? "#f8fafc" : "#ffffff",
                                                    cursor: !isEditingName ? "not-allowed" : "text",
                                                    border: isEditingName ? "2px solid #15803d" : "1px solid #e2e8f0"
                                                }}
                                            />
                                        </div>
                                        <div className="settings-form-group">
                                            <label>Email Address</label>
                                            <input
                                                type="email"
                                                value={user?.email || ""}
                                                disabled
                                                title="Email address is tied to your account and cannot be changed"
                                                style={{ background: "#f1f5f9", cursor: "not-allowed", color: "#64748b" }}
                                            />
                                            <small style={{ display: "block", marginTop: "6px", fontSize: "12px", color: "#64748b" }}>
                                                Your email is tied to your account and cannot be changed
                                            </small>
                                        </div>
                                        <div className="settings-form-group">
                                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                                                <label style={{ margin: 0 }}>Contact Number</label>
                                                {!isEditingPhone ? (
                                                    <button
                                                        type="button"
                                                        onClick={() => setIsEditingPhone(true)}
                                                        style={{
                                                            background: "transparent",
                                                            border: "none",
                                                            color: "#15803d",
                                                            fontSize: "13px",
                                                            fontWeight: 600,
                                                            cursor: "pointer",
                                                            display: "flex",
                                                            alignItems: "center",
                                                            gap: "4px"
                                                        }}
                                                    >
                                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                                                        </svg>
                                                        Edit
                                                    </button>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setIsEditingPhone(false);
                                                            setProfilePhone(user?.phone || "");
                                                        }}
                                                        style={{
                                                            background: "transparent",
                                                            border: "none",
                                                            color: "#64748b",
                                                            fontSize: "13px",
                                                            fontWeight: 600,
                                                            cursor: "pointer"
                                                        }}
                                                    >
                                                        Cancel
                                                    </button>
                                                )}
                                            </div>
                                            <input
                                                type="tel"
                                                value={profilePhone}
                                                onChange={(e) => setProfilePhone(e.target.value)}
                                                placeholder="Enter 10-digit mobile number"
                                                pattern="[0-9]{10}"
                                                maxLength="10"
                                                disabled={!isEditingPhone}
                                                style={{
                                                    background: !isEditingPhone ? "#f8fafc" : "#ffffff",
                                                    cursor: !isEditingPhone ? "not-allowed" : "text",
                                                    border: isEditingPhone ? "2px solid #15803d" : "1px solid #e2e8f0"
                                                }}
                                            />
                                            <small style={{ display: "block", marginTop: "6px", fontSize: "12px", color: "#64748b" }}>
                                                Optional: 10-digit Indian mobile number
                                            </small>
                                        </div>
                                        {(isEditingName || isEditingPhone) && (
                                            <button
                                                type="submit"
                                                className="settings-save-btn"
                                                disabled={profLoading}
                                            >
                                                {profLoading ? "Saving..." : "Save Changes"}
                                            </button>
                                        )}
                                    </form>
                                </div>

                            </div>
                        )}
                    </main>
                </div>
            </div>

            {/* ── 80G Receipt Modal Overlay ── */}
            {selectedReceipt && (
                <div
                    className="donor-receipt-modal-overlay"
                    role="dialog"
                    aria-modal="true"
                    onClick={() => setSelectedReceipt(null)}
                >
                    <div className="donor-receipt-modal-box" onClick={(e) => e.stopPropagation()}>
                        <div className="donor-receipt-modal-bar">
                            <span className="donor-receipt-modal-title">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                    <polyline points="14 2 14 8 20 8" />
                                </svg>
                                <span>80G Consolidated Tax Exemption Receipt</span>
                            </span>
                            <div className="donor-receipt-modal-actions">
                                <button type="button" className="donor-receipt-print-btn" onClick={handlePrintModal}>
                                    Download / Print PDF
                                </button>
                                <button type="button" className="donor-receipt-close-btn" onClick={() => setSelectedReceipt(null)}>
                                    Close
                                </button>
                            </div>
                        </div>

                        <div className="donor-receipt-modal-body">
                            <Receipt80G donation={selectedReceipt} />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
