import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getLocalDonations } from "../services/api";
import { Receipt80G } from "./DonationSuccess";
import "./AdminDashboard.css";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function api(path, opts = {}) {
    const res = await fetch(`${BASE_URL}${path}`, {
        headers: { "Content-Type": "application/json" },
        ...opts,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Request failed");
    return data;
}

// Upload a base64 image to Cloudinary via our backend
async function uploadToCloudinary(base64, folder = "sewaam/campaigns") {
    if (!base64 || base64.startsWith("http") || base64.startsWith("/")) {
        return base64; // already a URL or preset path — skip upload
    }
    try {
        const res = await fetch(`${BASE_URL}/upload`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ data: base64, folder }),
        });
        const result = await res.json();
        if (!result.success) {
            throw new Error(result.message || "Image upload failed");
        }
        return result.url;
    } catch (err) {
        console.error("Upload error:", err.message);
        throw new Error(`Image upload failed: ${err.message}`);
    }
}

// 2D SVG icons for sidebar
const ICONS = {
    HeroSlider: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="3" width="20" height="14" rx="2" /><polyline points="8 21 12 17 16 21" />
        </svg>
    ),
    StorySlides: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="3" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" />
        </svg>
    ),
    Campaigns: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
        </svg>
    ),
    Blogs: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" />
        </svg>
    ),
    Gallery: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" />
        </svg>
    ),
    Donations: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
        </svg>
    ),
    Volunteers: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
    ),
    Contacts: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" />
        </svg>
    ),
    StaffAccess: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            <path d="M9 12l2 2 4-4" />
        </svg>
    ),
    AccountSettings: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="3" />
            <path d="M12 1v6m0 6v6m-9-9h6m6 0h6" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
    ),
};

const TABS = [
    { id: "HeroSlider", label: "Home Top Banner", group: "content", iconKey: "HeroSlider" },
    { id: "StorySlides", label: "Home Stories Slider", group: "content", iconKey: "StorySlides" },
    { id: "Campaigns", label: "Donation Causes", group: "content", iconKey: "Campaigns" },
    { id: "Blogs", label: "Blog & Articles", group: "content", iconKey: "Blogs" },
    { id: "Gallery", label: "Photo & Video Gallery", group: "content", iconKey: "Gallery" },
    { id: "Donations", label: "Donations & 80G", group: "records", iconKey: "Donations" },
    { id: "Volunteers", label: "Volunteer Requests", group: "records", iconKey: "Volunteers" },
    { id: "Contacts", label: "Contact Inquiries", group: "records", iconKey: "Contacts" },
    { id: "StaffAccess", label: "Team & Permissions", group: "records", iconKey: "StaffAccess", superAdminOnly: true },
    { id: "AccountSettings", label: "Account Settings", group: "account", iconKey: "AccountSettings" },
];

const TAB_GUIDES = {
    HeroSlider: {
        where: "Home Page — Top Full-Width Banner",
        route: "Visible on: /",
        desc: "Upload up to 4 wide photos for the main banner at the top of your Home page. Add a headline, short description, and button link (for example /campaigns or /monthly-giving).",
        tip: "Best image size: wide landscape (16:9). Changes go live on the Home page right after clicking Save.",
    },
    StorySlides: {
        where: "Home Page — Our Stories Section",
        route: "Visible on: /",
        desc: "Add photo or video story cards that appear in the 'Our Stories' slider below Voices of Trust on the Home page.",
        tip: "Recommended: 1 photo or short MP4/YouTube video per card with a short title & 1-line caption.",
    },
    Campaigns: {
        where: "Home Page, Campaigns Page & Cause Pages",
        route: "Visible on: / and /campaigns",
        desc: "Create fundraising causes here. Add a cover photo, optional campaign video (plays in a popup when clicked), and custom Preset Donation Boxes showing what each amount helps fund.",
        tip: "Set Status to 'Active (Public)' to show on the website, or 'Draft' to keep hidden while editing.",
    },
    Blogs: {
        where: "Blog Listing & Article Pages",
        route: "Visible on: /blog",
        desc: "Write and publish news, impact updates, and stories. Visitors reach this page from 'About Us → Blog' in the top menu and the Footer.",
        tip: "Add a clear cover photo and a short excerpt so cards look balanced in the blog grid.",
    },
    Gallery: {
        where: "Public Photo & Video Gallery",
        route: "Visible on: /gallery",
        desc: "Select 'Image' to upload or drag & drop multiple photos at the same time, or switch Media Type to 'Video' to upload an MP4 video or paste a YouTube link.",
        tip: "You can select many photos together — each one is automatically added to the Gallery page.",
    },
    Donations: {
        where: "Incoming Donor Records & 80G Receipts",
        route: "Source: Razorpay & Direct Donations",
        desc: "Track all received donations, search by donor name, email, PAN, or transaction ID, and open or print official 80G tax exemption certificates.",
        tip: "Click any donation's 80G Receipt button to view or print its tax exemption certificate.",
    },
    Volunteers: {
        where: "Volunteer Applications Inbox",
        route: "Source: /volunteer Form",
        desc: "Review people who applied to volunteer with Sewaam Foundation and update each applicant's progress from Pending to Contacted or Approved.",
        tip: "Use the Change Status dropdown on each row to keep your team coordinated.",
    },
    Contacts: {
        where: "Website Contact Messages Inbox",
        route: "Source: /contact Form",
        desc: "Read questions, partnership requests, and support messages sent from the Contact Us page and mark them as In Progress or Resolved.",
        tip: "Remove old test messages with Delete once handled.",
    },
    StaffAccess: {
        where: "Admin Login Permissions",
        route: "Applies to: /admin",
        desc: "Create staff accounts and pick exactly which sections each team member is allowed to open and edit when they log in to Sewaam Admin.",
        tip: "Use the quick permission presets or check individual sections for fine-grained access.",
    },
    AccountSettings: {
        where: "Your Admin Profile",
        route: "Personal Settings",
        desc: "Update your admin account name and password. Changes apply to your login credentials.",
        tip: "Use a strong password with at least 8 characters for security.",
    },
};

function SectionUsageGuide({ tabId }) {
    const guide = TAB_GUIDES[tabId];
    if (!guide) return null;
    return (
        <div className="admin-guide-card">
            <div className="admin-guide-main">
                <div className="admin-guide-icon" aria-hidden="true">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" y1="16" x2="12" y2="12" />
                        <line x1="12" y1="8" x2="12.01" y2="8" />
                    </svg>
                </div>
                <div>
                    <div className="admin-guide-badges">
                        <span className="admin-guide-where">{guide.where}</span>
                        <span className="admin-guide-route">{guide.route}</span>
                    </div>
                    <p className="admin-guide-text">{guide.desc}</p>
                </div>
            </div>
            {guide.tip && <div className="admin-guide-tip">{guide.tip}</div>}
        </div>
    );
}

export default function AdminDashboard() {
    const navigate = useNavigate();

    const adminRole = sessionStorage.getItem("admin_role") || "super_admin";
    const adminName = sessionStorage.getItem("admin_name") || "Admin";
    const adminEmail = sessionStorage.getItem("admin_email") || "";

    const [adminPermissions, setAdminPermissions] = useState(() => {
        try {
            return JSON.parse(sessionStorage.getItem("admin_permissions") || "[]");
        } catch {
            return [];
        }
    });

    // Live update permissions when Super Admin grants or revokes access in live time!
    useEffect(() => {
        const syncPermissions = () => {
            if (adminRole === "staff_admin" && adminEmail) {
                try {
                    const localStaff = JSON.parse(localStorage.getItem("sewaam_staff_admins") || "[]");
                    const current = localStaff.find((s) => s.email.toLowerCase() === adminEmail.toLowerCase());
                    if (current && Array.isArray(current.permissions)) {
                        sessionStorage.setItem("admin_permissions", JSON.stringify(current.permissions));
                        setAdminPermissions(current.permissions);
                    }
                } catch (e) {
                    console.error("Live permission sync error:", e);
                }
            }
        };

        window.addEventListener("storage", syncPermissions);
        window.addEventListener("sewaam_staff_updated", syncPermissions);
        return () => {
            window.removeEventListener("storage", syncPermissions);
            window.removeEventListener("sewaam_staff_updated", syncPermissions);
        };
    }, [adminRole, adminEmail]);

    const isSuperAdmin = adminRole === "super_admin" || adminPermissions.includes("all");

    // Filter tabs based on role and permissions
    const visibleTabs = TABS.filter((tab) => {
        if (tab.superAdminOnly) {
            return isSuperAdmin;
        }
        if (isSuperAdmin) return true;
        return adminPermissions.includes(tab.id);
    });

    const [activeTab, setActiveTab] = useState(() => {
        return visibleTabs[0]?.id || "Blogs";
    });

    // Guard — redirect if not logged in
    useEffect(() => {
        if (!sessionStorage.getItem("admin_auth")) {
            navigate("/sewaam-mgmt", { replace: true });
        }
    }, [navigate]);

    // Keep activeTab synced with available visible tabs
    useEffect(() => {
        if (visibleTabs.length > 0 && !visibleTabs.some((t) => t.id === activeTab)) {
            setActiveTab(visibleTabs[0].id);
        }
    }, [visibleTabs, activeTab]);

    const handleLogout = () => {
        sessionStorage.removeItem("admin_auth");
        sessionStorage.removeItem("admin_role");
        sessionStorage.removeItem("admin_name");
        sessionStorage.removeItem("admin_email");
        sessionStorage.removeItem("admin_permissions");
        navigate("/sewaam-mgmt", { replace: true });
    };

    return (
        <div className="admin-dashboard-wrap">
            {/* Sidebar */}
            <aside className="admin-sidebar">
                <div>
                    <div className="sidebar-brand-box">
                        <img
                            src="/images/sewaam_foundation_logo_dark_text_transparent.png"
                            alt="Sewaam"
                            className="sidebar-logo-img"
                        />
                        <div className="sidebar-brand-text">
                            <strong>Sewaam Admin</strong>
                            <div style={{ marginTop: "4px" }}>
                                <span className={`admin-role-badge ${isSuperAdmin ? "badge-super" : "badge-staff"}`}>
                                    {isSuperAdmin ? "Super Admin" : adminName}
                                </span>
                            </div>
                        </div>
                    </div>

                    <nav className="sidebar-nav-list">
                        {visibleTabs.some((t) => t.group === "content") && (
                            <p className="sidebar-group-label">Website Content</p>
                        )}
                        {visibleTabs
                            .filter((t) => t.group === "content")
                            .map((tab) => (
                                <button
                                    key={tab.id}
                                    className={`sidebar-nav-btn ${activeTab === tab.id ? "active" : ""}`}
                                    onClick={() => setActiveTab(tab.id)}
                                >
                                    <span className="sidebar-icon">{ICONS[tab.iconKey]}</span>
                                    <span>{tab.label}</span>
                                </button>
                            ))}

                        {visibleTabs.some((t) => t.group === "records") && (
                            <p className="sidebar-group-label" style={{ marginTop: "10px" }}>
                                Records &amp; Access
                            </p>
                        )}
                        {visibleTabs
                            .filter((t) => t.group === "records")
                            .map((tab) => (
                                <button
                                    key={tab.id}
                                    className={`sidebar-nav-btn ${activeTab === tab.id ? "active" : ""}`}
                                    onClick={() => setActiveTab(tab.id)}
                                >
                                    <span className="sidebar-icon">{ICONS[tab.iconKey]}</span>
                                    <span>{tab.label}</span>
                                </button>
                            ))}

                        {visibleTabs.some((t) => t.group === "account") && (
                            <p className="sidebar-group-label" style={{ marginTop: "10px" }}>
                                My Account
                            </p>
                        )}
                        {visibleTabs
                            .filter((t) => t.group === "account")
                            .map((tab) => (
                                <button
                                    key={tab.id}
                                    className={`sidebar-nav-btn ${activeTab === tab.id ? "active" : ""}`}
                                    onClick={() => setActiveTab(tab.id)}
                                >
                                    <span className="sidebar-icon">{ICONS[tab.iconKey]}</span>
                                    <span>{tab.label}</span>
                                </button>
                            ))}
                    </nav>
                </div>

                <div className="sidebar-footer-actions">
                    <Link to="/" className="sidebar-back-link">
                        ← View Live Website
                    </Link>
                    <button className="sidebar-logout-btn" onClick={handleLogout}>
                        Sign Out
                    </button>
                </div>
            </aside>

            {/* Main Area */}
            <main className="admin-main-area">
                <header className="admin-top-header">
                    <div className="admin-header-title">
                        <h2>{visibleTabs.find((t) => t.id === activeTab)?.label || "Dashboard"}</h2>
                        <p>
                            {TAB_GUIDES[activeTab]?.where ||
                                (isSuperAdmin
                                    ? "Manage your website content, donations, and team access."
                                    : `Managing ${visibleTabs.find((t) => t.id === activeTab)?.label}.`)}
                        </p>
                    </div>

                    <div className="admin-quick-stats">
                        <span className="quick-pill quick-pill--role">
                            Role: <strong>{isSuperAdmin ? "Super Admin" : "Staff Admin"}</strong>
                        </span>
                        <span className="quick-pill quick-pill--status">
                            <span className="status-online-dot" aria-hidden="true" />
                            Status: <strong>Online</strong>
                        </span>
                    </div>
                </header>

                <div className="admin-body-content">
                    <SectionUsageGuide tabId={activeTab} />
                    {activeTab === "HeroSlider" && (isSuperAdmin || adminPermissions.includes("HeroSlider")) && <HeroSliderPanel />}
                    {activeTab === "StorySlides" && (isSuperAdmin || adminPermissions.includes("StorySlides")) && <StorySlidesPanel />}
                    {activeTab === "Campaigns" && (isSuperAdmin || adminPermissions.includes("Campaigns")) && <CampaignsPanel />}
                    {activeTab === "Blogs" && (isSuperAdmin || adminPermissions.includes("Blogs")) && <BlogsPanel />}
                    {activeTab === "Gallery" && (isSuperAdmin || adminPermissions.includes("Gallery")) && <GalleryPanel />}
                    {activeTab === "Donations" && (isSuperAdmin || adminPermissions.includes("Donations")) && <DonationsPanel />}
                    {activeTab === "Volunteers" && (isSuperAdmin || adminPermissions.includes("Volunteers")) && <VolunteersPanel />}
                    {activeTab === "Contacts" && (isSuperAdmin || adminPermissions.includes("Contacts")) && <ContactsPanel />}
                    {activeTab === "StaffAccess" && isSuperAdmin && <StaffAccessPanel />}
                    {activeTab === "AccountSettings" && <AccountSettingsPanel adminName={adminName} adminEmail={adminEmail} adminRole={adminRole} />}
                </div>
            </main>
        </div>
    );
}

// ── Direct File Image Uploader Component ─────────────────────────────
function DirectImageUploader({ value, onChange, label = "Upload Image" }) {
    const [mode, setMode] = useState("file"); // "file" or "url"
    const [fileName, setFileName] = useState("");
    const fileInputRef = useRef(null);

    const handleFileSelect = (file) => {
        if (!file) return;
        if (!file.type.startsWith("image/")) {
            alert("Please select a valid image file (PNG, JPG, JPEG, WEBP, SVG)");
            return;
        }
        setFileName(file.name);
        const reader = new FileReader();
        reader.onload = (e) => {
            onChange(e.target.result);
        };
        reader.readAsDataURL(file);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFileSelect(e.dataTransfer.files[0]);
        }
    };

    const handleClear = () => {
        onChange("");
        setFileName("");
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    return (
        <div className="form-field-group full-width">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "6px" }}>
                <label className="field-label">{label} *</label>
                <div className="image-uploader-tabs">
                    <button
                        type="button"
                        className={`uploader-tab-btn ${mode === "file" ? "active" : ""}`}
                        onClick={() => setMode("file")}
                    >
                        Upload Directly from Device
                    </button>
                    <button
                        type="button"
                        className={`uploader-tab-btn ${mode === "url" ? "active" : ""}`}
                        onClick={() => setMode("url")}
                    >
                        Image URL / Presets
                    </button>
                </div>
            </div>

            {mode === "file" ? (
                <div>
                    <input
                        type="file"
                        ref={fileInputRef}
                        accept="image/*"
                        style={{ display: "none" }}
                        onChange={(e) => handleFileSelect(e.target.files[0])}
                    />

                    {!value ? (
                        <div
                            className="direct-upload-box"
                            onClick={() => fileInputRef.current?.click()}
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={handleDrop}
                        >
                            <div className="upload-icon-circle">
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                    <polyline points="17 8 12 3 7 8" />
                                    <line x1="12" y1="3" x2="12" y2="15" />
                                </svg>
                            </div>
                            <div className="upload-prompt-text">
                                Click here to browse photo from your device, or drag &amp; drop it here
                            </div>
                            <div className="upload-sub-text">
                                Upload JPG, PNG, WEBP, or SVG directly without needing an image link
                            </div>
                        </div>
                    ) : (
                        <div className="uploaded-preview-banner">
                            <div className="uploaded-preview-left">
                                <img src={value} alt="Uploaded" className="uploaded-preview-img" />
                                <div className="uploaded-preview-info">
                                    <strong>{fileName || "Photo Attached"}</strong>
                                    <small>✓ Image ready to publish</small>
                                </div>
                            </div>
                            <div style={{ display: "flex", gap: "8px" }}>
                                <button
                                    type="button"
                                    className="btn-cancel-action"
                                    style={{ padding: "6px 12px", fontSize: "12px" }}
                                    onClick={() => fileInputRef.current?.click()}
                                >
                                    Choose Different Photo
                                </button>
                                <button
                                    type="button"
                                    className="btn-remove-upload"
                                    onClick={handleClear}
                                >
                                    ✕ Remove
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            ) : (
                <div>
                    <input
                        placeholder="Paste image URL (https://...) or choose a preset"
                        className="field-input"
                        value={value}
                        onChange={(e) => onChange(e.target.value)}
                    />
                    <div className="sample-presets-row">
                        <span style={{ fontSize: "11.5px", color: "#666" }}>Presets:</span>
                        <button type="button" className="preset-chip-btn" onClick={() => onChange("/images/campaign-elderly.jpg")}>Elders Shelter</button>
                        <button type="button" className="preset-chip-btn" onClick={() => onChange("/images/campaign-child-education.jpg")}>Child Education</button>
                        <button type="button" className="preset-chip-btn" onClick={() => onChange("/images/campaign-temple-restoration.jpg")}>Temple Restoration</button>
                        <button type="button" className="preset-chip-btn" onClick={() => onChange("/images/hero-banner.jpg")}>Volunteer &amp; Dog</button>
                    </div>

                    {value && (
                        <div className="image-preview-container">
                            <img src={value} alt="Preview" className="preview-thumb-img" onError={(e) => { e.target.style.display = "none"; }} />
                            <span className="preview-caption">Live Preview</span>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

// ── Direct Video Uploader Component (optional campaign video) ──────────
function DirectVideoUploader({ value = "", onChange, label = "Campaign Video (Optional)" }) {
    const [mode, setMode] = useState("file"); // "file" | "url"
    const [fileName, setFileName] = useState("");
    const [videoError, setVideoError] = useState("");
    const fileInputRef = useRef(null);

    const handleFileSelect = (file) => {
        setVideoError("");
        if (!file) return;
        if (!file.type.startsWith("video/")) {
            setVideoError("Please select a valid video file (MP4, WEBM, MOV).");
            return;
        }
        if (file.size > 35 * 1024 * 1024) {
            setVideoError("Video file is larger than 35 MB. Please compress it or paste a YouTube / MP4 link instead.");
            return;
        }
        setFileName(file.name);
        const reader = new FileReader();
        reader.onload = (e) => onChange(e.target.result);
        reader.readAsDataURL(file);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        if (e.dataTransfer.files?.[0]) {
            handleFileSelect(e.dataTransfer.files[0]);
        }
    };

    const handleClear = () => {
        onChange("");
        setFileName("");
        setVideoError("");
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const isYouTube = /youtube\.com|youtu\.be/i.test(value);

    return (
        <div className="form-field-group full-width">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "6px", flexWrap: "wrap", gap: "8px" }}>
                <label className="field-label" style={{ marginBottom: 0 }}>
                    {label} <span style={{ fontWeight: 400, color: "#888" }}>(optional — visitors can click Watch Video on the campaign banner)</span>
                </label>
                <div className="image-uploader-tabs">
                    <button
                        type="button"
                        className={`uploader-tab-btn ${mode === "file" ? "active" : ""}`}
                        onClick={() => setMode("file")}
                    >
                        Upload Video from Device
                    </button>
                    <button
                        type="button"
                        className={`uploader-tab-btn ${mode === "url" ? "active" : ""}`}
                        onClick={() => setMode("url")}
                    >
                        Video / YouTube URL
                    </button>
                </div>
            </div>

            {videoError && (
                <div className="admin-alert-banner error" style={{ marginBottom: "10px" }}>
                    {videoError}
                </div>
            )}

            {mode === "file" ? (
                <div>
                    <input
                        type="file"
                        ref={fileInputRef}
                        accept="video/mp4,video/webm,video/quicktime,video/*"
                        style={{ display: "none" }}
                        onChange={(e) => handleFileSelect(e.target.files[0])}
                    />

                    {!value ? (
                        <div
                            className="direct-upload-box"
                            onClick={() => fileInputRef.current?.click()}
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={handleDrop}
                        >
                            <div className="upload-icon-circle">
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                    <polygon points="23 7 16 12 23 17 23 7" />
                                    <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
                                </svg>
                            </div>
                            <p className="upload-primary-text">
                                Click here to browse a video from your device, or drag &amp; drop it here
                            </p>
                            <span className="upload-sub-text">
                                Supports MP4, WEBM, MOV up to 35 MB (or use Video / YouTube URL for larger videos)
                            </span>
                        </div>
                    ) : (
                        <div className="uploaded-preview-card" style={{ flexWrap: "wrap", gap: "12px" }}>
                            <div className="uploaded-preview-left" style={{ flex: "1 1 280px" }}>
                                {isYouTube ? (
                                    <div style={{ padding: "8px 12px", background: "#f1f5f9", borderRadius: "8px", fontSize: "12.5px", color: "#0f172a", wordBreak: "break-all" }}>
                                        YouTube Video: {value}
                                    </div>
                                ) : (
                                    <video
                                        src={value}
                                        controls
                                        muted
                                        style={{ width: "160px", height: "90px", borderRadius: "8px", objectFit: "cover", background: "#0f172a" }}
                                    />
                                )}
                                <div className="uploaded-preview-info">
                                    <strong>{fileName || (isYouTube ? "YouTube Video Linked" : "Campaign Video Attached")}</strong>
                                    <small>✓ Video ready to publish</small>
                                </div>
                            </div>
                            <div style={{ display: "flex", gap: "8px" }}>
                                <button
                                    type="button"
                                    className="btn-cancel-action"
                                    style={{ padding: "6px 12px", fontSize: "12px" }}
                                    onClick={() => fileInputRef.current?.click()}
                                >
                                    Choose Different Video
                                </button>
                                <button
                                    type="button"
                                    className="btn-remove-upload"
                                    onClick={handleClear}
                                >
                                    ✕ Remove
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            ) : (
                <div>
                    <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                        <input
                            placeholder="Paste MP4 / Cloudinary / YouTube URL (https://...)"
                            className="field-input"
                            value={value.startsWith("data:") ? "" : value}
                            onChange={(e) => onChange(e.target.value)}
                        />
                        {value && (
                            <button type="button" className="btn-remove-upload" onClick={handleClear}>
                                Clear
                            </button>
                        )}
                    </div>
                    {value && !value.startsWith("data:") && (
                        <div style={{ marginTop: "10px", maxWidth: "360px", borderRadius: "10px", overflow: "hidden", border: "1px solid #e5e7eb", background: "#0f172a" }}>
                            {isYouTube ? (
                                <div style={{ padding: "10px 14px", color: "#fff", fontSize: "12.5px" }}>
                                    YouTube Video Linked: {value}
                                </div>
                            ) : (
                                <video src={value} controls muted style={{ width: "100%", maxHeight: "190px", display: "block" }} />
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

// ── Preset Donation Boxes Editor (for campaign preset impact cards) ─────
const PRESET_DEFAULT_TIERS = [
    { amount: "500", label: "Essential Food, Clean Drinking Water, And Dry Blankets", popular: false },
    { amount: "1000", label: "Emergency Survival Kit (Rice, Lentils, And Clean Drinking Water)", popular: false },
    { amount: "2000", label: "Medical Aid To 5 Affected Families", popular: false },
    { amount: "5000", label: "Warm Blankets, Dry Sleeping Mats, And Basic Medical Aid", popular: true },
];

function DonationTiersEditor({ tiers = [], onChange }) {
    const addTier = () => {
        onChange([...tiers, { id: Date.now(), amount: "", label: "", popular: false }]);
    };

    const loadDefaults = () => {
        onChange(PRESET_DEFAULT_TIERS.map((t, i) => ({ ...t, id: Date.now() + i })));
    };

    const removeTier = (index) => {
        onChange(tiers.filter((_, i) => i !== index));
    };

    const updateField = (index, field, value) => {
        const next = tiers.map((t, i) => {
            if (field === "popular") {
                return { ...t, popular: i === index ? Boolean(value) : false };
            }
            return i === index ? { ...t, [field]: value } : t;
        });
        onChange(next);
    };

    return (
        <div className="form-field-group full-width">
            <div className="tiers-editor-header">
                <label className="field-label" style={{ marginBottom: 0 }}>
                    Preset Donation Boxes <span style={{ fontWeight: 400, color: "#888" }}>(shown as selectable impact boxes on the campaign page)</span>
                </label>
                <div className="tiers-editor-actions">
                    {tiers.length === 0 && (
                        <button type="button" className="tiers-template-btn" onClick={loadDefaults}>
                            Load 4 Sample Boxes
                        </button>
                    )}
                    <button type="button" className="tiers-add-btn" onClick={addTier}>
                        + Add Donation Box
                    </button>
                </div>
            </div>

            {tiers.length === 0 && (
                <div className="tiers-empty-hint">
                    No custom donation boxes added yet. Click <strong>+ Add Donation Box</strong> to define custom amounts &amp; what each donation provides (or default preset boxes will be shown).
                </div>
            )}

            <div className="tiers-list">
                {tiers.map((tier, index) => (
                    <div key={tier.id || index} className={`tier-editor-row${tier.popular ? " is-popular" : ""}`}>
                        <div className="tier-badge-col">
                            <span className="tier-index-pill">#{index + 1}</span>
                            {tier.popular && <span className="tier-popular-tag">POPULAR</span>}
                        </div>

                        <div className="tier-fields">
                            <div className="tier-amount-input-wrap">
                                <span className="tier-rupee-prefix">₹</span>
                                <input
                                    className="field-input tier-amount-input"
                                    type="number"
                                    min="1"
                                    placeholder="Amount (e.g. 500)"
                                    value={tier.amount}
                                    onChange={(e) => updateField(index, "amount", e.target.value)}
                                />
                            </div>
                            <input
                                className="field-input tier-desc-input"
                                placeholder="What this donation provides (e.g. Essential Food, Clean Drinking Water, And Dry Blankets)"
                                value={tier.label}
                                onChange={(e) => updateField(index, "label", e.target.value)}
                            />
                            <label className="tier-popular-toggle">
                                <input
                                    type="checkbox"
                                    checked={Boolean(tier.popular)}
                                    onChange={(e) => updateField(index, "popular", e.target.checked)}
                                />
                                <span>Popular</span>
                            </label>
                        </div>

                        <button
                            type="button"
                            className="tier-remove-btn"
                            onClick={() => removeTier(index)}
                            aria-label="Remove donation box"
                        >✕</button>
                    </div>
                ))}
            </div>
        </div>
    );
}

// ── 0. HERO SLIDER PANEL ─────────────────────────────────────────────
function HeroSliderPanel() {
    const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
    const MAX_SLIDES = 4;

    const emptySlide = () => ({ image: "", title: "", subtitle: "", buttonLabel: "Donate Now", buttonLink: "/donate" });

    const [slides, setSlides] = useState([emptySlide()]);
    const [saving, setSaving] = useState(false);
    const [loading, setLoading] = useState(true);
    const [msg, setMsg] = useState(null);
    const fileRefs = useRef([]);

    // Load existing slides
    useEffect(() => {
        fetch(`${BASE_URL}/hero-slides`)
            .then((r) => r.json())
            .then((d) => {
                if (d?.slides?.length > 0) {
                    setSlides(d.slides.map((s) => ({ ...emptySlide(), ...s })));
                }
            })
            .catch(() => { })
            .finally(() => setLoading(false));
    }, []);

    const addSlide = () => {
        if (slides.length >= MAX_SLIDES) return;
        setSlides((prev) => [...prev, emptySlide()]);
    };

    const removeSlide = (i) => {
        setSlides((prev) => prev.filter((_, idx) => idx !== i));
    };

    const updateSlide = (i, field, value) => {
        setSlides((prev) => prev.map((s, idx) => idx === i ? { ...s, [field]: value } : s));
    };

    const handleImageFile = (i, file) => {
        if (!file || !file.type.startsWith("image/")) return;
        const reader = new FileReader();
        reader.onload = (e) => updateSlide(i, "image", e.target.result);
        reader.readAsDataURL(file);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        setMsg(null);

        try {
            // Upload any base64 images to Cloudinary first
            const uploaded = [];
            for (let i = 0; i < slides.length; i++) {
                const s = slides[i];
                if (!s.title.trim()) { setMsg({ type: "error", text: `Slide ${i + 1}: Title is required.` }); setSaving(false); return; }
                if (!s.image) { setMsg({ type: "error", text: `Slide ${i + 1}: Please upload an image.` }); setSaving(false); return; }

                setMsg({ type: "info", text: `Uploading image ${i + 1}/${slides.length}...` });
                const imgUrl = s.image.startsWith("data:")
                    ? await uploadToCloudinary(s.image, "sewaam/hero-slider")
                    : s.image;

                uploaded.push({ ...s, image: imgUrl });
            }

            setMsg({ type: "info", text: "Saving slides..." });
            const res = await fetch(`${BASE_URL}/hero-slides`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ slides: uploaded }),
            });
            const data = await res.json();
            if (!data.success) throw new Error(data.message || "Save failed");

            setSlides(data.slides.map((s) => ({ ...emptySlide(), ...s })));
            setMsg({ type: "success", text: "Home top banner updated. Changes are live on the home page." });
        } catch (err) {
            setMsg({ type: "error", text: err.message });
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div style={{ padding: "40px", textAlign: "center", color: "#666" }}>Loading slides…</div>;

    return (
        <div>
            <div className="panel-action-bar">
                <div>
                    <h3 style={{ margin: 0, fontSize: "16px", fontWeight: "700" }}>
                        Hero Slider — Home Page Banner
                    </h3>
                    <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#666" }}>
                        Upload up to 4 images. They auto-rotate on the home page with title and description.
                    </p>
                </div>
                {slides.length < MAX_SLIDES && (
                    <button className="btn-primary-action" type="button" onClick={addSlide}>
                        + Add Slide ({slides.length}/{MAX_SLIDES})
                    </button>
                )}
            </div>

            {msg && <div className={`admin-alert-banner ${msg.type}`}>{msg.text}</div>}

            <form onSubmit={handleSave}>
                <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                    {slides.map((slide, i) => (
                        <div key={i} className="admin-card-form" style={{ position: "relative", padding: "24px" }}>
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
                                <h4 style={{ margin: 0, fontSize: "14px", fontWeight: "700", color: "#171717" }}>
                                    Slide {i + 1}
                                </h4>
                                {slides.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={() => removeSlide(i)}
                                        className="btn-remove-upload"
                                    >
                                        Remove Slide
                                    </button>
                                )}
                            </div>

                            <div className="form-fields-grid">
                                {/* Image uploader */}
                                <div className="form-field-group full-width">
                                    <label className="field-label">Slide Image *</label>
                                    
                                    {/* Important Note about image dimensions */}
                                    <div style={{ 
                                        padding: "12px 16px", 
                                        background: "#fffbeb", 
                                        border: "2px solid #fbbf24",
                                        borderRadius: "10px",
                                        marginBottom: "12px",
                                        display: "flex",
                                        alignItems: "flex-start",
                                        gap: "12px"
                                    }}>
                                        <div style={{ 
                                            fontSize: "20px",
                                            lineHeight: "1",
                                            flexShrink: 0
                                        }}>⚠️</div>
                                        <div>
                                            <div style={{ 
                                                fontSize: "13px", 
                                                fontWeight: "700", 
                                                color: "#92400e",
                                                marginBottom: "4px"
                                            }}>
                                                Important: Use Exact Image Size
                                            </div>
                                            <div style={{ 
                                                fontSize: "12px", 
                                                color: "#78350f",
                                                lineHeight: "1.5"
                                            }}>
                                                Please upload images with <strong>1920 × 520 pixels</strong> dimensions to ensure the complete image is visible without cropping faces or important parts. Use photo editing software to resize your image before uploading.
                                            </div>
                                        </div>
                                    </div>

                                    <input
                                        type="file"
                                        accept="image/*"
                                        style={{ display: "none" }}
                                        ref={(el) => { fileRefs.current[i] = el; }}
                                        onChange={(e) => handleImageFile(i, e.target.files[0])}
                                    />
                                    {!slide.image ? (
                                        <div
                                            className="direct-upload-box"
                                            onClick={() => fileRefs.current[i]?.click()}
                                            onDragOver={(e) => e.preventDefault()}
                                            onDrop={(e) => { e.preventDefault(); handleImageFile(i, e.dataTransfer.files[0]); }}
                                        >
                                            <div className="upload-icon-circle">
                                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                                    <polyline points="17 8 12 3 7 8" />
                                                    <line x1="12" y1="3" x2="12" y2="15" />
                                                </svg>
                                            </div>
                                            <div className="upload-prompt-text">Click to upload slide image (JPG, PNG, WEBP)</div>
                                            <div className="upload-sub-text">Recommended: 1920 × 520 px (wide landscape format)</div>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="uploaded-preview-banner" style={{ alignItems: "flex-start" }}>
                                                <div className="uploaded-preview-left">
                                                    <img
                                                        src={slide.image}
                                                        alt={`Slide ${i + 1}`}
                                                        style={{ width: "120px", height: "68px", objectFit: "cover", borderRadius: "8px", border: "1px solid #e5e5e7" }}
                                                    />
                                                </div>
                                                <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                                                    <button type="button" className="btn-cancel-action" style={{ padding: "6px 12px", fontSize: "12px" }} onClick={() => fileRefs.current[i]?.click()}>
                                                        Change Image
                                                    </button>
                                                    <button type="button" className="btn-remove-upload" onClick={() => updateSlide(i, "image", "")}>✕ Remove</button>
                                                </div>
                                            </div>
                                        </>
                                    )}
                                </div>

                                {/* Title */}
                                <div className="form-field-group full-width">
                                    <label className="field-label">Slide Title *</label>
                                    <input
                                        className="field-input"
                                        placeholder="e.g. Help Feed & Care for Animals Who Have No One"
                                        value={slide.title}
                                        onChange={(e) => updateSlide(i, "title", e.target.value)}
                                        required
                                    />
                                </div>

                                {/* Subtitle */}
                                <div className="form-field-group full-width">
                                    <label className="field-label">Subtitle / Description</label>
                                    <textarea
                                        className="field-input"
                                        rows="2"
                                        placeholder="Short description shown below the title on the slider."
                                        value={slide.subtitle}
                                        onChange={(e) => updateSlide(i, "subtitle", e.target.value)}
                                        style={{ resize: "vertical" }}
                                    />
                                </div>

                                {/* Button */}
                                <div className="form-field-group">
                                    <label className="field-label">Button Label</label>
                                    <input
                                        className="field-input"
                                        placeholder="Donate Now"
                                        value={slide.buttonLabel}
                                        onChange={(e) => updateSlide(i, "buttonLabel", e.target.value)}
                                    />
                                </div>

                                <div className="form-field-group">
                                    <label className="field-label">Button Link</label>
                                    <input
                                        className="field-input"
                                        placeholder="/donate or /campaigns/slug"
                                        value={slide.buttonLink}
                                        onChange={(e) => updateSlide(i, "buttonLink", e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div style={{ marginTop: "24px", display: "flex", gap: "12px", alignItems: "center" }}>
                    <button
                        type="submit"
                        className="btn-primary-action"
                        disabled={saving}
                        style={{ minWidth: "180px" }}
                    >
                        {saving ? "Saving…" : "Save & Publish Banner"}
                    </button>
                    <span style={{ fontSize: "12.5px", color: "#888" }}>
                        Changes go live on the home page immediately after saving.
                    </span>
                </div>
            </form>
        </div>
    );
}

// ── 0c. OUR STORIES PHOTO / VIDEO SLIDER PANEL (Below Voices of Trust) ───────
function StorySlidesPanel() {
    const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
    const MAX_SLIDES = 12;

    const emptySlide = () => ({
        image: "",
        mediaType: "image",
        title: "",
        message: "",
        iconType: "heart",
    });

    const [slides, setSlides] = useState([emptySlide()]);
    const [saving, setSaving] = useState(false);
    const [loading, setLoading] = useState(true);
    const [msg, setMsg] = useState(null);
    const videoFileRefs = useRef([]);

    useEffect(() => {
        fetch(`${BASE_URL}/story-slides`)
            .then((r) => r.json())
            .then((d) => {
                if (d?.slides?.length > 0) {
                    setSlides(d.slides.map((s) => ({ ...emptySlide(), ...s })));
                    try {
                        localStorage.setItem("sewaam_story_slides", JSON.stringify(d.slides));
                    } catch (_) { }
                } else {
                    const local = JSON.parse(localStorage.getItem("sewaam_story_slides") || "[]");
                    if (local.length > 0) setSlides(local.map((s) => ({ ...emptySlide(), ...s })));
                }
            })
            .catch(() => {
                try {
                    const local = JSON.parse(localStorage.getItem("sewaam_story_slides") || "[]");
                    if (local.length > 0) setSlides(local.map((s) => ({ ...emptySlide(), ...s })));
                } catch (_) { }
            })
            .finally(() => setLoading(false));
    }, []);

    const addSlide = () => {
        if (slides.length >= MAX_SLIDES) return;
        setSlides((prev) => [...prev, emptySlide()]);
    };

    const removeSlide = (idx) => {
        setSlides((prev) => prev.filter((_, i) => i !== idx));
    };

    const updateSlide = (idx, field, value) => {
        setSlides((prev) => prev.map((s, i) => (i === idx ? { ...s, [field]: value } : s)));
    };

    const handleVideoFileSelect = (idx, file) => {
        if (!file) return;
        if (!file.type.startsWith("video/")) {
            setMsg({ type: "error", text: "Please select a valid video file (MP4, WEBM, MOV)." });
            return;
        }
        if (file.size > 35 * 1024 * 1024) {
            setMsg({ type: "error", text: "Video file too large (max 35 MB for direct upload; paste a video/YouTube URL for larger videos)." });
            return;
        }
        const reader = new FileReader();
        reader.onload = (e) => {
            setSlides((prev) =>
                prev.map((s, i) => (i === idx ? { ...s, mediaType: "video", image: e.target.result } : s))
            );
        };
        reader.readAsDataURL(file);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        setMsg(null);

        try {
            const uploaded = [];
            for (let i = 0; i < slides.length; i++) {
                const s = slides[i];
                if (!s.title.trim()) {
                    setMsg({ type: "error", text: `Story Slide ${i + 1}: Please enter a title.` });
                    setSaving(false);
                    return;
                }
                if (!s.message.trim()) {
                    setMsg({ type: "error", text: `Story Slide ${i + 1}: Please enter a short message.` });
                    setSaving(false);
                    return;
                }
                if (!s.image) {
                    setMsg({
                        type: "error",
                        text: `Story Slide ${i + 1}: Please upload or paste a ${s.mediaType === "video" ? "video" : "photo"}.`,
                    });
                    setSaving(false);
                    return;
                }

                setMsg({
                    type: "info",
                    text: `Uploading story ${s.mediaType === "video" ? "video" : "photo"} ${i + 1}/${slides.length}...`,
                });
                const mediaUrl = s.image.startsWith("data:")
                    ? await uploadToCloudinary(s.image, "sewaam/story-slides")
                    : s.image;

                uploaded.push({
                    ...s,
                    mediaType: s.mediaType === "video" ? "video" : "image",
                    image: mediaUrl,
                    order: i,
                });
            }

            try {
                localStorage.setItem("sewaam_story_slides", JSON.stringify(uploaded));
                window.dispatchEvent(new Event("sewaam_stories_updated"));
            } catch (_) { }

            setMsg({ type: "info", text: "Saving Our Stories slider..." });
            const res = await fetch(`${BASE_URL}/story-slides`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ slides: uploaded }),
            });
            const data = await res.json();
            if (!data.success) throw new Error(data.message || "Save failed");

            setSlides(data.slides.map((s) => ({ ...emptySlide(), ...s })));
            try {
                localStorage.setItem("sewaam_story_slides", JSON.stringify(data.slides));
                window.dispatchEvent(new Event("sewaam_stories_updated"));
            } catch (_) { }
            setMsg({ type: "success", text: "Our Stories slides published! Live below Voices of Trust on the home page." });
        } catch (err) {
            setMsg({ type: "error", text: err.message || "Saved locally; server sync failed." });
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div style={{ padding: "40px", textAlign: "center", color: "#666" }}>Loading story slides…</div>;

    return (
        <div>
            <div className="panel-action-bar">
                <div>
                    <h3 style={{ margin: 0, fontSize: "16px", fontWeight: "700" }}>
                        Our Stories Slider — Photos &amp; Videos with Message
                    </h3>
                    <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#666" }}>
                        Add up to {MAX_SLIDES} story photos or videos with a title and message shown below Voices of Trust.
                    </p>
                </div>
                {slides.length < MAX_SLIDES && (
                    <button className="btn-primary-action" type="button" onClick={addSlide}>
                        + Add Story Slide ({slides.length}/{MAX_SLIDES})
                    </button>
                )}
            </div>

            {msg && <div className={`admin-alert-banner ${msg.type}`}>{msg.text}</div>}

            <form onSubmit={handleSave}>
                <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                    {slides.map((slide, i) => (
                        <div key={i} className="admin-card-form" style={{ padding: "24px" }}>
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px", flexWrap: "wrap", gap: "10px" }}>
                                <h4 style={{ margin: 0, fontSize: "14.5px", fontWeight: "700", color: "#15803d" }}>
                                    Story Card #{i + 1}
                                </h4>

                                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                    <div className="image-uploader-tabs">
                                        <button
                                            type="button"
                                            className={`uploader-tab-btn ${slide.mediaType !== "video" ? "active" : ""}`}
                                            onClick={() => updateSlide(i, "mediaType", "image")}
                                        >
                                            Photo / Image
                                        </button>
                                        <button
                                            type="button"
                                            className={`uploader-tab-btn ${slide.mediaType === "video" ? "active" : ""}`}
                                            onClick={() => updateSlide(i, "mediaType", "video")}
                                        >
                                            Video
                                        </button>
                                    </div>

                                    {slides.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() => removeSlide(i)}
                                            className="btn-remove-upload"
                                        >
                                            Remove
                                        </button>
                                    )}
                                </div>
                            </div>

                            <div className="form-fields-grid">
                                {slide.mediaType === "video" ? (
                                    <div className="form-field-group full-width">
                                        <label className="field-label">Story Video (Upload MP4/WEBM or Paste Video / YouTube URL) *</label>
                                        <input
                                            type="file"
                                            accept="video/mp4,video/webm,video/quicktime,video/*"
                                            style={{ display: "none" }}
                                            ref={(el) => { videoFileRefs.current[i] = el; }}
                                            onChange={(e) => handleVideoFileSelect(i, e.target.files[0])}
                                        />

                                        <div style={{ display: "flex", gap: "10px", alignItems: "center", marginBottom: "10px", flexWrap: "wrap" }}>
                                            <button
                                                type="button"
                                                className="btn-cancel-action"
                                                onClick={() => videoFileRefs.current[i]?.click()}
                                            >
                                                Upload Video from Device
                                            </button>
                                            <input
                                                className="field-input"
                                                style={{ flex: 1, minWidth: "240px" }}
                                                placeholder="Or paste MP4 / Cloudinary / YouTube link (e.g. https://...)"
                                                value={slide.image.startsWith("data:") ? "" : slide.image}
                                                onChange={(e) => updateSlide(i, "image", e.target.value)}
                                            />
                                            {slide.image && (
                                                <button
                                                    type="button"
                                                    className="btn-remove-upload"
                                                    onClick={() => updateSlide(i, "image", "")}
                                                >
                                                    Clear
                                                </button>
                                            )}
                                        </div>

                                        {slide.image && (
                                            <div style={{ borderRadius: "10px", overflow: "hidden", border: "1px solid #e5e7eb", background: "#0f172a", maxWidth: "360px" }}>
                                                {/youtube\.com|youtu\.be/i.test(slide.image) ? (
                                                    <div style={{ padding: "12px 14px", color: "#fff", fontSize: "12.5px" }}>
                                                        YouTube Video Linked: {slide.image}
                                                    </div>
                                                ) : (
                                                    <video
                                                        src={slide.image}
                                                        controls
                                                        muted
                                                        style={{ width: "100%", maxHeight: "190px", display: "block" }}
                                                    />
                                                )}
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <DirectImageUploader
                                        value={slide.image}
                                        onChange={(val) => updateSlide(i, "image", val)}
                                        label="Story Image"
                                    />
                                )}

                                <div className="form-field-group">
                                    <label className="field-label">Card Title *</label>
                                    <input
                                        className="field-input"
                                        placeholder="e.g. Gau Seva"
                                        value={slide.title}
                                        onChange={(e) => updateSlide(i, "title", e.target.value)}
                                        required
                                    />
                                </div>

                                <div className="form-field-group">
                                    <label className="field-label">Category Icon</label>
                                    <select
                                        className="field-input"
                                        value={slide.iconType || "heart"}
                                        onChange={(e) => updateSlide(i, "iconType", e.target.value)}
                                    >
                                        <option value="cow">Gau Seva / Cow Care</option>
                                        <option value="paw">Feeding Stray Animals</option>
                                        <option value="community">Support for the Needy</option>
                                        <option value="meal">Food Distribution</option>
                                        <option value="heart">General Kindness</option>
                                    </select>
                                </div>

                                <div className="form-field-group full-width">
                                    <label className="field-label">Message / Caption *</label>
                                    <input
                                        className="field-input"
                                        placeholder="e.g. Care, Feed & Protect Our Cows"
                                        value={slide.message}
                                        onChange={(e) => updateSlide(i, "message", e.target.value)}
                                        required
                                    />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div style={{ marginTop: "24px", display: "flex", gap: "12px", alignItems: "center" }}>
                    <button
                        type="submit"
                        className="btn-primary-action"
                        disabled={saving}
                        style={{ minWidth: "200px" }}
                    >
                        {saving ? "Saving…" : "Save & Publish Stories"}
                    </button>
                    <span style={{ fontSize: "12.5px", color: "#64748b" }}>
                        Appears immediately below Voices of Trust on the home page.
                    </span>
                </div>
            </form>
        </div>
    );
}

// ── 1. CAMPAIGNS (DONATION CAUSES) PANEL ─────────────────────────────
function CampaignsPanel() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [saving, setSaving] = useState(false);
    const [msg, setMsg] = useState(null);
    const [editId, setEditId] = useState(null); // null = create, id = edit

    const [form, setForm] = useState({
        title: "",
        slug: "",
        targetAmount: "",
        category: "Elders",
        image: "",
        videoUrl: "",
        donationTiers: [],
        description: "",
        status: "Active",
        featured: true,
        hasTaxBenefit: true,
    });

    const load = () => {
        setLoading(true);

        api("/campaigns")
            .then((d) => {
                const apiItems = d.campaigns || [];
                // Always show MongoDB data as source of truth; sync localStorage
                try {
                    localStorage.setItem("sewaam_custom_campaigns", JSON.stringify(apiItems));
                } catch (_) { }
                setItems(apiItems);
            })
            .catch(() => {
                // API failed — fall back to localStorage but strip stale custom_ items
                let localCampaigns = [];
                try {
                    const raw = JSON.parse(localStorage.getItem("sewaam_custom_campaigns") || "[]");
                    localCampaigns = raw.filter((c) => !String(c._id || "").startsWith("custom_"));
                } catch (_) { }
                setItems(localCampaigns);
            })
            .finally(() => setLoading(false));
    };

    useEffect(load, []);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setForm((prev) => {
            const next = { ...prev, [name]: type === "checkbox" ? checked : value };
            if (name === "title" && !prev.slugManuallyEdited) {
                next.slug = value
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, "-")
                    .replace(/(^-|-$)/g, "");
            }
            return next;
        });
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        setSaving(true);
        setMsg(null);

        try {
            setMsg({ type: "info", text: "Uploading cover image..." });
            // 1. Upload cover image to Cloudinary
            const coverUrl = await uploadToCloudinary(form.image, "sewaam/campaigns");

            // 2. Upload campaign video to Cloudinary if uploaded as data URI
            let uploadedVideoUrl = (form.videoUrl || "").trim();
            if (uploadedVideoUrl.startsWith("data:")) {
                setMsg({ type: "info", text: "Uploading campaign video..." });
                uploadedVideoUrl = await uploadToCloudinary(uploadedVideoUrl, "sewaam/videos");
            }

            // 3. Prepare preset donation boxes
            const cleanTiers = (form.donationTiers || [])
                .map((t) => ({
                    amount: Number(t.amount),
                    label: String(t.label || "").trim(),
                    popular: Boolean(t.popular),
                }))
                .filter((t) => Number.isFinite(t.amount) && t.amount >= 1);

            setMsg({ type: "info", text: "Saving campaign..." });

            const newCampaign = {
                title: form.title.trim(),
                slug: (form.slug || form.title).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || `cause-${Date.now()}`,
                targetAmount: Number(form.targetAmount) || 100000,
                raisedAmount: 0,
                donorsCount: 0,
                category: form.category || "Community",
                image: coverUrl,
                videoUrl: uploadedVideoUrl,
                donationTiers: cleanTiers,
                description: form.description || "",
                status: form.status || "Active",
                featured: Boolean(form.featured),
                hasTaxBenefit: Boolean(form.hasTaxBenefit),
            };

            // Save to backend API (MongoDB will generate proper _id)
            let savedCampaign;
            try {
                const response = await api("/campaigns", {
                    method: "POST",
                    body: JSON.stringify(newCampaign),
                });
                savedCampaign = response.campaign;
            } catch (apiErr) {
                throw new Error(apiErr.message || "Failed to save campaign to database");
            }

            // Also save to localStorage for immediate display
            try {
                const currentList = JSON.parse(localStorage.getItem("sewaam_custom_campaigns") || "[]");
                localStorage.setItem("sewaam_custom_campaigns", JSON.stringify([savedCampaign, ...currentList]));
            } catch (_) { }

            setMsg({ type: "success", text: "Donation cause published successfully and is now live on the website." });
            setShowForm(false);
            setForm({
                title: "", slug: "", targetAmount: "", category: "Elders",
                image: "", videoUrl: "", donationTiers: [], description: "",
                status: "Active", featured: true, hasTaxBenefit: true,
            });
            load();
        } catch (err) {
            setMsg({ type: "error", text: err.message || "Failed to publish campaign." });
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this campaign?")) return;
        try {
            const currentList = JSON.parse(localStorage.getItem("sewaam_custom_campaigns") || "[]");
            localStorage.setItem("sewaam_custom_campaigns", JSON.stringify(currentList.filter((c) => c._id !== id)));
        } catch (_) { }

        try {
            await api(`/campaigns/${id}`, { method: "DELETE" });
        } catch (_) { }

        load();
    };

    const handleEdit = (campaign) => {
        setEditId(campaign._id);
        setForm({
            title: campaign.title || "",
            slug: campaign.slug || "",
            targetAmount: campaign.targetAmount || "",
            category: campaign.category || "Elders",
            image: campaign.image || "",
            videoUrl: campaign.videoUrl || "",
            donationTiers: (campaign.donationTiers || []).map((t, i) => ({
                id: t._id || i,
                amount: t.amount ?? "",
                label: t.label || "",
                popular: Boolean(t.popular),
            })),
            description: campaign.description || "",
            status: campaign.status || "Active",
            featured: campaign.featured !== false,
            hasTaxBenefit: campaign.hasTaxBenefit !== false,
        });
        setShowForm(true);
        setMsg(null);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        setSaving(true);
        setMsg(null);

        try {
            setMsg({ type: "info", text: "Uploading cover image..." });

            // Upload cover if changed (base64) or keep existing URL
            const coverUrl = form.image?.startsWith("data:")
                ? await uploadToCloudinary(form.image, "sewaam/campaigns")
                : form.image;

            // Upload campaign video if changed (base64) or keep existing URL
            let uploadedVideoUrl = (form.videoUrl || "").trim();
            if (uploadedVideoUrl.startsWith("data:")) {
                setMsg({ type: "info", text: "Uploading campaign video..." });
                uploadedVideoUrl = await uploadToCloudinary(uploadedVideoUrl, "sewaam/videos");
            }

            const cleanTiers = (form.donationTiers || [])
                .map((t) => ({
                    amount: Number(t.amount),
                    label: String(t.label || "").trim(),
                    popular: Boolean(t.popular),
                }))
                .filter((t) => Number.isFinite(t.amount) && t.amount >= 1);

            setMsg({ type: "info", text: "Saving changes..." });

            const updated = {
                title: form.title.trim(),
                slug: form.slug || form.title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
                targetAmount: Number(form.targetAmount) || 100000,
                category: form.category || "Community",
                image: coverUrl,
                videoUrl: uploadedVideoUrl,
                donationTiers: cleanTiers,
                description: form.description || "",
                status: form.status || "Active",
                featured: Boolean(form.featured),
                hasTaxBenefit: Boolean(form.hasTaxBenefit),
            };

            await api(`/campaigns/${editId}`, {
                method: "PUT",
                body: JSON.stringify(updated),
            });

            // Update localStorage too
            try {
                const currentList = JSON.parse(localStorage.getItem("sewaam_custom_campaigns") || "[]");
                const updatedList = currentList.map((c) => c._id === editId ? { ...c, ...updated } : c);
                localStorage.setItem("sewaam_custom_campaigns", JSON.stringify(updatedList));
            } catch (_) { }

            setMsg({ type: "success", text: "Campaign updated successfully." });
            setShowForm(false);
            setEditId(null);
            setForm({ title: "", slug: "", targetAmount: "", category: "Elders", image: "", videoUrl: "", donationTiers: [], description: "", status: "Active", featured: true, hasTaxBenefit: true });
            load();
        } catch (err) {
            setMsg({ type: "error", text: err.message || "Failed to update campaign." });
        } finally {
            setSaving(false);
        }
    };

    return (
        <div>
            <div className="panel-action-bar">
                <div>
                    <h3 style={{ margin: 0, fontSize: "16px", fontWeight: "700" }}>
                        All Donation Causes ({items.length})
                    </h3>
                </div>
                <button
                    className={showForm ? "btn-cancel-action" : "btn-primary-action"}
                    onClick={() => {
                        if (showForm) {
                            setShowForm(false);
                            setEditId(null);
                            setForm({ title: "", slug: "", targetAmount: "", category: "Elders", image: "", videoUrl: "", donationTiers: [], description: "", status: "Active", featured: true, hasTaxBenefit: true });
                        } else {
                            setShowForm(true);
                        }
                    }}
                >
                    {showForm ? "Cancel" : "+ Create New Donation Cause"}
                </button>
            </div>

            {msg && <div className={`admin-alert-banner ${msg.type}`}>{msg.text}</div>}

            {showForm && (
                <form onSubmit={editId ? handleUpdate : handleCreate} className="admin-card-form">
                    <h4 className="form-header-title">{editId ? "Edit Donation Cause" : "Create a New Donation Cause"}</h4>

                    <div className="form-fields-grid">
                        <div className="form-field-group">
                            <label className="field-label">Campaign / Cause Title *</label>
                            <input
                                name="title"
                                placeholder="e.g. Their Home Is Gone! These Elders Have No Shelter!"
                                className="field-input"
                                value={form.title}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-field-group">
                            <label className="field-label">URL Slug *</label>
                            <input
                                name="slug"
                                placeholder="e.g. elders-shelter-drive"
                                className="field-input"
                                value={form.slug}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-field-group">
                            <label className="field-label">Fundraising Target Amount (₹) *</label>
                            <input
                                name="targetAmount"
                                type="number"
                                min="1"
                                placeholder="e.g. 5000000 (50 Lakhs)"
                                className="field-input"
                                value={form.targetAmount}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-field-group">
                            <label className="field-label">Category *</label>
                            <select
                                name="category"
                                className="field-select"
                                value={form.category}
                                onChange={handleChange}
                            >
                                <option value="Elders">Elders &amp; Senior Citizens</option>
                                <option value="Children">Child Education &amp; Health</option>
                                <option value="Animals">Animal Welfare &amp; Rescue</option>
                                <option value="Heritage">Heritage &amp; Temple Restoration</option>
                                <option value="Healthcare">Medical &amp; Cancer Care</option>
                                <option value="Food">Food &amp; Nutrition Relief</option>
                                <option value="Community">Community &amp; Shelter</option>
                                <option value="Other">Other Causes</option>
                            </select>
                        </div>

                        <DirectImageUploader
                            value={form.image}
                            onChange={(img) => setForm((f) => ({ ...f, image: img }))}
                            label="Campaign Photo / Cover Image"
                        />

                        <DirectVideoUploader
                            value={form.videoUrl}
                            onChange={(vid) => setForm((f) => ({ ...f, videoUrl: vid }))}
                            label="Campaign Video (Optional)"
                        />

                        {/* ── Preset Donation Boxes ── */}
                        <DonationTiersEditor
                            tiers={form.donationTiers}
                            onChange={(tiers) => setForm((f) => ({ ...f, donationTiers: tiers }))}
                        />

                        <div className="form-field-group full-width">
                            <label className="field-label">Description / Cause Story *</label>
                            <textarea
                                name="description"
                                placeholder="Describe why this cause needs immediate support and how funds will be used..."
                                className="field-textarea"
                                value={form.description}
                                onChange={handleChange}
                                required
                                rows={3}
                            />
                        </div>
                    </div>

                    <div className="form-checkbox-row">
                        <label className="checkbox-item">
                            <input
                                type="checkbox"
                                name="hasTaxBenefit"
                                checked={form.hasTaxBenefit}
                                onChange={handleChange}
                            />
                            80G Tax Benefit Eligible
                        </label>

                        <label className="checkbox-item">
                            <input
                                type="checkbox"
                                name="featured"
                                checked={form.featured}
                                onChange={handleChange}
                            />
                            Feature on Homepage
                        </label>

                        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: "8px" }}>
                            <label className="field-label">Status:</label>
                            <select
                                name="status"
                                className="field-select"
                                style={{ width: "auto", padding: "6px 12px" }}
                                value={form.status}
                                onChange={handleChange}
                            >
                                <option value="Active">Active (Public)</option>
                                <option value="Draft">Draft (Hidden)</option>
                                <option value="Completed">Completed</option>
                            </select>
                        </div>
                    </div>

                    <button type="submit" className="btn-primary-action" disabled={saving}>
                        {saving
                            ? (editId ? "Saving Changes…" : "Uploading images & Publishing…")
                            : (editId ? "Save Changes" : "Publish Donation Cause")}
                    </button>
                </form>
            )}

            {loading ? (
                <p>Loading causes…</p>
            ) : (
                <div className="table-responsive-box">
                    <table className="modern-admin-table">
                        <thead>
                            <tr>
                                <th>Cause &amp; Photo</th>
                                <th>Category</th>
                                <th>Status</th>
                                <th>Raised</th>
                                <th>Target Goal</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.map((c) => (
                                <tr key={c._id}>
                                    <td>
                                        <div className="table-media-cell">
                                            {c.image ? (
                                                <img src={c.image} alt={c.title} className="table-media-thumb" />
                                            ) : (
                                                <div className="table-media-thumb" style={{ background: "#eee", display: "flex", alignItems: "center", justifyContent: "center" }}>🤝</div>
                                            )}
                                            <span className="table-media-title">{c.title}</span>
                                        </div>
                                    </td>
                                    <td>{c.category}</td>
                                    <td>
                                        <span className={`badge-tag badge-${(c.status || "active").toLowerCase()}`}>
                                            {c.status || "Active"}
                                        </span>
                                    </td>
                                    <td><strong>₹{(c.raisedAmount || 0).toLocaleString("en-IN")}</strong></td>
                                    <td>₹{(c.targetAmount || 0).toLocaleString("en-IN")}</td>
                                    <td>
                                        <div style={{ display: "flex", gap: "8px" }}>
                                            <button className="btn-edit-row" onClick={() => handleEdit(c)}>
                                                Edit
                                            </button>
                                            <button className="btn-delete-row" onClick={() => handleDelete(c._id)}>
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {items.length === 0 && (
                        <p style={{ textAlign: "center", padding: "30px", color: "#888" }}>
                            No custom campaigns found yet. Click <strong>&quot;+ Create New Donation Cause&quot;</strong> to add one!
                        </p>
                    )}
                </div>
            )}
        </div>
    );
}

// ── 4. RECEIVED DONATIONS PANEL ──────────────────────────────────────
function DonationsPanel() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [page, setPage] = useState(1);
    const [selectedDonation, setSelectedDonation] = useState(null);
    const [receiptDonation, setReceiptDonation] = useState(null);
    const [editEmail, setEditEmail] = useState("");
    const [isEditing, setIsEditing] = useState(false);
    const [saving, setSaving] = useState(false);

    const handleUpdateEmail = async (id, newEmail) => {
        if (!newEmail || !newEmail.includes("@")) return;
        setSaving(true);
        try {
            await api(`/donations/${id}`, {
                method: "PUT",
                body: JSON.stringify({ email: newEmail.trim().toLowerCase() }),
            }).catch(() => { });

            // Update local state items
            setItems((prev) =>
                prev.map((d) =>
                    (d._id === id || d.receiptNo === id || d.receiptNumber === id)
                        ? { ...d, email: newEmail.trim().toLowerCase() }
                        : d
                )
            );
            if (selectedDonation) {
                setSelectedDonation((prev) => ({ ...prev, email: newEmail.trim().toLowerCase() }));
            }

            // Update localStorage history
            try {
                const history = JSON.parse(localStorage.getItem("sewaam_donations_history") || "[]");
                const updatedHist = history.map((d) =>
                    (d._id === id || d.receiptNo === id || d.receiptNumber === id)
                        ? { ...d, email: newEmail.trim().toLowerCase() }
                        : d
                );
                localStorage.setItem("sewaam_donations_history", JSON.stringify(updatedHist));
            } catch (_) { }

            setIsEditing(false);
        } finally {
            setSaving(false);
        }
    };

    const handleUpdateStatus = async (id, newStatus) => {
        setSaving(true);
        try {
            await api(`/donations/${id}`, {
                method: "PUT",
                body: JSON.stringify({ paymentStatus: newStatus }),
            }).catch(() => { });

            // Update local state items
            setItems((prev) =>
                prev.map((d) =>
                    (d._id === id || d.receiptNo === id || d.receiptNumber === id)
                        ? { ...d, paymentStatus: newStatus }
                        : d
                )
            );
            if (selectedDonation) {
                setSelectedDonation((prev) => ({ ...prev, paymentStatus: newStatus }));
            }

            // Update localStorage history
            try {
                const history = JSON.parse(localStorage.getItem("sewaam_donations_history") || "[]");
                const updatedHist = history.map((d) =>
                    (d._id === id || d.receiptNo === id || d.receiptNumber === id)
                        ? { ...d, paymentStatus: newStatus }
                        : d
                );
                localStorage.setItem("sewaam_donations_history", JSON.stringify(updatedHist));
            } catch (_) { }
        } finally {
            setSaving(false);
        }
    };

    const loadDonations = () => {
        setLoading(true);
        // 1. Fetch from backend API
        api("/donations")
            .then((d) => {
                const apiList = Array.isArray(d.donations) ? d.donations : [];
                // 2. Also merge with any local/recent donations
                const localList = getLocalDonations();
                const merged = [...apiList];
                for (const loc of localList) {
                    const match = merged.some(
                        (a) =>
                            (loc.receiptNo && (a.receiptNo === loc.receiptNo || a.receiptNumber === loc.receiptNo)) ||
                            (loc.transactionId && (a.transactionId === loc.transactionId || a.paymentId === loc.transactionId)) ||
                            a._id === loc._id
                    );
                    if (!match) merged.push(loc);
                }
                // Sort newest donation strictly first
                merged.sort((a, b) => {
                    const timeA = new Date(a.createdAt || a.date || 0).getTime();
                    const timeB = new Date(b.createdAt || b.date || 0).getTime();
                    return timeB - timeA;
                });
                setItems(merged);
            })
            .catch(() => {
                // If API fails, fall back to local donations
                const localList = getLocalDonations();
                localList.sort((a, b) => {
                    const timeA = new Date(a.createdAt || a.date || 0).getTime();
                    const timeB = new Date(b.createdAt || b.date || 0).getTime();
                    return timeB - timeA;
                });
                setItems(localList);
            })
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        loadDonations();
    }, []);

    const handlePrintReceipt = (d) => {
        setReceiptDonation({
            name: d.donorName || d.name || "Donor",
            amount: Number(d.amount) || 0,
            campaign: typeof d.campaign === "string" ? d.campaign : (d.campaign?.title || "General Donation"),
            transactionId: d.transactionId || d.paymentId || (d._id ? `TXN-${String(d._id).slice(-8)}` : "TXN-DIRECT"),
            date: d.date || (d.createdAt
                ? new Date(d.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "2-digit", year: "numeric" })
                : new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "2-digit", year: "numeric" })),
            panNumber: d.panNumber || "",
            receiptNo: d.receiptNo || d.receiptNumber || (d._id ? `SWM-${String(d._id).slice(-8).toUpperCase()}` : `SWM-${Date.now().toString(36).toUpperCase()}`),
            want80G: true,
        });
    };

    const handlePrintDirect = () => {
        const printContent = document.getElementById("receipt-80g");
        if (!printContent) return;

        const win = window.open("", "_blank", "width=800,height=900");
        win.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8" />
                <title>80G Tax Receipt — Sewaam Foundation</title>
                <style>
                    * { box-sizing: border-box; margin: 0; padding: 0; }
                    body { background: #fff; font-family: 'Times New Roman', serif; }
                    @page { margin: 15mm; size: A4; }
                    @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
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

    // Filter & search logic
    const filteredItems = items.filter((d) => {
        const dName = (d.donorName || d.name || "").toLowerCase();
        const dEmail = (d.email || "").toLowerCase();
        const dPan = (d.panNumber || "").toLowerCase();
        const dCamp = (typeof d.campaign === "string" ? d.campaign : (d.campaign?.title || d.message || "")).toLowerCase();
        const dMsg = (d.message || "").toLowerCase();
        const dAmt = String(d.amount || "");
        const dRef = (d.receiptNo || d.receiptNumber || d.transactionId || "").toLowerCase();
        const q = search.trim().toLowerCase();

        const matchesQuery =
            !q ||
            dName.includes(q) ||
            dEmail.includes(q) ||
            dPan.includes(q) ||
            dCamp.includes(q) ||
            dMsg.includes(q) ||
            dAmt.includes(q) ||
            dRef.includes(q);

        const matchesStatus =
            statusFilter === "all" ||
            (statusFilter === "successful" && (d.paymentStatus === "Successful" || !d.paymentStatus)) ||
            (statusFilter === "pending" && d.paymentStatus === "Pending") ||
            (statusFilter === "80g" && Boolean(d.panNumber || d.want80G));

        return matchesQuery && matchesStatus;
    });

    const totalCollected = items
        .filter((d) => d.paymentStatus === "Successful" || !d.paymentStatus)
        .reduce((sum, d) => sum + (Number(d.amount) || 0), 0);

    const countSuccessful = items.filter((d) => d.paymentStatus === "Successful" || !d.paymentStatus).length;
    const count80G = items.filter((d) => Boolean(d.panNumber || d.want80G)).length;

    const PER_PAGE = 10;
    const totalPages = Math.max(1, Math.ceil(filteredItems.length / PER_PAGE));
    const currentPage = Math.min(page, totalPages);
    const pagedItems = filteredItems.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);

    return (
        <div>
            {/* Header & Refresh */}
            <div className="panel-action-bar" style={{ marginBottom: "18px" }}>
                <div>
                    <h3 style={{ margin: 0, fontSize: "16.5px", fontWeight: "800", color: "#111827" }}>
                        All Donations ({filteredItems.length})
                    </h3>
                </div>
                <button
                    type="button"
                    onClick={loadDonations}
                    className="btn-primary-action"
                    style={{ fontSize: "13px", padding: "8px 16px" }}
                >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <polyline points="23 4 23 10 17 10" />
                        <polyline points="1 20 1 14 7 14" />
                        <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
                    </svg>
                    <span>Refresh</span>
                </button>
            </div>

            {/* Clean White KPI Summary Cards */}
            <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
                gap: "14px",
                marginBottom: "18px",
            }}>
                <div style={{ background: "#ffffff", padding: "16px 20px", borderRadius: "12px", border: "1px solid #e5e7eb" }}>
                    <div style={{ fontSize: "11.5px", fontWeight: "700", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.04em" }}>Total Collected</div>
                    <div style={{ fontSize: "24px", fontWeight: "800", color: "#15803d", marginTop: "4px" }}>
                        ₹{totalCollected.toLocaleString("en-IN")}
                    </div>
                </div>
                <div style={{ background: "#ffffff", padding: "16px 20px", borderRadius: "12px", border: "1px solid #e5e7eb" }}>
                    <div style={{ fontSize: "11.5px", fontWeight: "700", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.04em" }}>Total Records</div>
                    <div style={{ fontSize: "24px", fontWeight: "800", color: "#1e293b", marginTop: "4px" }}>
                        {items.length}
                    </div>
                </div>
                <div style={{ background: "#ffffff", padding: "16px 20px", borderRadius: "12px", border: "1px solid #e5e7eb" }}>
                    <div style={{ fontSize: "11.5px", fontWeight: "700", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.04em" }}>Successful</div>
                    <div style={{ fontSize: "24px", fontWeight: "800", color: "#15803d", marginTop: "4px" }}>
                        {countSuccessful}
                    </div>
                </div>
                <div style={{ background: "#ffffff", padding: "16px 20px", borderRadius: "12px", border: "1px solid #e5e7eb" }}>
                    <div style={{ fontSize: "11.5px", fontWeight: "700", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.04em" }}>80G Tax Requests</div>
                    <div style={{ fontSize: "24px", fontWeight: "800", color: "#e09510", marginTop: "4px" }}>
                        {count80G}
                    </div>
                </div>
            </div>

            {/* Clean Search and Filter Bar */}
            <div style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "12px",
                alignItems: "center",
                justifyContent: "space-between",
                background: "#ffffff",
                padding: "12px 16px",
                borderRadius: "12px",
                border: "1px solid #e5e7eb",
                marginBottom: "16px",
            }}>
                <div style={{ position: "relative", flex: 1, minWidth: "240px", display: "flex", alignItems: "center" }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ position: "absolute", left: "12px", pointerEvents: "none" }}>
                        <circle cx="11" cy="11" r="8" />
                        <line x1="21" y1="21" x2="16.65" y2="16.65" />
                    </svg>
                    <input
                        type="text"
                        placeholder="Search by donor name, email, PAN, or cause..."
                        value={search}
                        onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                        className="field-input"
                        style={{ paddingLeft: "36px" }}
                    />
                </div>

                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                    {[
                        { id: "all", label: "All" },
                        { id: "successful", label: "Successful" },
                        { id: "pending", label: "Pending" },
                        { id: "80g", label: "80G Requests" },
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => { setStatusFilter(tab.id); setPage(1); }}
                            style={{
                                border: "1px solid",
                                borderColor: statusFilter === tab.id ? "#15803d" : "#e2e8f0",
                                background: statusFilter === tab.id ? "#15803d" : "#ffffff",
                                color: statusFilter === tab.id ? "#ffffff" : "#475569",
                                padding: "6px 14px",
                                borderRadius: "20px",
                                fontSize: "12.5px",
                                fontWeight: "700",
                                cursor: "pointer",
                                transition: "all 0.15s",
                            }}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {loading ? (
                <p style={{ textAlign: "center", padding: "40px", color: "#64748b" }}>Loading donations…</p>
            ) : (
                <div style={{ 
                    background: "#ffffff", 
                    borderRadius: "14px", 
                    border: "1px solid #e5e7eb",
                    overflow: "hidden"
                }}>
                    <div style={{ 
                        overflowX: "auto",
                        maxWidth: "100%"
                    }}>
                        <table style={{
                            width: "100%",
                            borderCollapse: "separate",
                            borderSpacing: 0,
                            fontSize: "13px"
                        }}>
                            <thead>
                                <tr style={{ background: "linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)" }}>
                                    <th style={{
                                        padding: "14px 16px",
                                        textAlign: "left",
                                        fontSize: "11.5px",
                                        fontWeight: 800,
                                        color: "#475569",
                                        textTransform: "uppercase",
                                        letterSpacing: "0.6px",
                                        borderBottom: "2px solid #e2e8f0",
                                        whiteSpace: "nowrap"
                                    }}>DONOR</th>
                                    <th style={{
                                        padding: "14px 16px",
                                        textAlign: "left",
                                        fontSize: "11.5px",
                                        fontWeight: 800,
                                        color: "#475569",
                                        textTransform: "uppercase",
                                        letterSpacing: "0.6px",
                                        borderBottom: "2px solid #e2e8f0",
                                        whiteSpace: "nowrap"
                                    }}>EMAIL</th>
                                    <th style={{
                                        padding: "14px 16px",
                                        textAlign: "left",
                                        fontSize: "11.5px",
                                        fontWeight: 800,
                                        color: "#475569",
                                        textTransform: "uppercase",
                                        letterSpacing: "0.6px",
                                        borderBottom: "2px solid #e2e8f0",
                                        whiteSpace: "nowrap"
                                    }}>AMOUNT</th>
                                    <th style={{
                                        padding: "14px 16px",
                                        textAlign: "left",
                                        fontSize: "11.5px",
                                        fontWeight: 800,
                                        color: "#475569",
                                        textTransform: "uppercase",
                                        letterSpacing: "0.6px",
                                        borderBottom: "2px solid #e2e8f0",
                                        minWidth: "180px"
                                    }}>CAMPAIGN / CAUSE</th>
                                    <th style={{
                                        padding: "14px 16px",
                                        textAlign: "center",
                                        fontSize: "11.5px",
                                        fontWeight: 800,
                                        color: "#475569",
                                        textTransform: "uppercase",
                                        letterSpacing: "0.6px",
                                        borderBottom: "2px solid #e2e8f0",
                                        whiteSpace: "nowrap"
                                    }}>80G / PAN</th>
                                    <th style={{
                                        padding: "14px 16px",
                                        textAlign: "center",
                                        fontSize: "11.5px",
                                        fontWeight: 800,
                                        color: "#475569",
                                        textTransform: "uppercase",
                                        letterSpacing: "0.6px",
                                        borderBottom: "2px solid #e2e8f0",
                                        whiteSpace: "nowrap"
                                    }}>STATUS</th>
                                    <th style={{
                                        padding: "14px 16px",
                                        textAlign: "left",
                                        fontSize: "11.5px",
                                        fontWeight: 800,
                                        color: "#475569",
                                        textTransform: "uppercase",
                                        letterSpacing: "0.6px",
                                        borderBottom: "2px solid #e2e8f0",
                                        whiteSpace: "nowrap"
                                    }}>DATE</th>
                                    <th style={{
                                        padding: "14px 16px",
                                        textAlign: "right",
                                        fontSize: "11.5px",
                                        fontWeight: 800,
                                        color: "#475569",
                                        textTransform: "uppercase",
                                        letterSpacing: "0.6px",
                                        borderBottom: "2px solid #e2e8f0",
                                        whiteSpace: "nowrap"
                                    }}>ACTIONS</th>
                                </tr>
                            </thead>
                            <tbody>
                                {pagedItems.map((d, idx) => {
                                    const donorTitle = d.isAnonymous ? "Anonymous Donor" : (d.donorName || d.name || "Donor");
                                    const campName = typeof d.campaign === "string" && !/^[a-f\d]{24}$/i.test(d.campaign)
                                        ? d.campaign
                                        : (d.campaign?.title || (d.message ? d.message.split(" - ")[0] : "General Donation"));
                                    const productSub = d.message && d.message.includes(" - ") ? d.message.split(" - ").slice(1).join(" - ") : null;
                                    const isSuccess = d.paymentStatus === "Successful" || !d.paymentStatus;
                                    const dDate = d.createdAt
                                        ? new Date(d.createdAt).toLocaleDateString("en-IN")
                                        : (d.date || "Recent");

                                    return (
                                        <tr key={d._id || d.receiptNo || Math.random()} style={{
                                            background: idx % 2 === 0 ? "#ffffff" : "#fafbfc",
                                            borderBottom: "1px solid #f1f3f5",
                                            transition: "all 0.2s ease"
                                        }}
                                        onMouseEnter={(e) => {
                                            e.currentTarget.style.background = "#f8fafc";
                                            e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.05)";
                                        }}
                                        onMouseLeave={(e) => {
                                            e.currentTarget.style.background = idx % 2 === 0 ? "#ffffff" : "#fafbfc";
                                            e.currentTarget.style.boxShadow = "none";
                                        }}>
                                            {/* Donor */}
                                            <td style={{ padding: "16px", whiteSpace: "nowrap", verticalAlign: "middle" }}>
                                                <div style={{ fontWeight: 700, fontSize: "13.5px", color: "#0f172a", marginBottom: "2px" }}>
                                                    {donorTitle}
                                                </div>
                                                {d.phone && (
                                                    <div style={{ fontSize: "11.5px", color: "#64748b" }}>
                                                        {d.phone}
                                                    </div>
                                                )}
                                            </td>

                                            {/* Email */}
                                            <td style={{ padding: "16px", whiteSpace: "nowrap", verticalAlign: "middle" }}>
                                                <span style={{ fontSize: "12.5px", color: "#334155" }}>
                                                    {d.email || <span style={{ color: "#cbd5e1" }}>—</span>}
                                                </span>
                                            </td>

                                            {/* Amount */}
                                            <td style={{ padding: "16px", whiteSpace: "nowrap", verticalAlign: "middle" }}>
                                                <strong style={{ 
                                                    color: isSuccess ? "#15803d" : "#f59e0b", 
                                                    fontSize: "15px",
                                                    fontWeight: 800
                                                }}>
                                                    ₹{Number(d.amount || 0).toLocaleString("en-IN")}
                                                </strong>
                                            </td>

                                            {/* Campaign */}
                                            <td style={{ padding: "16px", verticalAlign: "middle" }}>
                                                <div style={{ fontSize: "13px", fontWeight: 600, color: "#1e293b", marginBottom: "2px" }}>
                                                    {campName}
                                                </div>
                                                {productSub && (
                                                    <div style={{ fontSize: "11px", color: "#64748b", fontStyle: "italic" }}>
                                                        {productSub}
                                                    </div>
                                                )}
                                            </td>

                                            {/* 80G/PAN */}
                                            <td style={{ padding: "16px", textAlign: "center", verticalAlign: "middle" }}>
                                                {d.panNumber ? (
                                                    <div style={{
                                                        display: "inline-flex",
                                                        flexDirection: "column",
                                                        alignItems: "center",
                                                        gap: "4px",
                                                        background: "#f0fdf4",
                                                        border: "1.5px solid #86efac",
                                                        padding: "6px 12px",
                                                        borderRadius: "8px",
                                                    }}>
                                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#15803d" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                                            <rect x="2" y="5" width="20" height="14" rx="2" />
                                                            <line x1="2" y1="10" x2="22" y2="10" />
                                                        </svg>
                                                        <span style={{ 
                                                            fontSize: "11.5px", 
                                                            fontWeight: 800, 
                                                            color: "#15803d",
                                                            letterSpacing: "0.5px"
                                                        }}>
                                                            {d.panNumber}
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <span style={{ color: "#cbd5e1", fontSize: "13px", fontWeight: 500 }}>—</span>
                                                )}
                                            </td>

                                            {/* Status */}
                                            <td style={{ padding: "16px", textAlign: "center", verticalAlign: "middle" }}>
                                                <span
                                                    style={{
                                                        display: "inline-block",
                                                        padding: "5px 14px",
                                                        borderRadius: "20px",
                                                        fontSize: "11.5px",
                                                        fontWeight: 800,
                                                        letterSpacing: "0.4px",
                                                        textTransform: "uppercase",
                                                        background: isSuccess ? "#dcfce7" : "#fef3c7",
                                                        color: isSuccess ? "#15803d" : "#f59e0b",
                                                        border: `1.5px solid ${isSuccess ? "#86efac" : "#fcd34d"}`,
                                                        cursor: d.paymentStatus === "Pending" ? "pointer" : "default"
                                                    }}
                                                    title={d.paymentStatus === "Pending" ? "Click to mark as Successful" : ""}
                                                    onClick={() => {
                                                        if (d.paymentStatus === "Pending") {
                                                            handleUpdateStatus(d._id || d.receiptNo, "Successful");
                                                        }
                                                    }}
                                                >
                                                    {d.paymentStatus || "Successful"}
                                                </span>
                                            </td>

                                            {/* Date */}
                                            <td style={{ padding: "16px", whiteSpace: "nowrap", verticalAlign: "middle" }}>
                                                <div style={{ fontSize: "12.5px", fontWeight: 700, color: "#0f172a", marginBottom: "2px" }}>
                                                    {dDate}
                                                </div>
                                                {(d.receiptNo || d.receiptNumber) && (
                                                    <div style={{ fontSize: "10.5px", color: "#94a3b8", fontFamily: "monospace" }}>
                                                        {d.receiptNo || d.receiptNumber}
                                                    </div>
                                                )}
                                            </td>

                                            {/* Actions */}
                                            <td style={{ padding: "16px", textAlign: "right", verticalAlign: "middle", whiteSpace: "nowrap" }}>
                                                <div style={{ display: "inline-flex", gap: "6px", alignItems: "center" }}>
                                                    <button
                                                        type="button"
                                                        onClick={() => setSelectedDonation(d)}
                                                        style={{
                                                            background: "#ffffff",
                                                            border: "1.5px solid #cbd5e1",
                                                            color: "#475569",
                                                            padding: "7px 12px",
                                                            borderRadius: "8px",
                                                            fontSize: "12px",
                                                            fontWeight: 700,
                                                            cursor: "pointer",
                                                            display: "inline-flex",
                                                            alignItems: "center",
                                                            gap: "6px",
                                                            transition: "all 0.2s ease"
                                                        }}
                                                        onMouseEnter={(e) => {
                                                            e.currentTarget.style.background = "#f8fafc";
                                                            e.currentTarget.style.borderColor = "#94a3b8";
                                                        }}
                                                        onMouseLeave={(e) => {
                                                            e.currentTarget.style.background = "#ffffff";
                                                            e.currentTarget.style.borderColor = "#cbd5e1";
                                                        }}
                                                        title="View Full Details"
                                                    >
                                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                                            <circle cx="12" cy="12" r="3" />
                                                        </svg>
                                                        <span>Details</span>
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => handlePrintReceipt(d)}
                                                        style={{
                                                            background: "linear-gradient(135deg, #15803d 0%, #16a34a 100%)",
                                                            border: "none",
                                                            color: "#ffffff",
                                                            padding: "7px 14px",
                                                            borderRadius: "8px",
                                                            fontSize: "12px",
                                                            fontWeight: 800,
                                                            cursor: "pointer",
                                                            display: "inline-flex",
                                                            alignItems: "center",
                                                            gap: "6px",
                                                            boxShadow: "0 2px 6px rgba(21, 128, 61, 0.2)",
                                                            transition: "all 0.2s ease"
                                                        }}
                                                        onMouseEnter={(e) => {
                                                            e.currentTarget.style.transform = "translateY(-1px)";
                                                            e.currentTarget.style.boxShadow = "0 4px 12px rgba(21, 128, 61, 0.3)";
                                                        }}
                                                        onMouseLeave={(e) => {
                                                            e.currentTarget.style.transform = "translateY(0)";
                                                            e.currentTarget.style.boxShadow = "0 2px 6px rgba(21, 128, 61, 0.2)";
                                                        }}
                                                        title="View & Print Official 80G Receipt"
                                                    >
                                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                                            <polyline points="14 2 14 8 20 8" />
                                                            <line x1="16" y1="13" x2="8" y2="13" />
                                                            <line x1="16" y1="17" x2="8" y2="17" />
                                                        </svg>
                                                        <span>80G Receipt</span>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                    {filteredItems.length === 0 ? (
                        <p style={{ textAlign: "center", padding: "40px", color: "#64748b" }}>
                            No donations match the selected filter or search.
                        </p>
                    ) : totalPages > 1 && (
                        <div className="donations-pagination">
                            <span>
                                Showing {(currentPage - 1) * PER_PAGE + 1}–{Math.min(currentPage * PER_PAGE, filteredItems.length)} of {filteredItems.length} donations
                            </span>
                            <div className="donations-page-btns">
                                <button
                                    type="button"
                                    className="donations-page-btn"
                                    disabled={currentPage <= 1}
                                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                                >
                                    ← Previous
                                </button>
                                <button
                                    type="button"
                                    className="donations-page-btn"
                                    disabled={currentPage >= totalPages}
                                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                >
                                    Next →
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* ── Donor Details Modal ── */}
            {selectedDonation && (
                <div
                    style={{
                        position: "fixed",
                        inset: 0,
                        backgroundColor: "rgba(0,0,0,0.65)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        zIndex: 99999,
                        padding: "20px",
                        backdropFilter: "blur(3px)",
                    }}
                    onClick={() => setSelectedDonation(null)}
                >
                    <div
                        style={{
                            maxWidth: "540px",
                            width: "100%",
                            background: "#ffffff",
                            borderRadius: "16px",
                            boxShadow: "0 20px 50px rgba(0,0,0,0.25)",
                            overflow: "hidden",
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div style={{
                            padding: "16px 22px",
                            background: "#111827",
                            color: "#ffffff",
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                        }}>
                            <h4 style={{ margin: 0, fontSize: "16px", fontWeight: 800 }}>
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: "8px", verticalAlign: "middle" }}><path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></svg> Donor &amp; Payment Details
                            </h4>
                            <button
                                type="button"
                                onClick={() => setSelectedDonation(null)}
                                style={{ background: "transparent", border: "none", color: "#9ca3af", fontSize: "18px", cursor: "pointer" }}
                            >
                                ✕
                            </button>
                        </div>

                        {/* Modal Body */}
                        <div style={{ padding: "22px", display: "flex", flexDirection: "column", gap: "12px", fontSize: "13.5px" }}>
                            <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #f3f4f6", paddingBottom: "8px" }}>
                                <span style={{ color: "#6b7280" }}>Donor Name:</span>
                                <strong style={{ color: "#111827" }}>
                                    {selectedDonation.isAnonymous ? "Anonymous Donor" : (selectedDonation.donorName || selectedDonation.name || "Donor")}
                                </strong>
                            </div>

                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #f3f4f6", paddingBottom: "8px" }}>
                                <span style={{ color: "#6b7280" }}>Email Address:</span>
                                {isEditing ? (
                                    <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                                        <input
                                            type="email"
                                            value={editEmail}
                                            onChange={(e) => setEditEmail(e.target.value)}
                                            style={{
                                                padding: "4px 8px",
                                                border: "1.5px solid #16a34a",
                                                borderRadius: "4px",
                                                fontSize: "13px",
                                                outline: "none",
                                            }}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => handleUpdateEmail(selectedDonation._id || selectedDonation.receiptNo, editEmail)}
                                            disabled={saving}
                                            style={{
                                                background: "#16a34a",
                                                color: "#ffffff",
                                                border: "none",
                                                padding: "4px 10px",
                                                borderRadius: "4px",
                                                fontSize: "12px",
                                                fontWeight: 700,
                                                cursor: "pointer",
                                            }}
                                        >
                                            {saving ? "Saving…" : "Save"}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setIsEditing(false)}
                                            style={{
                                                background: "#e5e7eb",
                                                color: "#374151",
                                                border: "none",
                                                padding: "4px 8px",
                                                borderRadius: "4px",
                                                fontSize: "12px",
                                                cursor: "pointer",
                                            }}
                                        >
                                            ✕
                                        </button>
                                    </div>
                                ) : (
                                    <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                                        <strong style={{ color: "#111827" }}>{selectedDonation.email || "—"}</strong>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setEditEmail(selectedDonation.email || "");
                                                setIsEditing(true);
                                            }}
                                            style={{
                                                background: "#eff6ff",
                                                border: "1px solid #bfdbfe",
                                                color: "#2563eb",
                                                padding: "2px 8px",
                                                borderRadius: "4px",
                                                fontSize: "11px",
                                                fontWeight: 600,
                                                cursor: "pointer",
                                            }}
                                            title="Edit or correct email address"
                                        >
                                            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: "4px", verticalAlign: "middle" }}><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg> Edit Email
                                        </button>
                                    </div>
                                )}
                            </div>

                            <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #f3f4f6", paddingBottom: "8px" }}>
                                <span style={{ color: "#6b7280" }}>Mobile Number:</span>
                                <strong style={{ color: "#111827" }}>{selectedDonation.phone || "—"}</strong>
                            </div>

                            <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #f3f4f6", paddingBottom: "8px" }}>
                                <span style={{ color: "#6b7280" }}>Amount Donated:</span>
                                <strong style={{ color: "#15803d", fontSize: "16px" }}>
                                    ₹{Number(selectedDonation.amount || 0).toLocaleString("en-IN")}
                                </strong>
                            </div>

                            <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #f3f4f6", paddingBottom: "8px" }}>
                                <span style={{ color: "#6b7280" }}>Campaign / Cause:</span>
                                <strong style={{ color: "#111827" }}>
                                    {typeof selectedDonation.campaign === "string" ? selectedDonation.campaign : (selectedDonation.campaign?.title || "General Donation")}
                                </strong>
                            </div>

                            <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #f3f4f6", paddingBottom: "8px" }}>
                                <span style={{ color: "#6b7280" }}>80G Tax Exemption PAN:</span>
                                <strong style={{ color: selectedDonation.panNumber ? "#047857" : "#6b7280" }}>
                                    {selectedDonation.panNumber ? `${selectedDonation.panNumber}` : "Not Requested"}
                                </strong>
                            </div>

                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #f3f4f6", paddingBottom: "8px" }}>
                                <span style={{ color: "#6b7280" }}>Payment Status:</span>
                                <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                                    <strong style={{
                                        color: (selectedDonation.paymentStatus || "Successful") === "Successful" ? "#15803d" : "#d97706",
                                        background: (selectedDonation.paymentStatus || "Successful") === "Successful" ? "#ecfdf5" : "#fffbeb",
                                        padding: "2px 8px",
                                        borderRadius: "6px",
                                        fontSize: "12px",
                                        fontWeight: 700,
                                    }}>
                                        {selectedDonation.paymentStatus || "Successful"}
                                    </strong>
                                    {selectedDonation.paymentStatus === "Pending" ? (
                                        <button
                                            type="button"
                                            onClick={() => handleUpdateStatus(selectedDonation._id || selectedDonation.receiptNo, "Successful")}
                                            disabled={saving}
                                            style={{
                                                background: "#16a34a",
                                                color: "#ffffff",
                                                border: "none",
                                                padding: "3px 10px",
                                                borderRadius: "4px",
                                                fontSize: "11px",
                                                fontWeight: 700,
                                                cursor: "pointer",
                                            }}
                                            title="Click to mark this donation as verified & successful"
                                        >
                                            ✓ Mark as Successful
                                        </button>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={() => handleUpdateStatus(selectedDonation._id || selectedDonation.receiptNo, "Pending")}
                                            disabled={saving}
                                            style={{
                                                background: "#fef3c7",
                                                color: "#92400e",
                                                border: "1px solid #fde68a",
                                                padding: "3px 8px",
                                                borderRadius: "4px",
                                                fontSize: "11px",
                                                fontWeight: 600,
                                                cursor: "pointer",
                                            }}
                                            title="Revert back to Pending"
                                        >
                                            Set to Pending
                                        </button>
                                    )}
                                </div>
                            </div>

                            <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #f3f4f6", paddingBottom: "8px" }}>
                                <span style={{ color: "#6b7280" }}>Receipt Reference:</span>
                                <span style={{ fontFamily: "monospace", color: "#374151" }}>
                                    {selectedDonation.receiptNo || selectedDonation.receiptNumber || selectedDonation._id || "—"}
                                </span>
                            </div>

                            <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #f3f4f6", paddingBottom: "8px" }}>
                                <span style={{ color: "#6b7280" }}>Transaction / Order ID:</span>
                                <span style={{ fontFamily: "monospace", color: "#374151", fontSize: "12px" }}>
                                    {selectedDonation.transactionId || selectedDonation.paymentId || selectedDonation.paymentOrderId || "—"}
                                </span>
                            </div>

                            {selectedDonation.message && (
                                <div style={{ borderBottom: "1px solid #f3f4f6", paddingBottom: "8px" }}>
                                    <span style={{ color: "#6b7280", display: "block", marginBottom: "4px" }}>Note / Message:</span>
                                    <div style={{ background: "#f9fafb", padding: "8px 12px", borderRadius: "6px", fontStyle: "italic", color: "#374151" }}>
                                        "{selectedDonation.message}"
                                    </div>
                                </div>
                            )}

                            {/* Modal Action Buttons */}
                            <div style={{ display: "flex", gap: "10px", marginTop: "12px" }}>
                                <button
                                    type="button"
                                    onClick={() => {
                                        const d = selectedDonation;
                                        setSelectedDonation(null);
                                        handlePrintReceipt(d);
                                    }}
                                    style={{
                                        flex: 1,
                                        background: "#16a34a",
                                        color: "#ffffff",
                                        border: "none",
                                        padding: "10px 16px",
                                        borderRadius: "8px",
                                        fontWeight: 700,
                                        fontSize: "13px",
                                        cursor: "pointer",
                                    }}
                                >
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: "6px", verticalAlign: "middle" }}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /></svg> Download 80G Tax Receipt
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setSelectedDonation(null)}
                                    style={{
                                        background: "#e5e7eb",
                                        color: "#374151",
                                        border: "none",
                                        padding: "10px 18px",
                                        borderRadius: "8px",
                                        fontWeight: 600,
                                        fontSize: "13px",
                                        cursor: "pointer",
                                    }}
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ── 80G Receipt Modal ── */}
            {receiptDonation && (
                <div
                    style={{
                        position: "fixed",
                        inset: 0,
                        backgroundColor: "rgba(0,0,0,0.72)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        zIndex: 99999,
                        padding: "20px",
                        backdropFilter: "blur(4px)",
                    }}
                    onClick={() => setReceiptDonation(null)}
                >
                    <div
                        style={{
                            maxWidth: "800px",
                            width: "100%",
                            maxHeight: "90vh",
                            overflowY: "auto",
                            backgroundColor: "#ffffff",
                            borderRadius: "16px",
                            boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                background: "#1a1a1a",
                                color: "#ffffff",
                                padding: "14px 20px",
                                borderTopLeftRadius: "16px",
                                borderTopRightRadius: "16px",
                                position: "sticky",
                                top: 0,
                                zIndex: 10,
                            }}
                        >
                            <span style={{ fontWeight: 800, fontSize: "14px" }}>
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: "6px", verticalAlign: "middle" }}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg> Official 80G Tax Receipt — Sewaam Foundation
                            </span>
                            <div style={{ display: "flex", gap: "10px" }}>
                                <button
                                    type="button"
                                    onClick={handlePrintDirect}
                                    style={{
                                        background: "#16a34a",
                                        color: "#ffffff",
                                        border: "none",
                                        borderRadius: "6px",
                                        padding: "7px 16px",
                                        fontSize: "12.5px",
                                        fontWeight: 700,
                                        cursor: "pointer",
                                    }}
                                >
                                    ⬇ Download / Print PDF
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setReceiptDonation(null)}
                                    style={{
                                        background: "transparent",
                                        color: "#aaaaaa",
                                        border: "1px solid #555555",
                                        borderRadius: "6px",
                                        padding: "6px 12px",
                                        fontSize: "12.5px",
                                        cursor: "pointer",
                                    }}
                                >
                                    ✕ Close
                                </button>
                            </div>
                        </div>

                        <div style={{ padding: "24px", background: "#f8f9fa" }}>
                            <Receipt80G donation={receiptDonation} />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

// ── 5. VOLUNTEERS PANEL ──────────────────────────────────────────────
function VolunteersPanel() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);

    const load = () => {
        setLoading(true);
        api("/volunteers")
            .then((d) => setItems(d.volunteers || []))
            .catch(() => { })
            .finally(() => setLoading(false));
    };

    useEffect(load, []);

    const updateStatus = async (id, status) => {
        try {
            await api(`/volunteers/${id}/status`, {
                method: "PATCH",
                body: JSON.stringify({ status }),
            });
            load();
        } catch (e) {
            alert(e.message);
        }
    };

    return (
        <div>
            <div className="panel-action-bar">
                <h3 style={{ margin: 0, fontSize: "16px", fontWeight: "700" }}>
                    Volunteer Applications ({items.length})
                </h3>
            </div>

            {loading ? (
                <p>Loading volunteers…</p>
            ) : (
                <div className="table-responsive-box">
                    <table className="modern-admin-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Phone</th>
                                <th>City</th>
                                <th>Status</th>
                                <th>Change Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.map((v) => (
                                <tr key={v._id}>
                                    <td><strong>{v.fullName}</strong></td>
                                    <td>{v.email}</td>
                                    <td>{v.phone}</td>
                                    <td>{v.city || "—"}</td>
                                    <td>
                                        <span className={`badge-tag badge-${(v.status || "pending").toLowerCase()}`}>
                                            {v.status || "Pending"}
                                        </span>
                                    </td>
                                    <td>
                                        <select
                                            className="field-select"
                                            style={{ width: "auto", padding: "4px 8px", fontSize: "12.5px" }}
                                            value={v.status}
                                            onChange={(e) => updateStatus(v._id, e.target.value)}
                                        >
                                            <option value="Pending">Pending</option>
                                            <option value="Contacted">Contacted</option>
                                            <option value="Approved">Approved</option>
                                            <option value="Rejected">Rejected</option>
                                        </select>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {items.length === 0 && (
                        <p style={{ textAlign: "center", padding: "30px", color: "#888" }}>
                            No volunteer applications yet.
                        </p>
                    )}
                </div>
            )}
        </div>
    );
}

// ── 6. CONTACT MESSAGES PANEL ────────────────────────────────────────
function ContactsPanel() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);

    const load = () => {
        setLoading(true);
        api("/contact")
            .then((d) => setItems(d.contacts || []))
            .catch(() => { })
            .finally(() => setLoading(false));
    };

    useEffect(load, []);

    const updateStatus = async (id, status) => {
        try {
            await api(`/contact/${id}/status`, {
                method: "PATCH",
                body: JSON.stringify({ status }),
            });
            load();
        } catch (e) {
            alert(e.message);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this message?")) return;
        try {
            await api(`/contact/${id}`, { method: "DELETE" });
            load();
        } catch (e) {
            alert(e.message);
        }
    };

    return (
        <div>
            <div className="panel-action-bar">
                <h3 style={{ margin: 0, fontSize: "16px", fontWeight: "700" }}>
                    Inquiries &amp; Messages ({items.length})
                </h3>
            </div>

            {loading ? (
                <p>Loading messages…</p>
            ) : (
                <div className="table-responsive-box">
                    <table className="modern-admin-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Subject</th>
                                <th>Status</th>
                                <th>Date</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.map((c) => (
                                <tr key={c._id}>
                                    <td><strong>{c.name}</strong></td>
                                    <td>{c.email}</td>
                                    <td>{c.subject}</td>
                                    <td>
                                        <select
                                            className="field-select"
                                            style={{ width: "auto", padding: "4px 8px", fontSize: "12.5px" }}
                                            value={c.status}
                                            onChange={(e) => updateStatus(c._id, e.target.value)}
                                        >
                                            <option value="New">New</option>
                                            <option value="In Progress">In Progress</option>
                                            <option value="Resolved">Resolved</option>
                                        </select>
                                    </td>
                                    <td>{new Date(c.createdAt).toLocaleDateString("en-IN")}</td>
                                    <td>
                                        <button className="btn-delete-row" onClick={() => handleDelete(c._id)}>
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {items.length === 0 && (
                        <p style={{ textAlign: "center", padding: "30px", color: "#888" }}>
                            No messages received yet.
                        </p>
                    )}
                </div>
            )}
        </div>
    );
}

// ── Multi-Image Drag & Drop Uploader (for Gallery) ─────────────────────
function MultiImageGalleryUploader({ images = [], onChange, label = "Gallery Photos" }) {
    const [mode, setMode] = useState("file"); // "file" | "url"
    const [isDragging, setIsDragging] = useState(false);
    const [urlDraft, setUrlDraft] = useState("");
    const fileInputRef = useRef(null);

    const handleFiles = (fileList) => {
        const validFiles = Array.from(fileList || []).filter((f) => f.type.startsWith("image/"));
        if (!validFiles.length) return;

        Promise.all(
            validFiles.map(
                (file) =>
                    new Promise((resolve) => {
                        const reader = new FileReader();
                        reader.onload = (e) => resolve({ dataUrl: e.target.result, name: file.name });
                        reader.readAsDataURL(file);
                    })
            )
        ).then((loaded) => {
            onChange([...images, ...loaded.map((item) => item.dataUrl)]);
        });
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files?.length) {
            handleFiles(e.dataTransfer.files);
        }
    };

    const handleAddUrls = () => {
        const parsed = urlDraft
            .split(/[\n,]+/)
            .map((u) => u.trim())
            .filter(Boolean);
        if (!parsed.length) return;
        onChange([...images, ...parsed]);
        setUrlDraft("");
    };

    const removeAt = (idx) => {
        onChange(images.filter((_, i) => i !== idx));
    };

    return (
        <div className="form-field-group full-width">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "6px", flexWrap: "wrap", gap: "8px" }}>
                <label className="field-label" style={{ marginBottom: 0 }}>
                    {label} * <span style={{ fontWeight: 400, color: "#888" }}>(select or drag &amp; drop multiple photos at once)</span>
                </label>
                <div className="image-uploader-tabs">
                    <button
                        type="button"
                        className={`uploader-tab-btn ${mode === "file" ? "active" : ""}`}
                        onClick={() => setMode("file")}
                    >
                        Upload Photos (Multiple)
                    </button>
                    <button
                        type="button"
                        className={`uploader-tab-btn ${mode === "url" ? "active" : ""}`}
                        onClick={() => setMode("url")}
                    >
                        Image URLs / Presets
                    </button>
                </div>
            </div>

            {mode === "file" ? (
                <div>
                    <input
                        type="file"
                        ref={fileInputRef}
                        accept="image/*"
                        multiple
                        style={{ display: "none" }}
                        onChange={(e) => {
                            handleFiles(e.target.files);
                            e.target.value = "";
                        }}
                    />

                    <div
                        className={`direct-upload-box${isDragging ? " is-dragging" : ""}`}
                        onClick={() => fileInputRef.current?.click()}
                        onDragOver={(e) => {
                            e.preventDefault();
                            if (!isDragging) setIsDragging(true);
                        }}
                        onDragLeave={() => setIsDragging(false)}
                        onDrop={handleDrop}
                    >
                        <div className="upload-icon-circle">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                <polyline points="17 8 12 3 7 8" />
                                <line x1="12" y1="3" x2="12" y2="15" />
                            </svg>
                        </div>
                        <p className="upload-primary-text">
                            Click here to select multiple photos, or drag &amp; drop them here
                        </p>
                        <span className="upload-sub-text">
                            Choose as many JPG, PNG, WEBP, or SVG photos as you want at the same time
                        </span>
                    </div>
                </div>
            ) : (
                <div>
                    <div style={{ display: "flex", gap: "8px", alignItems: "flex-start" }}>
                        <textarea
                            rows={2}
                            placeholder="Paste one or more image URLs (one per line)..."
                            className="field-textarea"
                            value={urlDraft}
                            onChange={(e) => setUrlDraft(e.target.value)}
                            style={{ flex: 1 }}
                        />
                        <button type="button" className="btn-primary-action" style={{ whiteSpace: "nowrap" }} onClick={handleAddUrls}>
                            + Add URLs
                        </button>
                    </div>
                    <div className="sample-presets-row">
                        <span style={{ fontSize: "11.5px", color: "#666" }}>Presets:</span>
                        <button type="button" className="preset-chip-btn" onClick={() => onChange([...images, "/images/campaign-elderly.jpg"])}>Elders Shelter</button>
                        <button type="button" className="preset-chip-btn" onClick={() => onChange([...images, "/images/campaign-child-education.jpg"])}>Child Education</button>
                        <button type="button" className="preset-chip-btn" onClick={() => onChange([...images, "/images/campaign-temple-restoration.jpg"])}>Temple Restoration</button>
                        <button type="button" className="preset-chip-btn" onClick={() => onChange([...images, "/images/hero-banner.jpg"])}>Volunteer &amp; Dog</button>
                    </div>
                </div>
            )}

            {images.length > 0 && (
                <div className="multi-gallery-preview-wrap">
                    <div className="multi-gallery-preview-bar">
                        <span className="multi-gallery-count">
                            ✓ {images.length} {images.length === 1 ? "photo" : "photos"} ready to publish to Gallery
                        </span>
                        <div style={{ display: "flex", gap: "8px" }}>
                            {mode === "file" && (
                                <button
                                    type="button"
                                    className="btn-cancel-action"
                                    style={{ padding: "5px 12px", fontSize: "12px" }}
                                    onClick={() => fileInputRef.current?.click()}
                                >
                                    + Add More Photos
                                </button>
                            )}
                            <button
                                type="button"
                                className="btn-remove-upload"
                                onClick={() => onChange([])}
                            >
                                Clear All
                            </button>
                        </div>
                    </div>

                    <div className="multi-gallery-grid">
                        {images.map((src, idx) => (
                            <div key={idx} className="multi-gallery-thumb-card">
                                <img src={src} alt={`Selected ${idx + 1}`} className="multi-gallery-thumb-img" />
                                <span className="multi-gallery-thumb-num">#{idx + 1}</span>
                                <button
                                    type="button"
                                    className="multi-gallery-thumb-remove"
                                    onClick={() => removeAt(idx)}
                                    aria-label={`Remove photo ${idx + 1}`}
                                >
                                    ✕
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

// ── GALLERY PANEL ────────────────────────────────────────────────────────
function GalleryPanel() {
    const STORAGE_KEY = "sewaam_gallery";
    const CATEGORIES = ["Campaign", "Event", "Food Distribution", "Education", "Healthcare", "Other"];

    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const [msg, setMsg] = useState(null);
    const videoFileRef = useRef(null);
    const [form, setForm] = useState({
        title: "",
        description: "",
        mediaType: "Image",
        mediaUrl: "",
        mediaUrls: [],
        thumbnailUrl: "",
        category: "Campaign",
        eventDate: "",
    });

    const loadGallery = async () => {
        setLoading(true);
        try {
            const res = await api("/gallery");
            const list = Array.isArray(res?.items) ? res.items : [];
            setItems(list);
            try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); } catch (_) { }
        } catch (err) {
            setMsg({ type: "error", text: err.message || "Failed to load gallery items." });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { loadGallery(); }, []);

    const handleVideoFile = (file) => {
        if (!file) return;
        if (!file.type.startsWith("video/")) {
            setMsg({ type: "error", text: "Please select a valid video file (MP4, WEBM, MOV)." });
            return;
        }
        if (file.size > 35 * 1024 * 1024) {
            setMsg({ type: "error", text: "Video file too large (max 35 MB for upload; paste a YouTube URL instead)." });
            return;
        }
        const reader = new FileReader();
        reader.onload = (e) => setForm((f) => ({ ...f, mediaUrl: e.target.result }));
        reader.readAsDataURL(file);
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        if (form.mediaType === "Image") {
            const selectedImages = (form.mediaUrls || []).filter((u) => String(u || "").trim());
            if (!form.title.trim() || selectedImages.length === 0) {
                setMsg({ type: "error", text: "Please enter a title and select at least one photo." });
                return;
            }
            setSaving(true);
            setMsg(null);
            try {
                for (let i = 0; i < selectedImages.length; i++) {
                    setMsg({
                        type: "info",
                        text: `Uploading photo ${i + 1} of ${selectedImages.length} to Gallery...`,
                    });
                    let finalMediaUrl = String(selectedImages[i]).trim();
                    if (finalMediaUrl.startsWith("data:")) {
                        finalMediaUrl = await uploadToCloudinary(finalMediaUrl, "sewaam/gallery");
                    }
                    await api("/gallery", {
                        method: "POST",
                        body: JSON.stringify({
                            title: form.title.trim(),
                            description: form.description.trim(),
                            mediaType: "Image",
                            mediaUrl: finalMediaUrl,
                            thumbnailUrl: "",
                            category: form.category,
                            eventDate: form.eventDate || undefined,
                            isPublished: true,
                        }),
                    });
                }
                setMsg({
                    type: "success",
                    text: selectedImages.length > 1
                        ? `${selectedImages.length} photos published to Gallery!`
                        : "Gallery item published!",
                });
                setShowForm(false);
                setForm({ title: "", description: "", mediaType: "Image", mediaUrl: "", mediaUrls: [], thumbnailUrl: "", category: "Campaign", eventDate: "" });
                loadGallery();
            } catch (err) {
                setMsg({ type: "error", text: err.message });
            } finally {
                setSaving(false);
            }
            return;
        }

        if (!form.title.trim() || !form.mediaUrl.trim()) {
            setMsg({ type: "error", text: "Title and video are required." });
            return;
        }
        setSaving(true);
        setMsg(null);
        try {
            let finalMediaUrl = form.mediaUrl.trim();
            if (finalMediaUrl.startsWith("data:")) {
                setMsg({ type: "info", text: "Uploading video to Cloudinary..." });
                finalMediaUrl = await uploadToCloudinary(finalMediaUrl, "sewaam/gallery");
            }
            let finalThumbUrl = form.thumbnailUrl.trim();
            if (finalThumbUrl.startsWith("data:")) {
                finalThumbUrl = await uploadToCloudinary(finalThumbUrl, "sewaam/gallery");
            }
            await api("/gallery", {
                method: "POST",
                body: JSON.stringify({
                    title: form.title.trim(),
                    description: form.description.trim(),
                    mediaType: form.mediaType,
                    mediaUrl: finalMediaUrl,
                    thumbnailUrl: finalThumbUrl,
                    category: form.category,
                    eventDate: form.eventDate || undefined,
                    isPublished: true,
                }),
            });
            setMsg({ type: "success", text: "Gallery video published!" });
            setShowForm(false);
            setForm({ title: "", description: "", mediaType: "Image", mediaUrl: "", mediaUrls: [], thumbnailUrl: "", category: "Campaign", eventDate: "" });
            loadGallery();
        } catch (err) {
            setMsg({ type: "error", text: err.message });
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this gallery item?")) return;
        try {
            await api(`/gallery/${id}`, { method: "DELETE" });
            setItems((prev) => {
                const next = prev.filter((item) => item._id !== id);
                try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch (_) { }
                return next;
            });
            setMsg({ type: "success", text: "Gallery item deleted." });
        } catch (err) {
            setMsg({ type: "error", text: err.message });
        }
    };

    const handleDeleteAll = async () => {
        if (items.length === 0) {
            setMsg({ type: "info", text: "No gallery items to delete." });
            return;
        }
        
        if (!window.confirm(`Are you sure you want to delete ALL ${items.length} gallery items? This action cannot be undone!`)) return;
        
        try {
            setSaving(true);
            // Delete all items from backend
            const deletePromises = items.map(item => 
                api(`/gallery/${item._id}`, { method: "DELETE" }).catch(() => null)
            );
            await Promise.all(deletePromises);
            
            // Clear local state
            setItems([]);
            try { localStorage.removeItem(STORAGE_KEY); } catch (_) { }
            setMsg({ type: "success", text: `Successfully deleted all ${items.length} gallery items.` });
        } catch (err) {
            setMsg({ type: "error", text: err.message || "Failed to delete all items." });
        } finally {
            setSaving(false);
        }
    };

    return (
        <div>
            <div className="panel-action-bar">
                <div>
                    <h3 style={{ margin: 0, fontSize: "16px", fontWeight: "700" }}>
                        Photo &amp; Video Gallery ({items.length})
                    </h3>
                    <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#888" }}>
                        Add photos or videos displayed on the public Gallery page (/gallery).
                    </p>
                </div>
                <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                    {items.length > 0 && (
                        <button
                            className="btn-delete-row"
                            onClick={handleDeleteAll}
                            disabled={saving}
                            style={{ padding: "10px 18px", fontSize: "13px" }}
                        >
                            🗑️ Delete All ({items.length})
                        </button>
                    )}
                    <button
                        className={showForm ? "btn-cancel-action" : "btn-primary-action"}
                        onClick={() => setShowForm((s) => !s)}
                    >
                        {showForm ? "Cancel" : "+ Add Gallery Item"}
                    </button>
                </div>
            </div>

            {msg && <div className={`admin-alert-banner ${msg.type}`}>{msg.text}</div>}

            {showForm && (
                <form onSubmit={handleCreate} className="admin-card-form">
                    <h4 className="form-header-title">Add Photo / Video to Gallery</h4>
                    <div className="form-fields-grid">
                        <div className="form-field-group">
                            <label className="field-label">Title *</label>
                            <input
                                className="field-input"
                                placeholder="e.g. Sunday Gau Seva Drive"
                                value={form.title}
                                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                                required
                            />
                        </div>

                        <div className="form-field-group">
                            <label className="field-label">Media Type *</label>
                            <select
                                className="field-select"
                                value={form.mediaType}
                                onChange={(e) => setForm((f) => ({ ...f, mediaType: e.target.value, mediaUrl: "", mediaUrls: [], thumbnailUrl: "" }))}
                            >
                                <option value="Image">Image</option>
                                <option value="Video">Video</option>
                            </select>
                        </div>

                        <div className="form-field-group">
                            <label className="field-label">Category</label>
                            <select
                                className="field-select"
                                value={form.category}
                                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                            >
                                {CATEGORIES.map((c) => (
                                    <option key={c} value={c}>{c}</option>
                                ))}
                            </select>
                        </div>

                        <div className="form-field-group">
                            <label className="field-label">Event Date (optional)</label>
                            <input
                                type="date"
                                className="field-input"
                                value={form.eventDate}
                                onChange={(e) => setForm((f) => ({ ...f, eventDate: e.target.value }))}
                            />
                        </div>

                        <div className="form-field-group full-width">
                            <label className="field-label">Description (optional)</label>
                            <textarea
                                rows={2}
                                className="field-textarea"
                                placeholder="Brief caption about this moment..."
                                value={form.description}
                                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                            />
                        </div>

                        {form.mediaType === "Image" ? (
                            <MultiImageGalleryUploader
                                images={form.mediaUrls}
                                onChange={(imgs) => setForm((f) => ({ ...f, mediaUrls: imgs }))}
                                label="Gallery Photos"
                            />
                        ) : (
                            <>
                                <div className="form-field-group full-width">
                                    <label className="field-label">Video URL or Upload Video (MP4 / YouTube) *</label>
                                    <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
                                        <input
                                            className="field-input"
                                            style={{ flex: 1, minWidth: "240px" }}
                                            placeholder="https://youtube.com/... or https://res.cloudinary.com/...mp4"
                                            value={form.mediaUrl.startsWith("data:") ? "Uploaded video file ready" : form.mediaUrl}
                                            onChange={(e) => setForm((f) => ({ ...f, mediaUrl: e.target.value }))}
                                        />
                                        <input
                                            type="file"
                                            ref={videoFileRef}
                                            accept="video/*"
                                            style={{ display: "none" }}
                                            onChange={(e) => handleVideoFile(e.target.files?.[0])}
                                        />
                                        <button
                                            type="button"
                                            className="btn-cancel-action"
                                            onClick={() => videoFileRef.current?.click()}
                                        >
                                            Upload Video File
                                        </button>
                                    </div>
                                </div>
                                <DirectImageUploader
                                    value={form.thumbnailUrl}
                                    onChange={(val) => setForm((f) => ({ ...f, thumbnailUrl: val }))}
                                    label="Video Thumbnail (optional)"
                                />
                            </>
                        )}
                    </div>

                    <button type="submit" className="btn-primary-action" disabled={saving}>
                        {saving
                            ? "Publishing..."
                            : form.mediaType === "Image" && form.mediaUrls.length > 1
                                ? `Publish ${form.mediaUrls.length} Photos to Gallery`
                                : "Publish to Gallery"}
                    </button>
                </form>
            )}

            {loading ? (
                <p style={{ textAlign: "center", padding: "32px", color: "#888" }}>Loading gallery...</p>
            ) : items.length === 0 ? (
                <p style={{ textAlign: "center", padding: "40px", color: "#aaa" }}>
                    No gallery items yet. Click &quot;+ Add Gallery Item&quot; to upload photos or videos.
                </p>
            ) : (
                <div className="table-responsive-box">
                    <table className="modern-admin-table">
                        <thead>
                            <tr>
                                <th>Media</th>
                                <th>Title</th>
                                <th>Type</th>
                                <th>Category</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.map((item) => (
                                <tr key={item._id}>
                                    <td>
                                        {item.mediaType === "Video" && !item.thumbnailUrl ? (
                                            <span style={{ fontSize: "12px", fontWeight: 700, color: "#15803d" }}>Video</span>
                                        ) : (
                                            <img
                                                src={item.thumbnailUrl || item.mediaUrl}
                                                alt={item.title}
                                                className="table-media-thumb"
                                            />
                                        )}
                                    </td>
                                    <td><strong>{item.title}</strong></td>
                                    <td>{item.mediaType}</td>
                                    <td>{item.category}</td>
                                    <td>
                                        <button className="btn-delete-row" onClick={() => handleDelete(item._id)}>
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

// ── BLOGS PANEL ──────────────────────────────────────────────────────────
function BlogsPanel() {
    const STORAGE_KEY = "sewaam_blogs";
    const CATEGORIES = [
        "Animal Welfare",
        "Elderly Care",
        "Child Education",
        "Community Care",
        "Healthcare & Relief",
        "Temple Restoration",
        "General",
    ];

    const DEFAULT_SAMPLE_BLOGS = [];

    const [blogs, setBlogs] = useState(() => {
        try {
            const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
            if (saved && saved.length > 0) return saved;
        } catch (_) { }
        return [];
    });

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(false);
    const [msg, setMsg] = useState(null);

    const emptyForm = {
        title: "",
        category: "Animal Welfare",
        author: "Sewaam Foundation",
        publishedDate: new Date().toISOString().slice(0, 10),
        image: "",
        excerpt: "",
        content: "",
    };

    const [form, setForm] = useState(emptyForm);

    // Sync from API
    useEffect(() => {
        api("/blogs")
            .then((data) => {
                if (data?.blogs && data.blogs.length > 0) {
                    setBlogs(data.blogs);
                    try {
                        localStorage.setItem(STORAGE_KEY, JSON.stringify(data.blogs));
                    } catch (_) { }
                }
            })
            .catch(() => { });
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleEdit = (blog) => {
        setEditingId(blog._id || blog.slug);
        setForm({
            title: blog.title || "",
            category: blog.category || "Animal Welfare",
            author: blog.author || "Sewaam Foundation",
            publishedDate: blog.publishedDate ? new Date(blog.publishedDate).toISOString().slice(0, 10) : "",
            image: blog.image || "",
            excerpt: blog.excerpt || "",
            content: blog.content || "",
        });
        setShowForm(true);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleCancel = () => {
        setEditingId(null);
        setForm(emptyForm);
        setShowForm(false);
        setMsg(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMsg(null);

        if (!form.title.trim() || !form.content.trim()) {
            setMsg({ type: "error", text: "Please enter both Title and Content." });
            return;
        }

        setLoading(true);

        try {
            let finalImage = form.image;
            // Upload base64 if needed
            if (finalImage && finalImage.startsWith("data:")) {
                try {
                    finalImage = await uploadToCloudinary(finalImage, "sewaam/blogs");
                } catch (upErr) {
                    console.warn("Cloudinary upload failed, storing locally:", upErr.message);
                }
            }

            const payload = {
                title: form.title.trim(),
                category: form.category,
                author: form.author.trim() || "Sewaam Foundation",
                publishedDate: form.publishedDate || new Date().toISOString(),
                image: finalImage || "/images/donate-hero.jpg",
                excerpt: form.excerpt.trim() || (form.content.length > 180 ? form.content.slice(0, 180) + "..." : form.content),
                content: form.content.trim(),
            };

            if (editingId) {
                // Update existing
                let updatedBlog = null;
                try {
                    const res = await api(`/blogs/${editingId}`, {
                        method: "PUT",
                        body: JSON.stringify(payload),
                    });
                    updatedBlog = res.blog;
                } catch (_) {
                    // Offline fallback update
                    updatedBlog = { ...payload, _id: editingId, slug: editingId };
                }

                const updatedList = blogs.map((b) => ((b._id === editingId || b.slug === editingId) ? (updatedBlog || { ...b, ...payload }) : b));
                setBlogs(updatedList);
                localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedList));
                window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY, newValue: JSON.stringify(updatedList) }));
                setMsg({ type: "success", text: "Blog post updated successfully!" });
            } else {
                // Create new
                let newBlog = null;
                try {
                    const res = await api("/blogs", {
                        method: "POST",
                        body: JSON.stringify(payload),
                    });
                    newBlog = res.blog;
                } catch (_) {
                    // Offline fallback
                    const slug = form.title.toLowerCase().replace(/[^\w\s-]/g, "").replace(/[\s_-]+/g, "-");
                    newBlog = {
                        ...payload,
                        _id: `custom_blog_${Date.now()}`,
                        slug: `${slug}-${Date.now().toString().slice(-4)}`,
                    };
                }

                const updatedList = [newBlog, ...blogs];
                setBlogs(updatedList);
                localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedList));
                window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY, newValue: JSON.stringify(updatedList) }));
                setMsg({ type: "success", text: "New blog post published successfully!" });
            }

            setForm(emptyForm);
            setEditingId(null);
            setShowForm(false);
        } catch (err) {
            setMsg({ type: "error", text: err.message || "Failed to save blog post." });
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (blogId) => {
        if (!window.confirm("Are you sure you want to delete this blog post?")) return;

        try {
            await api(`/blogs/${blogId}`, { method: "DELETE" }).catch(() => { });
            const updated = blogs.filter((b) => b._id !== blogId && b.slug !== blogId);
            setBlogs(updated);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
            // Notify same-tab listeners (Blog.jsx visibilitychange will catch cross-tab)
            window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY, newValue: JSON.stringify(updated) }));
            setMsg({ type: "success", text: "Blog post deleted." });
        } catch (err) {
            setMsg({ type: "error", text: "Could not delete blog post." });
        }
    };

    return (
        <div>
            <div className="panel-action-bar" style={{ marginBottom: "26px" }}>
                <div>
                    <h3 style={{ margin: "0 0 6px 0", fontSize: "18px", fontWeight: "800", color: "#171717" }}>
                        Blog Posts Management ({blogs.length})
                    </h3>
                    <p style={{ margin: 0, fontSize: "13.5px", color: "#666", lineHeight: 1.5 }}>
                        Create, edit, and publish stories and updates to the official Sewaam Foundation Blog.
                    </p>
                </div>
                <button
                    className={showForm ? "btn-cancel-action" : "btn-primary-action"}
                    style={{ whiteSpace: "nowrap", flexShrink: 0 }}
                    onClick={() => {
                        if (showForm) handleCancel();
                        else {
                            setForm(emptyForm);
                            setEditingId(null);
                            setShowForm(true);
                        }
                    }}
                >
                    {showForm ? "✕ Close Form" : "+ Create New Blog Post"}
                </button>
            </div>

            {msg && (
                <div
                    style={{
                        padding: "12px 18px",
                        borderRadius: "8px",
                        marginBottom: "22px",
                        fontSize: "14px",
                        fontWeight: "600",
                        background: msg.type === "success" ? "#f0fdf4" : "#fffbeb",
                        color: msg.type === "success" ? "#15803d" : "#92400e",
                        border: `1px solid ${msg.type === "success" ? "#bbf7d0" : "#fde68a"}`,
                    }}
                >
                    {msg.text}
                </div>
            )}

            {/* Create / Edit Form */}
            {showForm && (
                <form onSubmit={handleSubmit} className="admin-card-form">
                    <h4 className="form-header-title">
                        {editingId ? "Edit Blog Post" : "Create New Blog Post"}
                    </h4>

                    <div className="form-fields-grid">
                        <div className="form-field-group">
                            <label className="field-label">Blog Title *</label>
                            <input
                                type="text"
                                name="title"
                                className="field-input"
                                placeholder="e.g. Help Save 300+ Injured And Abandoned Cows This Mahashivratri"
                                value={form.title}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-field-group">
                            <label className="field-label">Category / Cause Area</label>
                            <select
                                name="category"
                                className="field-select"
                                value={form.category}
                                onChange={handleChange}
                            >
                                {CATEGORIES.map((cat) => (
                                    <option key={cat} value={cat}>
                                        {cat}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-field-group">
                            <label className="field-label">Author Name</label>
                            <input
                                type="text"
                                name="author"
                                className="field-input"
                                placeholder="Sewaam Foundation"
                                value={form.author}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="form-field-group">
                            <label className="field-label">Publish Date</label>
                            <input
                                type="date"
                                name="publishedDate"
                                className="field-input"
                                value={form.publishedDate}
                                onChange={handleChange}
                            />
                        </div>

                        {/* Featured Image — full width */}
                        <div className="form-field-group full-width">
                            <DirectImageUploader
                                value={form.image}
                                onChange={(img) => setForm((f) => ({ ...f, image: img }))}
                                label="Featured Article Cover Image *"
                            />
                        </div>

                        {/* Short Excerpt — full width */}
                        <div className="form-field-group full-width">
                            <label className="field-label">Short Excerpt (Displayed on the card) *</label>
                            <textarea
                                name="excerpt"
                                className="field-textarea"
                                rows={2}
                                placeholder="A concise summary of the article that appears on the blog listing card..."
                                value={form.excerpt}
                                onChange={handleChange}
                            />
                        </div>

                        {/* Full Content — full width */}
                        <div className="form-field-group full-width">
                            <label className="field-label">Full Blog Content / Story *</label>
                            <textarea
                                name="content"
                                className="field-textarea"
                                rows={8}
                                placeholder="Write the complete story here. Separate paragraphs with a blank line. Use '### Subheading' for sectional headers..."
                                value={form.content}
                                onChange={handleChange}
                                required
                            />
                            <small style={{ color: "#888", fontSize: "12px", marginTop: "4px" }}>
                                Separate paragraphs with an empty line. You can start a line with <code>### Subheading</code> for subheadings.
                            </small>
                        </div>
                    </div>

                    <div style={{ display: "flex", gap: "12px", marginTop: "16px" }}>
                        <button type="submit" className="btn-primary-action" disabled={loading}>
                            {loading ? "Saving..." : editingId ? "✓ Update Blog Post" : "✓ Publish Blog Post"}
                        </button>
                        <button type="button" className="btn-cancel-action" onClick={handleCancel}>
                            Cancel
                        </button>
                    </div>
                </form>
            )}

            {/* Blogs Table */}
            {blogs.length === 0 ? (
                <div style={{ textAlign: "center", padding: "48px 20px", color: "#888", background: "#ffffff", borderRadius: "14px", border: "1px dashed #e0e0e0", marginTop: "16px" }}>
                    <p style={{ margin: "0 0 12px 0", fontSize: "15px", fontWeight: "600", color: "#555" }}>
                        No blog posts yet.
                    </p>
                    <button
                        type="button"
                        className="btn-primary-action"
                        onClick={() => {
                            setForm(emptyForm);
                            setEditingId(null);
                            setShowForm(true);
                        }}
                    >
                        + Create Your First Blog Post
                    </button>
                </div>
            ) : (
                <div className="table-responsive-box" style={{ marginTop: "16px" }}>
                    <table className="modern-admin-table">
                        <thead>
                            <tr>
                                <th>Image</th>
                                <th>Title</th>
                                <th>Category</th>
                                <th>Author</th>
                                <th>Date</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {blogs.map((b) => (
                                <tr key={b._id || b.slug}>
                                    <td>
                                        <img
                                            src={b.image || "/images/donate-hero.jpg"}
                                            alt={b.title}
                                            className="table-media-thumb"
                                            onError={(e) => { e.target.src = "/images/donate-hero.jpg"; }}
                                        />
                                    </td>
                                    <td>
                                        <strong>{b.title}</strong>
                                        <div style={{ fontSize: "12px", color: "#888", marginTop: "2px", maxWidth: "260px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                            {b.excerpt}
                                        </div>
                                    </td>
                                    <td>
                                        <span className="badge-category">{b.category || "General"}</span>
                                    </td>
                                    <td>{b.author || "Sewaam"}</td>
                                    <td style={{ whiteSpace: "nowrap", fontSize: "13px" }}>
                                        {b.publishedDate ? new Date(b.publishedDate).toLocaleDateString("en-GB") : "—"}
                                    </td>
                                    <td>
                                        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                                            <a
                                                href={`/blog/${b.slug || b._id}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                style={{ color: "#f5a623", fontSize: "12.5px", fontWeight: "600", textDecoration: "none" }}
                                            >
                                                View ↗
                                            </a>
                                            <button
                                                type="button"
                                                className="btn-edit-row"
                                                onClick={() => handleEdit(b)}
                                                style={{
                                                    background: "#eaf4fb",
                                                    color: "#0d6efd",
                                                    border: "none",
                                                    padding: "5px 10px",
                                                    borderRadius: "6px",
                                                    cursor: "pointer",
                                                    fontSize: "12px",
                                                    fontWeight: "600",
                                                }}
                                            >
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                className="btn-delete-row"
                                                onClick={() => handleDelete(b._id || b.slug)}
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

// ── Super Admin: Staff & Role Access Control (RBAC) ──────────────────────────
const STAFF_PERMISSIONS_OPTIONS = [
    { id: "HeroSlider", label: "Home Top Banner", desc: "Upload top banner photos shown on the Home page" },
    { id: "StorySlides", label: "Home Stories Slider", desc: "Upload Our Stories photos/videos on the Home page" },
    { id: "Campaigns", label: "Donation Causes", desc: "Create causes, videos & preset donation boxes" },
    { id: "Blogs", label: "Blog & Articles", desc: "Write, edit, publish & delete articles on /blog" },
    { id: "Gallery", label: "Photo & Video Gallery", desc: "Upload photos & videos to /gallery" },
    { id: "Donations", label: "Donations & 80G", desc: "View donor records & print 80G receipts" },
    { id: "Volunteers", label: "Volunteer Requests", desc: "Review volunteer applications from /volunteer" },
    { id: "Contacts", label: "Contact Inquiries", desc: "Manage contact messages from /contact" },
];

function StaffAccessPanel() {
    const [staffList, setStaffList] = useState([]);
    const [loading, setLoading] = useState(false);
    const [msg, setMsg] = useState(null);
    const [editId, setEditId] = useState(null);
    const [showPass, setShowPass] = useState(false);
    const [visiblePasswords, setVisiblePasswords] = useState({});
    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        permissions: ["Blogs"],
        isActive: true,
    });

    const toggleShowPassword = (id) => {
        setVisiblePasswords((prev) => ({ ...prev, [id]: !prev[id] }));
    };

    const resetForm = () => {
        setForm({
            name: "",
            email: "",
            password: "",
            permissions: ["Blogs"],
            isActive: true,
        });
        setEditId(null);
        setShowPass(false);
    };

    const loadStaff = async () => {
        setLoading(true);
        try {
            const res = await fetch(`${BASE_URL}/admin/staff`);
            const data = await res.json();
            if (data.success && Array.isArray(data.data) && data.data.length > 0) {
                setStaffList(data.data);
                localStorage.setItem("sewaam_staff_admins", JSON.stringify(data.data));
                setLoading(false);
                return;
            }
        } catch (err) {
            console.warn("Backend staff fetch failed, checking localStorage:", err);
        }

        try {
            const local = JSON.parse(localStorage.getItem("sewaam_staff_admins") || "[]");
            setStaffList(local);
        } catch {
            setStaffList([]);
        }
        setLoading(false);
    };

    useEffect(() => {
        loadStaff();
    }, []);

    const togglePerm = (permId) => {
        setForm((prev) => {
            const exists = prev.permissions.includes(permId);
            return {
                ...prev,
                permissions: exists
                    ? prev.permissions.filter((p) => p !== permId)
                    : [...prev.permissions, permId],
            };
        });
    };

    const selectOnlyBlogs = () => setForm((prev) => ({ ...prev, permissions: ["Blogs"] }));
    const selectAllPerms = () => setForm((prev) => ({ ...prev, permissions: STAFF_PERMISSIONS_OPTIONS.map((p) => p.id) }));
    const clearAllPerms = () => setForm((prev) => ({ ...prev, permissions: [] }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMsg(null);

        const cleanName = form.name.trim();
        const cleanEmail = form.email.trim().toLowerCase();
        const cleanPass = form.password.trim();

        if (!cleanName) return setMsg({ type: "error", text: "Please enter the staff member's name." });
        if (!cleanEmail) return setMsg({ type: "error", text: "Please enter a valid email address." });
        if (!editId && (!cleanPass || cleanPass.length < 6)) {
            return setMsg({ type: "error", text: "Password must be at least 6 characters long." });
        }
        if (form.permissions.length === 0) {
            return setMsg({ type: "error", text: "Please assign at least one section permission (e.g. Blog Posts)." });
        }

        const local = JSON.parse(localStorage.getItem("sewaam_staff_admins") || "[]");
        let updatedList = [];
        let finalPass = cleanPass;

        if (editId) {
            updatedList = local.map((s) => {
                if (s._id === editId) {
                    finalPass = cleanPass ? cleanPass : s.password;
                    return {
                        ...s,
                        name: cleanName,
                        email: cleanEmail,
                        permissions: form.permissions,
                        isActive: form.isActive !== false,
                        password: finalPass,
                        updatedAt: new Date().toISOString(),
                    };
                }
                return s;
            });
        } else {
            const newMember = {
                _id: "staff_" + Date.now(),
                name: cleanName,
                email: cleanEmail,
                password: cleanPass,
                role: "staff_admin",
                permissions: form.permissions,
                isActive: form.isActive !== false,
                createdAt: new Date().toISOString(),
            };
            updatedList = [newMember, ...local];
        }

        // 1. Immediately persist locally & notify any open windows
        localStorage.setItem("sewaam_staff_admins", JSON.stringify(updatedList));
        setStaffList(updatedList);
        window.dispatchEvent(new Event("sewaam_staff_updated"));

        // 2. Also sync to MongoDB backend
        try {
            const url = editId ? `${BASE_URL}/admin/staff/${editId}` : `${BASE_URL}/admin/staff`;
            const method = editId ? "PUT" : "POST";
            await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: cleanName,
                    email: cleanEmail,
                    password: cleanPass,
                    permissions: form.permissions,
                    isActive: form.isActive !== false,
                }),
            });
        } catch (apiErr) {
            console.warn("Backend staff sync queued:", apiErr);
        }

        setMsg({
            type: "success",
            text: editId
                ? `Staff admin "${cleanName}" updated successfully!`
                : `Staff admin "${cleanName}" created! Login Email: "${cleanEmail}", Password: "${cleanPass}". They can now sign in using the Staff Admin tab!`,
        });
        resetForm();
    };

    const handleEdit = (staff) => {
        setEditId(staff._id);
        setForm({
            name: staff.name,
            email: staff.email,
            password: "",
            permissions: staff.permissions || [],
            isActive: staff.isActive !== false,
        });
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleDelete = async (id, name) => {
        if (!window.confirm(`Are you sure you want to revoke admin access for "${name}"?`)) return;
        const local = JSON.parse(localStorage.getItem("sewaam_staff_admins") || "[]");
        const updated = local.filter((s) => s._id !== id);
        localStorage.setItem("sewaam_staff_admins", JSON.stringify(updated));
        setStaffList(updated);
        window.dispatchEvent(new Event("sewaam_staff_updated"));

        try {
            await fetch(`${BASE_URL}/admin/staff/${id}`, { method: "DELETE" });
        } catch (e) {
            console.warn("Delete staff API failed, updating local:", e);
        }

        setMsg({ type: "info", text: `Admin access revoked for "${name}".` });
        if (editId === id) resetForm();
    };

    return (
        <div>
            {/* Quick overview banner */}
            <div className="rbac-quick-info">
                <div>
                    <div className="rbac-quick-title">🛡️ Super Admin Control: Role-Based Access Control (RBAC)</div>
                    <p className="rbac-quick-desc">
                        As <strong>Super Admin</strong>, you have full control over all website features. Use this panel to create staff accounts with limited, section-specific access (e.g., granting a writer access only to <strong>Blog Posts</strong>, keeping all other areas hidden from them).
                    </p>
                </div>
                <div style={{ display: "flex", gap: "10px" }}>
                    <span className="quick-pill" style={{ background: "#dcfce7", color: "#15803d" }}>
                        Super Admin: <strong>Full Access</strong>
                    </span>
                    <span className="quick-pill" style={{ background: "#e0f2fe", color: "#0369a1" }}>
                        Staff Members: <strong>{staffList.length}</strong>
                    </span>
                </div>
            </div>

            {msg && <div className={`admin-alert-banner ${msg.type}`}>{msg.text}</div>}

            {/* Form: Add or Edit Staff Member */}
            <form onSubmit={handleSubmit} className="admin-card-form" style={{ marginBottom: "32px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", borderBottom: "1px solid #f1f5f9", paddingBottom: "14px" }}>
                    <div>
                        <h3 style={{ margin: 0, fontSize: "17.5px", fontWeight: "800", color: "#1e293b" }}>
                            {editId ? "Edit Staff Admin Permissions" : "Create New Staff Admin"}
                        </h3>
                        <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#64748b" }}>
                            {editId
                                ? "Update the name or change the sections this staff member can access."
                                : "Create a login for a staff member and select exactly which sections they are allowed to manage."}
                        </p>
                    </div>
                    {editId && (
                        <button
                            type="button"
                            onClick={resetForm}
                            className="btn-cancel-action"
                        >
                            Cancel Edit
                        </button>
                    )}
                </div>

                <div className="form-fields-grid">
                    <div className="form-field-group">
                        <label className="field-label">Staff Member Full Name *</label>
                        <input
                            type="text"
                            className="field-input"
                            placeholder="e.g. Rahul Sharma (Blog Writer)"
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            required
                        />
                    </div>

                    <div className="form-field-group">
                        <label className="field-label">Staff Email Address (Login ID) *</label>
                        <input
                            type="email"
                            className="field-input"
                            placeholder="e.g. rahul.blog@sewaam.com"
                            value={form.email}
                            onChange={(e) => setForm({ ...form, email: e.target.value })}
                            disabled={!!editId}
                            required
                        />
                    </div>

                    <div className="form-field-group">
                        <label className="field-label">
                            {editId ? "New Password (leave blank to keep current)" : "Login Password * (min. 6 characters)"}
                        </label>
                        <div style={{ position: "relative", display: "flex", alignItems: "center", width: "100%" }}>
                            <input
                                type={showPass ? "text" : "password"}
                                className="field-input"
                                placeholder={editId ? "•••••••• (unchanged)" : "Enter secure password"}
                                value={form.password}
                                onChange={(e) => setForm({ ...form, password: e.target.value })}
                                required={!editId}
                                style={{ paddingRight: "44px" }}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPass(!showPass)}
                                style={{
                                    position: "absolute",
                                    right: "12px",
                                    background: "none",
                                    border: "none",
                                    cursor: "pointer",
                                    padding: "4px",
                                    color: "#64748b",
                                    display: "flex",
                                    alignItems: "center",
                                }}
                                title={showPass ? "Hide password" : "Show password"}
                            >
                                {showPass ? (
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                                        <line x1="1" y1="1" x2="23" y2="23" />
                                    </svg>
                                ) : (
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                        <circle cx="12" cy="12" r="3" />
                                    </svg>
                                )}
                            </button>
                        </div>
                    </div>

                    <div className="form-field-group">
                        <label className="field-label">Account Status</label>
                        <select
                            className="field-select"
                            value={form.isActive ? "active" : "inactive"}
                            onChange={(e) => setForm({ ...form, isActive: e.target.value === "active" })}
                        >
                            <option value="active">Active (Permitted to log in)</option>
                            <option value="inactive">Deactivated (Temporarily blocked)</option>
                        </select>
                    </div>
                </div>

                {/* Section Permissions Selection */}
                <div style={{ marginTop: "20px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px", flexWrap: "wrap", gap: "8px" }}>
                        <label style={{ margin: 0, fontWeight: "700", color: "#1e293b", fontSize: "14px" }}>
                            Assigned Module Access (What this staff admin can see & manage) *
                        </label>
                        <div className="quick-perm-presets">
                            <button type="button" className="btn-perm-preset" onClick={selectOnlyBlogs} style={{ background: "#fef3c7", color: "#92400e", borderColor: "#fde68a" }}>
                                ✍️ Only Blog Posts
                            </button>
                            <button type="button" className="btn-perm-preset" onClick={selectAllPerms}>
                                ✓ Select All
                            </button>
                            <button type="button" className="btn-perm-preset" onClick={clearAllPerms}>
                                ✕ Clear
                            </button>
                        </div>
                    </div>

                    <div className="perm-checkbox-grid">
                        {STAFF_PERMISSIONS_OPTIONS.map((opt) => {
                            const isChecked = form.permissions.includes(opt.id);
                            return (
                                <div
                                    key={opt.id}
                                    className={`perm-checkbox-item ${isChecked ? "selected" : ""}`}
                                    onClick={() => togglePerm(opt.id)}
                                    style={{
                                        display: "flex",
                                        flexDirection: "row",
                                        alignItems: "flex-start",
                                        gap: "12px",
                                        padding: "14px 16px",
                                        background: isChecked ? "#dcfce7" : "#f8fafc",
                                        border: isChecked ? "1.5px solid #15803d" : "1.5px solid #e2e8f0",
                                        borderRadius: "10px",
                                        cursor: "pointer"
                                    }}
                                >
                                    <input
                                        type="checkbox"
                                        checked={isChecked}
                                        onChange={() => togglePerm(opt.id)}
                                        onClick={(e) => e.stopPropagation()}
                                        style={{
                                            width: "17px",
                                            height: "17px",
                                            flexShrink: 0,
                                            marginTop: "2px",
                                            accentColor: "#15803d",
                                            cursor: "pointer"
                                        }}
                                    />
                                    <div style={{ display: "flex", flexDirection: "column", gap: "6px", flex: 1 }}>
                                        <span style={{ display: "block", fontSize: "13.5px", fontWeight: 700, color: "#1e293b", lineHeight: 1.3, margin: 0 }}>{opt.label}</span>
                                        <span style={{ display: "block", fontSize: "11.5px", color: "#64748b", lineHeight: 1.45, margin: 0 }}>{opt.desc}</span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div style={{ display: "flex", gap: "12px", alignItems: "center", marginTop: "24px" }}>
                    <button type="submit" className="staff-submit-btn">
                        {editId ? "Update Staff Admin" : "Create Staff Admin"}
                    </button>
                    {editId && (
                        <button type="button" onClick={resetForm} className="btn-cancel-action">
                            Cancel
                        </button>
                    )}
                </div>
            </form>

            {/* Staff Members List */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                <h3 style={{ margin: 0, fontSize: "17px", fontWeight: "800", color: "#1e293b" }}>
                    👥 Configured Staff Admins ({staffList.length})
                </h3>
                <span style={{ fontSize: "12px", color: "#64748b" }}>
                    Staff admins only see their assigned sections upon signing in
                </span>
            </div>

            {loading ? (
                <div style={{ textAlign: "center", padding: "40px", color: "#64748b" }}>Loading staff list…</div>
            ) : staffList.length === 0 ? (
                <div className="admin-card-form" style={{ textAlign: "center", padding: "48px 20px" }}>
                    <div style={{ fontSize: "36px", marginBottom: "12px" }}>👥</div>
                    <h4 style={{ margin: "0 0 6px 0", color: "#1e293b" }}>No Staff Admins Added Yet</h4>
                    <p style={{ margin: 0, fontSize: "13px", color: "#64748b", maxWidth: "460px", marginLeft: "auto", marginRight: "auto" }}>
                        Create your first staff admin above (for example, assign a writer <strong>Blog Posts</strong> only) so they can create content without seeing other areas.
                    </p>
                </div>
            ) : (
                <div className="table-responsive">
                    <table className="modern-admin-table">
                        <thead>
                            <tr>
                                <th>Staff Member</th>
                                <th>Email (Login ID)</th>
                                <th>Staff Password</th>
                                <th>Role</th>
                                <th>Assigned Section Access</th>
                                <th>Status</th>
                                <th style={{ textAlign: "right" }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {staffList.map((staff) => (
                                <tr key={staff._id}>
                                    <td>
                                        <strong>{staff.name}</strong>
                                    </td>
                                    <td style={{ color: "#475569", fontFamily: "monospace", fontSize: "13px" }}>
                                        {staff.email}
                                    </td>
                                    <td style={{ fontFamily: "monospace", fontSize: "13px" }}>
                                        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                                            <span>{visiblePasswords[staff._id] ? staff.password : "••••••••"}</span>
                                            <button
                                                type="button"
                                                onClick={() => toggleShowPassword(staff._id)}
                                                style={{
                                                    background: "none",
                                                    border: "none",
                                                    cursor: "pointer",
                                                    padding: "2px",
                                                    color: "#64748b",
                                                }}
                                                title={visiblePasswords[staff._id] ? "Hide password" : "Show password"}
                                            >
                                                {visiblePasswords[staff._id] ? (
                                                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                                                        <line x1="1" y1="1" x2="23" y2="23" />
                                                    </svg>
                                                ) : (
                                                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                                        <circle cx="12" cy="12" r="3" />
                                                    </svg>
                                                )}
                                            </button>
                                        </div>
                                    </td>
                                    <td>
                                        <span className="admin-role-badge badge-staff">
                                            Staff Admin
                                        </span>
                                    </td>
                                    <td>
                                        <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
                                            {staff.permissions && staff.permissions.length > 0 ? (
                                                staff.permissions.map((p) => {
                                                    const opt = STAFF_PERMISSIONS_OPTIONS.find((o) => o.id === p);
                                                    const label = opt ? opt.label : p;
                                                    const isBlog = p === "Blogs";
                                                    return (
                                                        <span
                                                            key={p}
                                                            className={`perm-badge-pill ${isBlog ? "pill-blog" : ""}`}
                                                        >
                                                            {label}
                                                        </span>
                                                    );
                                                })
                                            ) : (
                                                <span style={{ fontSize: "12px", color: "#94a3b8" }}>No sections assigned</span>
                                            )}
                                        </div>
                                    </td>
                                    <td>
                                        <span
                                            style={{
                                                display: "inline-block",
                                                padding: "3px 10px",
                                                borderRadius: "999px",
                                                fontSize: "11.5px",
                                                fontWeight: "700",
                                                background: staff.isActive !== false ? "#dcfce7" : "#fef3c7",
                                                color: staff.isActive !== false ? "#15803d" : "#92400e",
                                            }}
                                        >
                                            {staff.isActive !== false ? "Active" : "Inactive"}
                                        </span>
                                    </td>
                                    <td style={{ textAlign: "right" }}>
                                        <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
                                            <button
                                                type="button"
                                                onClick={() => handleEdit(staff)}
                                                style={{
                                                    background: "#e0f2fe",
                                                    color: "#0369a1",
                                                    border: "none",
                                                    padding: "5px 12px",
                                                    borderRadius: "6px",
                                                    cursor: "pointer",
                                                    fontSize: "12px",
                                                    fontWeight: "600",
                                                }}
                                            >
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                className="btn-delete-row"
                                                onClick={() => handleDelete(staff._id, staff.name)}
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

