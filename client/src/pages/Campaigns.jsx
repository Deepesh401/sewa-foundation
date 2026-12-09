import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getCampaigns } from "../services/api";
import CampaignCard from "../components/CampaignCard";
import PageHeroBanner from "../components/PageHeroBanner";
import "./Campaigns.css";

const CATEGORIES = [
    {
        label: "All",
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="#f5a623" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="5" /><line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" />
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                <line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" />
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
            </svg>
        ),
    },
    {
        label: "Elders",
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="7" r="4" />
                <path d="M5.5 21a7 7 0 0 1 13 0" />
                <line x1="12" y1="17" x2="12" y2="21" />
                <line x1="9" y1="19" x2="15" y2="19" />
            </svg>
        ),
    },
    {
        label: "Children",
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="6" r="3" />
                <path d="M8 21v-5a4 4 0 0 1 8 0v5" />
                <path d="M5 12c0-1.5 1-2.5 2-3" /><path d="M19 12c0-1.5-1-2.5-2-3" />
            </svg>
        ),
    },
    {
        label: "Animals",
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10 5.172C10 3.782 8.423 2.679 6.5 3c-2.823.47-4.113 6.006-4 7 .08.703 1.725 1.722 3.656 1 1.261-.472 1.96-1.45 2.344-2.5" />
                <path d="M14.267 5.172c0-1.39 1.577-2.493 3.5-2.172 2.823.47 4.113 6.006 4 7-.08.703-1.725 1.722-3.656 1-1.261-.472-1.96-1.45-2.344-2.5" />
                <path d="M8 14v.5A3.5 3.5 0 0 0 11.5 18h1a3.5 3.5 0 0 0 3.5-3.5V14a4 4 0 0 0-8 0z" />
                <path d="M9 18.5 8 22h8l-1-3.5" />
            </svg>
        ),
    },
    {
        label: "Heritage",
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="19" width="20" height="2" rx="1" />
                <line x1="2" y1="11" x2="22" y2="11" />
                <path d="M4 11V7l4-4 4 4v4" /><path d="M12 11V7l4-4 4 4v4" />
                <line x1="4" y1="19" x2="4" y2="11" /><line x1="20" y1="19" x2="20" y2="11" />
                <line x1="8" y1="19" x2="8" y2="11" /><line x1="16" y1="19" x2="16" y2="11" />
            </svg>
        ),
    },
    {
        label: "Healthcare",
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="7" width="18" height="13" rx="2" />
                <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                <line x1="12" y1="11" x2="12" y2="17" /><line x1="9" y1="14" x2="15" y2="14" />
            </svg>
        ),
    },
    {
        label: "Food",
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 8h1a4 4 0 0 1 0 8h-1" />
                <path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z" />
                <line x1="6" y1="1" x2="6" y2="4" /><line x1="10" y1="1" x2="10" y2="4" /><line x1="14" y1="1" x2="14" y2="4" />
            </svg>
        ),
    },
    {
        label: "Community",
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="#06b6d4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
        ),
    },
    {
        label: "Other",
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="#eab308" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="9" y1="18" x2="15" y2="18" /><line x1="10" y1="22" x2="14" y2="22" />
                <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.5 4.5 0 1 0 7.5 9.5c0 1.1.31 2.12.85 2.99.54.87 1.32 1.57 1.65 2.51" />
            </svg>
        ),
    },
];

const sampleCampaigns = [];

export default function Campaigns() {
    const [searchParams] = useSearchParams();
    const initialCat = searchParams.get("category") || "All";
    const [all, setAll] = useState([]);
    const [filtered, setFiltered] = useState([]);
    const [activeCategory, setActiveCategory] = useState(initialCat);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    useEffect(() => {
        const paramCat = searchParams.get("category") || "All";
        setActiveCategory(paramCat);
        if (all.length > 0) {
            applyFilters(paramCat, search, all);
        }
    }, [searchParams]);

    useEffect(() => {
        const load = () => {
            setLoading(true);
            const currentCat = searchParams.get("category") || "All";

            getCampaigns()
                .then((d) => {
                    const api = d?.campaigns || [];
                    if (api.length > 0) {
                        try {
                            localStorage.setItem("sewaam_custom_campaigns", JSON.stringify(api));
                        } catch (_) { }
                        setAll(api);
                        setFiltered(currentCat === "All" ? api : api.filter((c) => c.category === currentCat));
                    } else {
                        let local = [];
                        try { local = JSON.parse(localStorage.getItem("sewaam_custom_campaigns") || "[]"); } catch (_) { }
                        const final = local.length > 0 ? local : sampleCampaigns;
                        setAll(final);
                        setFiltered(currentCat === "All" ? final : final.filter((c) => c.category === currentCat));
                    }
                })
                .catch(() => {
                    let local = [];
                    try { local = JSON.parse(localStorage.getItem("sewaam_custom_campaigns") || "[]"); } catch (_) { }
                    const final = local.length > 0 ? local : sampleCampaigns;
                    setAll(final);
                    setFiltered(currentCat === "All" ? final : final.filter((c) => c.category === currentCat));
                })
                .finally(() => setLoading(false));
        };

        load();

        const handleVisibility = () => {
            if (document.visibilityState === "visible") load();
        };
        document.addEventListener("visibilitychange", handleVisibility);

        const handleStorage = (e) => {
            if (e.key === "sewaam_custom_campaigns") load();
        };
        window.addEventListener("storage", handleStorage);

        return () => {
            document.removeEventListener("visibilitychange", handleVisibility);
            window.removeEventListener("storage", handleStorage);
        };
    }, []);

    const applyFilters = (cat, q, source) => {
        let result = source || all;
        if (cat !== "All") result = result.filter((c) => c.category === cat);
        if (q.trim()) result = result.filter((c) => c.title.toLowerCase().includes(q.toLowerCase()));
        setFiltered(result);
    };

    const handleCategory = (cat) => {
        setActiveCategory(cat);
        applyFilters(cat, search, all);
    };

    const handleSearch = (e) => {
        setSearch(e.target.value);
        applyFilters(activeCategory, e.target.value, all);
    };

    return (
        <div className="cp-page">

            {/* ── Hero banner ── */}
            <PageHeroBanner title="Our Campaigns" />

            <div className="cp-content">

                {/* ── Filter bar + Search ── */}
                <div className="cp-toolbar">
                    {/* Scrollable icon-pill category bar */}
                    <div className="cp-cats-scroll-wrap">
                        <div className="cp-cats">
                            {CATEGORIES.map(({ label, icon }) => (
                                <button
                                    key={label}
                                    className={`cp-cat-btn${activeCategory === label ? " active" : ""}`}
                                    onClick={() => handleCategory(label)}
                                >
                                    <span className="cp-cat-icon" aria-hidden="true">{icon}</span>
                                    <span className="cp-cat-label">{label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Search */}
                    <div className="cp-search-wrap">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
                        </svg>
                        <input
                            type="search"
                            placeholder="Search campaigns…"
                            value={search}
                            onChange={handleSearch}
                            className="cp-search"
                            aria-label="Search campaigns"
                        />
                    </div>
                </div>

                {/* ── Count ── */}
                {!loading && (
                    <p className="cp-count">
                        Showing <strong>{filtered.length}</strong> campaign{filtered.length !== 1 ? "s" : ""}
                        {activeCategory !== "All" && ` in ${activeCategory}`}
                    </p>
                )}

                {/* ── Loading skeletons ── */}
                {loading && (
                    <div className="cp-grid">
                        {[1, 2, 3, 4, 5, 6].map((n) => (
                            <div key={n} className="cp-skeleton">
                                <div className="cp-skeleton-img" />
                                <div className="cp-skeleton-body">
                                    <div className="cp-skeleton-line" style={{ width: "85%" }} />
                                    <div className="cp-skeleton-line" style={{ width: "60%" }} />
                                    <div className="cp-skeleton-line" style={{ width: "40%" }} />
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* ── Empty state ── */}
                {!loading && filtered.length === 0 && (
                    <div className="cp-empty">
                        <div className="cp-empty-icon">🔍</div>
                        <h3>No campaigns found</h3>
                        <p>Try a different category or search term.</p>
                        <button className="cp-reset-btn" onClick={() => { setActiveCategory("All"); setSearch(""); setFiltered(all); }}>
                            Show all campaigns
                        </button>
                    </div>
                )}

                {/* ── Cards grid ── */}
                {!loading && filtered.length > 0 && (
                    <div className="cp-grid">
                        {filtered.map((c) => (
                            <CampaignCard key={c._id || c.id} campaign={c} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
