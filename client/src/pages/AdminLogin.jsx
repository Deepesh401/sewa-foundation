import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    Container,
    Card,
    TextInput,
    PasswordInput,
    Button,
    Tabs,
    Group,
    Stack,
    Text,
    Alert,
    Badge,
    Loader,
    Center,
    Paper,
    ThemeIcon,
} from "@mantine/core";
import { IconAlertCircle, IconCheck, IconMail } from "@tabler/icons-react";
import OtpInput from "../components/OtpInput";
import "./AdminLogin.css";

const ADMIN_EMAIL = import.meta.env.VITE_ADMIN_EMAIL || "deepeshanjana61@gmail.com";
const ADMIN_PASS = import.meta.env.VITE_ADMIN_PASS || "sewaam@2026";
const ADMIN_EMAIL_2 = import.meta.env.VITE_ADMIN_EMAIL_2 || "";
const ADMIN_PASS_2 = import.meta.env.VITE_ADMIN_PASS_2 || "";
const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function AdminLogin() {
    const navigate = useNavigate();
    const [roleMode, setRoleMode]       = useState("super_admin"); // "super_admin" | "staff_admin"
    const [authMethod, setAuthMethod]   = useState("otp");         // "otp" | "password"
    const [step, setStep]               = useState("input");       // "input" | "otp"
    const [email, setEmail]             = useState("");
    const [otp, setOtp]                 = useState("");
    const [password, setPassword]       = useState("");
    const [showPass, setShowPass]       = useState(false);
    const [error, setError]             = useState(null);
    const [infoMsg, setInfoMsg]         = useState(null);
    const [loading, setLoading]         = useState(false);
    const [resendTimer, setResendTimer] = useState(0);

    // Resend countdown timer
    useEffect(() => {
        if (resendTimer > 0) {
            const timer = setTimeout(() => setResendTimer((t) => t - 1), 1000);
            return () => clearTimeout(timer);
        }
    }, [resendTimer]);

    const handleRoleSwitch = (newRole) => {
        setRoleMode(newRole);
        setError(null);
        setInfoMsg(null);
        setStep("input");
        setOtp("");
    };

    // ── SEND OTP FOR ADMIN / SUPER ADMIN ─────────────────────────────
    const handleSendOtp = async (e) => {
        if (e) e.preventDefault();
        setError(null);
        setInfoMsg(null);

        if (!email.trim()) {
            return setError("Please enter your email address.");
        }

        setLoading(true);
        const enteredEmail = email.trim().toLowerCase();

        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 30000);

        try {
            const res = await fetch(`${BASE_URL}/admin/send-otp`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: enteredEmail, role: roleMode }),
                signal: controller.signal,
            });
            clearTimeout(timeout);
            const data = await res.json();

            if (data.success) {
                setStep("otp");
                setResendTimer(60);
                setLoading(false);
                return;
            } else {
                setError(data.message || "Failed to send verification code.");
                setLoading(false);
                return;
            }
        } catch (fetchErr) {
            clearTimeout(timeout);
            if (fetchErr.name === "AbortError") {
                setError("Request timed out. Server is taking too long. Please try again.");
                setLoading(false);
                return;
            }
            console.warn("Backend send-otp failed, trying local fallback:", fetchErr);
        }

        // Offline / local fallback OTP check
        if (roleMode === "super_admin") {
            const isMaster = enteredEmail === ADMIN_EMAIL.toLowerCase() || enteredEmail === "admin";
            if (isMaster) {
                const dummyOtp = "123456";
                sessionStorage.setItem("local_admin_otp", dummyOtp);
                setInfoMsg(`[Local/Dev Mode] Verification code generated: ${dummyOtp}`);
                setStep("otp");
                setResendTimer(60);
                setLoading(false);
                return;
            }
        } else {
            const localStaff = JSON.parse(localStorage.getItem("sewaam_staff_admins") || "[]");
            const foundStaff = localStaff.find((s) => s.email.toLowerCase() === enteredEmail);
            if (foundStaff) {
                const dummyOtp = "123456";
                sessionStorage.setItem("local_admin_otp", dummyOtp);
                setInfoMsg(`[Local/Dev Mode] Verification code generated: ${dummyOtp}`);
                setStep("otp");
                setResendTimer(60);
                setLoading(false);
                return;
            }
        }

        setError("No admin account found with this email address.");
        setLoading(false);
    };

    // ── VERIFY OTP FOR ADMIN / SUPER ADMIN ───────────────────────────
    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        setError(null);

        if (!otp.trim() || otp.trim().length < 6) {
            return setError("Please enter the complete 6-digit verification code.");
        }

        setLoading(true);
        const enteredEmail = email.trim().toLowerCase();
        const enteredOtp = otp.trim();

        // 1. Try backend verification
        try {
            const res = await fetch(`${BASE_URL}/admin/verify-otp`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: enteredEmail, otp: enteredOtp, role: roleMode }),
            });
            const data = await res.json();

            if (data.success) {
                sessionStorage.setItem("admin_auth", "true");
                sessionStorage.setItem("admin_role", data.role || roleMode);
                sessionStorage.setItem("admin_name", data.name || (roleMode === "super_admin" ? "Super Admin" : "Staff Admin"));
                sessionStorage.setItem("admin_email", data.email || enteredEmail);
                sessionStorage.setItem("admin_permissions", JSON.stringify(data.permissions || (roleMode === "super_admin" ? ["all"] : [])));
                navigate("/sewaam-mgmt/dashboard", { replace: true });
                setLoading(false);
                return;
            } else {
                setError(data.message || "Invalid or expired code.");
                setLoading(false);
                return;
            }
        } catch (err) {
            console.warn("Backend verify-otp unreachable, trying fallback:", err);
        }

        // 2. Offline fallback
        const localSavedOtp = sessionStorage.getItem("local_admin_otp");
        if (localSavedOtp && localSavedOtp === enteredOtp) {
            sessionStorage.removeItem("local_admin_otp");
            if (roleMode === "super_admin") {
                sessionStorage.setItem("admin_auth", "true");
                sessionStorage.setItem("admin_role", "super_admin");
                sessionStorage.setItem("admin_name", "Super Admin");
                sessionStorage.setItem("admin_email", enteredEmail);
                sessionStorage.setItem("admin_permissions", JSON.stringify(["all"]));
            } else {
                const localStaff = JSON.parse(localStorage.getItem("sewaam_staff_admins") || "[]");
                const found = localStaff.find((s) => s.email.toLowerCase() === enteredEmail);
                sessionStorage.setItem("admin_auth", "true");
                sessionStorage.setItem("admin_role", "staff_admin");
                sessionStorage.setItem("admin_name", found ? found.name : "Staff Admin");
                sessionStorage.setItem("admin_email", enteredEmail);
                sessionStorage.setItem("admin_permissions", JSON.stringify(found ? found.permissions : []));
            }
            navigate("/sewaam-mgmt/dashboard", { replace: true });
            setLoading(false);
            return;
        }

        setError("Invalid verification code. Please check your email or request a new code.");
        setLoading(false);
    };

    // ── PASSWORD LOGIN (FALLBACK / ALTERNATIVE) ──────────────────────
    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        setError(null);

        if (!email.trim()) return setError("Please enter your email address.");
        if (!password.trim()) return setError("Please enter your password.");

        setLoading(true);
        const enteredEmail = email.trim().toLowerCase();
        const enteredPass = password.trim();

        if (roleMode === "super_admin") {
            const isMaster1 = (enteredEmail === ADMIN_EMAIL.toLowerCase() || enteredEmail === "admin") && enteredPass === ADMIN_PASS;
            const isAdmin2 = ADMIN_EMAIL_2 && (enteredEmail === ADMIN_EMAIL_2.toLowerCase() || enteredEmail === "admin2") && enteredPass === ADMIN_PASS_2;

            if (isMaster1 || isAdmin2) {
                sessionStorage.setItem("admin_auth", "true");
                sessionStorage.setItem("admin_role", "super_admin");
                sessionStorage.setItem("admin_name", "Super Admin");
                sessionStorage.setItem("admin_email", enteredEmail);
                sessionStorage.setItem("admin_permissions", JSON.stringify(["all"]));
                navigate("/sewaam-mgmt/dashboard", { replace: true });
                setLoading(false);
                return;
            }

            try {
                const res = await fetch(`${BASE_URL}/admin/login`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ email: enteredEmail, password: enteredPass }),
                });
                const data = await res.json();
                if (data.success && data.role === "super_admin") {
                    sessionStorage.setItem("admin_auth", "true");
                    sessionStorage.setItem("admin_role", "super_admin");
                    sessionStorage.setItem("admin_name", data.name || "Super Admin");
                    sessionStorage.setItem("admin_email", data.email || enteredEmail);
                    sessionStorage.setItem("admin_permissions", JSON.stringify(["all"]));
                    navigate("/sewaam-mgmt/dashboard", { replace: true });
                    setLoading(false);
                    return;
                }
            } catch (err) {}

            setError("Invalid Super Admin credentials.");
            setLoading(false);
            return;
        }

        // Staff password check
        const localStaff = JSON.parse(localStorage.getItem("sewaam_staff_admins") || "[]");
        const foundStaff = localStaff.find(
            (s) => s.email.toLowerCase() === enteredEmail && s.password === enteredPass
        );

        if (foundStaff) {
            if (foundStaff.isActive === false) {
                setError("This staff account has been deactivated.");
                setLoading(false);
                return;
            }
            sessionStorage.setItem("admin_auth", "true");
            sessionStorage.setItem("admin_role", "staff_admin");
            sessionStorage.setItem("admin_name", foundStaff.name);
            sessionStorage.setItem("admin_email", foundStaff.email);
            sessionStorage.setItem("admin_permissions", JSON.stringify(foundStaff.permissions || []));
            navigate("/sewaam-mgmt/dashboard", { replace: true });
            setLoading(false);
            return;
        }

        try {
            const res = await fetch(`${BASE_URL}/admin/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: enteredEmail, password: enteredPass }),
            });
            const data = await res.json();
            if (data.success) {
                sessionStorage.setItem("admin_auth", "true");
                sessionStorage.setItem("admin_role", "staff_admin");
                sessionStorage.setItem("admin_name", data.name || "Staff Admin");
                sessionStorage.setItem("admin_email", data.email || enteredEmail);
                sessionStorage.setItem("admin_permissions", JSON.stringify(data.permissions || []));
                navigate("/sewaam-mgmt/dashboard", { replace: true });
                setLoading(false);
                return;
            }
        } catch (fetchErr) {}

        setError("Invalid staff email or password. Please verify your credentials.");
        setLoading(false);
    };

    return (
        <div className="admin-login-page">
            <div className="login-card">

                <div className="login-logo-wrap">
                    <img
                        src="/images/sewaam_foundation_logo_dark_text_transparent.png"
                        alt="Sewaam Foundation"
                        className="login-brand-logo"
                        onError={(e) => { e.target.src = "/images/sewaam_foundation_logo_dark_text_transparent.png"; }}
                    />
                </div>

                <h1 className="login-title">Admin Portal Sign In</h1>
                <p className="login-subtitle">
                    Select your access role and sign in securely
                </p>

                {/* Role Switcher: Super Admin vs Staff Admin */}
                <div className="login-role-selector">
                    <button
                        type="button"
                        className={`login-role-tab ${roleMode === "super_admin" ? "active" : ""}`}
                        onClick={() => handleRoleSwitch("super_admin")}
                    >
                        <span>Super Admin</span>
                    </button>
                    <button
                        type="button"
                        className={`login-role-tab ${roleMode === "staff_admin" ? "active" : ""}`}
                        onClick={() => handleRoleSwitch("staff_admin")}
                    >
                        <span>Admin / Staff</span>
                    </button>
                </div>

                <div className="role-desc-callout">
                    {roleMode === "super_admin" ? (
                        <>
                            <strong>Super Admin Access:</strong> Master control with full site access, campaigns, donations, and staff role management.
                        </>
                    ) : (
                        <>
                            <strong>Staff Admin Access:</strong> Sign in with the email assigned by your Super Admin to access your permitted sections (e.g. Blog Posts).
                        </>
                    )}
                </div>

                {infoMsg && (
                    <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", color: "#166534", padding: "10px 14px", borderRadius: "8px", fontSize: "12.5px", marginBottom: "16px", textAlign: "left" }}>
                        ✉️ {infoMsg}
                    </div>
                )}

                {error && (
                    <div className="login-error-box" style={{ marginBottom: "16px" }}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                            <circle cx="12" cy="12" r="10" />
                            <line x1="12" y1="8" x2="12" y2="12" />
                            <line x1="12" y1="16" x2="12.01" y2="16" />
                        </svg>
                        <span>{error}</span>
                    </div>
                )}

                {/* ── FLOW 1: EMAIL OTP AUTHENTICATION (DEFAULT) ── */}
                {authMethod === "otp" ? (
                    step === "input" ? (
                        <form onSubmit={handleSendOtp} className="login-form" noValidate>
                            <div className="form-group-item">
                                <label className="field-label" htmlFor="email">
                                    {roleMode === "super_admin" ? "Super Admin Email Address" : "Staff Email Address"}
                                </label>
                                <input
                                    id="email"
                                    type="email"
                                    className="login-input"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder={roleMode === "super_admin" ? "deepeshanjana61@gmail.com" : "staff@sewaam.com"}
                                    autoComplete="email"
                                    required
                                />
                            </div>

                            <p style={{ fontSize: "12px", color: "#64748b", margin: "2px 0 0" }}>
                                We will send a secure 6-digit login OTP code to your registered email.
                            </p>

                            <button
                                type="submit"
                                className="login-submit-btn"
                                disabled={loading}
                            >
                                {loading ? "Sending OTP Code…" : "Send Login OTP Code →"}
                            </button>
                        </form>
                    ) : (
                        <form onSubmit={handleVerifyOtp} className="login-form" noValidate>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#f8fafc", border: "1px solid #e2e8f0", padding: "8px 12px", borderRadius: "8px" }}>
                                <span style={{ fontSize: "12.5px", color: "#475569" }}>
                                    Code sent to <strong>{email}</strong>
                                </span>
                                <button
                                    type="button"
                                    onClick={() => { setStep("input"); setOtp(""); setError(null); }}
                                    style={{ background: "none", border: "none", color: "#15803d", fontSize: "12px", fontWeight: "700", cursor: "pointer", textDecoration: "underline" }}
                                >
                                    Change
                                </button>
                            </div>

                            <div className="form-group-item">
                                <label className="field-label">Enter 6-Digit OTP Code</label>
                                <OtpInput value={otp} onChange={setOtp} />
                            </div>

                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "12.5px" }}>
                                <span style={{ color: "#64748b" }}>Didn&apos;t receive OTP?</span>
                                {resendTimer > 0 ? (
                                    <span style={{ color: "#94a3b8" }}>Resend in {resendTimer}s</span>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={handleSendOtp}
                                        style={{ background: "none", border: "none", color: "#15803d", fontSize: "12.5px", fontWeight: "700", cursor: "pointer" }}
                                        disabled={loading}
                                    >
                                        Resend OTP
                                    </button>
                                )}
                            </div>

                            <button
                                type="submit"
                                className="login-submit-btn"
                                disabled={loading || otp.length < 6}
                            >
                                {loading ? "Verifying OTP…" : "Verify OTP & Sign In →"}
                            </button>
                        </form>
                    )
                ) : (
                    /* ── FLOW 2: PASSWORD LOGIN ── */
                    <form onSubmit={handlePasswordSubmit} className="login-form" noValidate>
                        <div className="form-group-item">
                            <label className="field-label" htmlFor="email">
                                {roleMode === "super_admin" ? "Super Admin Email" : "Staff Email Address"}
                            </label>
                            <input
                                id="email"
                                type="email"
                                className="login-input"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder={roleMode === "super_admin" ? "admin@sewaam.com" : "staff@sewaam.com"}
                                autoComplete="email"
                                required
                            />
                        </div>

                        <div className="form-group-item">
                            <label className="field-label" htmlFor="password">
                                {roleMode === "super_admin" ? "Super Admin Password" : "Staff Password"}
                            </label>
                            <div className="login-pass-wrap">
                                <input
                                    id="password"
                                    type={showPass ? "text" : "password"}
                                    className="login-input"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    autoComplete="current-password"
                                    required
                                />
                                <button
                                    type="button"
                                    className="login-pass-toggle"
                                    onClick={() => setShowPass(!showPass)}
                                    aria-label={showPass ? "Hide password" : "Show password"}
                                >
                                    {showPass ? (
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                                            <line x1="1" y1="1" x2="23" y2="23" />
                                        </svg>
                                    ) : (
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                            <circle cx="12" cy="12" r="3" />
                                        </svg>
                                    )}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="login-submit-btn"
                            disabled={loading}
                        >
                            {loading ? "Signing In…" : "Sign In with Password →"}
                        </button>
                    </form>
                )}

                {/* Method switcher */}
                <div style={{ textAlign: "center", marginTop: "18px", paddingTop: "14px", borderTop: "1px solid #f1f5f9" }}>
                    {authMethod === "otp" ? (
                        <button
                            type="button"
                            onClick={() => { setAuthMethod("password"); setError(null); setInfoMsg(null); }}
                            style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "none", border: "none", color: "#64748b", fontSize: "12.5px", fontWeight: "600", cursor: "pointer" }}
                        >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <circle cx="7.5" cy="15.5" r="5.5" />
                                <path d="m21 2-9.6 9.6" />
                                <path d="m15.5 7.5 3 3L22 7l-3-3" />
                            </svg>
                            <span>Or sign in with password</span>
                        </button>
                    ) : (
                        <button
                            type="button"
                            onClick={() => { setAuthMethod("otp"); setStep("input"); setError(null); setInfoMsg(null); }}
                            style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "none", border: "none", color: "#15803d", fontSize: "12.5px", fontWeight: "700", cursor: "pointer" }}
                        >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <rect x="2" y="4" width="20" height="16" rx="2" />
                                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                            </svg>
                            <span>Or sign in with Email OTP code</span>
                        </button>
                    )}
                </div>

                <Link to="/" className="back-website-link">
                    ← Back to Sewaam Foundation
                </Link>

            </div>
        </div>
    );
}
