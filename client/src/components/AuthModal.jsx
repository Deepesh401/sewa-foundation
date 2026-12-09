import { useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext";
import OtpInput from "./OtpInput";
import "./AuthModal.css";

export default function AuthModal({ onClose }) {
    const [mode, setMode]             = useState("login"); // "login" | "signup"
    const [authMethod, setAuthMethod] = useState("otp");   // "otp" | "password"
    const [step, setStep]             = useState("input"); // "input" | "otp"
    const [name, setName]             = useState("");
    const [email, setEmail]           = useState("");
    const [otp, setOtp]               = useState("");
    const [password, setPassword]     = useState("");
    const [error, setError]           = useState("");
    const [loading, setLoading]       = useState(false);
    const [resendTimer, setResendTimer] = useState(0);

    const { login, register, sendOtp, verifyOtp } = useAuth();
    const inputRef = useRef(null);

    useEffect(() => {
        inputRef.current?.focus();
    }, [mode, step, authMethod]);

    // Resend countdown timer
    useEffect(() => {
        if (resendTimer > 0) {
            const timer = setTimeout(() => setResendTimer((t) => t - 1), 1000);
            return () => clearTimeout(timer);
        }
    }, [resendTimer]);

    // Close on Escape
    useEffect(() => {
        const fn = (e) => { if (e.key === "Escape") onClose(); };
        window.addEventListener("keydown", fn);
        return () => window.removeEventListener("keydown", fn);
    }, [onClose]);

    // Send OTP
    const handleSendOtp = async (e) => {
        if (e) e.preventDefault();
        setError("");

        if (mode === "signup" && !name.trim()) {
            return setError("Please enter your full name.");
        }
        if (!email.trim()) {
            return setError("Please enter your email address.");
        }

        setLoading(true);
        try {
            await sendOtp(email.trim(), mode);
            setStep("otp");
            setResendTimer(60);
        } catch (err) {
            const msg = err.message || "";
            if (msg.toLowerCase().includes("sign up") || msg.toLowerCase().includes("no account")) {
                setError("No account found with this email. Please Sign Up first.");
                // Auto-switch to signup tab after a short delay
                setTimeout(() => {
                    setMode("signup");
                    setStep("input");
                    setError("");
                }, 2500);
            } else {
                setError(msg || "Failed to send verification code. Please try again.");
            }
        } finally {
            setLoading(false);
        }
    };

    // Verify OTP
    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        setError("");

        if (!otp.trim() || otp.trim().length < 6) {
            return setError("Please enter the complete 6-digit verification code.");
        }

        setLoading(true);
        try {
            await verifyOtp(email.trim(), otp.trim(), name.trim(), mode);
            onClose();
        } catch (err) {
            setError(err.message || "Invalid or expired code. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    // Password login/signup
    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            if (mode === "login") {
                await login(email, password);
            } else {
                await register(name, email, password);
            }
            onClose();
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-modal-backdrop" onMouseDown={onClose}>
            <div className="auth-modal-box" onMouseDown={(e) => e.stopPropagation()}>

                {/* Close */}
                <button className="auth-modal-close" onClick={onClose} aria-label="Close">✕</button>

                {/* Logo */}
                <div className="auth-modal-logo">
                    <img src="/images/sewaam_foundation_logo_dark_text_transparent.png" alt="Sewaam" style={{ height: 40 }} />
                </div>

                {/* Tabs: Login / Sign Up */}
                <div className="auth-modal-tabs">
                    <button
                        type="button"
                        className={`auth-tab${mode === "login" ? " active" : ""}`}
                        onClick={() => { setMode("login"); setStep("input"); setOtp(""); setError(""); }}
                    >
                        Login
                    </button>
                    <button
                        type="button"
                        className={`auth-tab${mode === "signup" ? " active" : ""}`}
                        onClick={() => { setMode("signup"); setStep("input"); setOtp(""); setError(""); }}
                    >
                        Sign Up
                    </button>
                </div>

                {error && (
                    <div className="auth-error">
                        {error}
                        {error.includes("Sign Up") && (
                            <span
                                style={{ display: "block", marginTop: 6, fontWeight: 700, cursor: "pointer", color: "#15803d" }}
                                onClick={() => { setMode("signup"); setStep("input"); setError(""); }}
                            >
                                → Click here to Sign Up
                            </span>
                        )}
                    </div>
                )}

                {/* ── FLOW 1: EMAIL OTP AUTHENTICATION (DEFAULT) ── */}
                {authMethod === "otp" ? (
                    step === "input" ? (
                        <form onSubmit={handleSendOtp} className="auth-modal-form">
                            {mode === "signup" && (
                                <div className="auth-field">
                                    <label>Full Name</label>
                                    <input
                                        type="text"
                                        placeholder="Your full name"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        required
                                    />
                                </div>
                            )}

                            <div className="auth-field">
                                <label>Email Address</label>
                                <input
                                    ref={inputRef}
                                    type="email"
                                    placeholder="you@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    autoComplete="email"
                                    required
                                />
                            </div>

                            <p style={{ fontSize: "12px", color: "#64748b", margin: "2px 0 0" }}>
                                We will send a secure 6-digit login code to your email.
                            </p>

                            <button type="submit" className="auth-submit-btn" disabled={loading}>
                                {loading ? "Sending Code…" : "Send Verification Code →"}
                            </button>
                        </form>
                    ) : (
                        <form onSubmit={handleVerifyOtp} className="auth-modal-form">
                            <div className="auth-otp-header">
                                <span style={{ fontSize: "12.5px", color: "#475569" }}>
                                    Code sent to <strong>{email}</strong>
                                </span>
                                <button
                                    type="button"
                                    className="auth-change-email-btn"
                                    onClick={() => { setStep("input"); setOtp(""); setError(""); }}
                                >
                                    Change
                                </button>
                            </div>

                            <div className="auth-field">
                                <label>Enter 6-Digit Code</label>
                                <OtpInput value={otp} onChange={setOtp} />
                            </div>

                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "12.5px" }}>
                                <span style={{ color: "#64748b" }}>Didn&apos;t receive code?</span>
                                {resendTimer > 0 ? (
                                    <span style={{ color: "#94a3b8" }}>Resend in {resendTimer}s</span>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={handleSendOtp}
                                        className="auth-resend-btn"
                                        disabled={loading}
                                    >
                                        Resend Code
                                    </button>
                                )}
                            </div>

                            <button type="submit" className="auth-submit-btn" disabled={loading || otp.length < 6}>
                                {loading ? "Verifying…" : "Verify & Sign In →"}
                            </button>
                        </form>
                    )
                ) : (
                    /* ── FLOW 2: PASSWORD AUTHENTICATION ── */
                    <form onSubmit={handlePasswordSubmit} className="auth-modal-form">
                        {mode === "signup" && (
                            <div className="auth-field">
                                <label>Full Name</label>
                                <input
                                    type="text"
                                    placeholder="Your full name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required
                                />
                            </div>
                        )}

                        <div className="auth-field">
                            <label>Email Address</label>
                            <input
                                ref={inputRef}
                                type="email"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                autoComplete="email"
                                required
                            />
                        </div>

                        <div className="auth-field">
                            <label>Password</label>
                            <input
                                type="password"
                                placeholder={mode === "signup" ? "Min. 6 characters" : "Your password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>

                        <button type="submit" className="auth-submit-btn" disabled={loading}>
                            {loading ? "Please wait…" : mode === "login" ? "Login →" : "Create Account →"}
                        </button>
                    </form>
                )}

                {/* Method switcher */}
                <div style={{ textAlign: "center", marginTop: "16px", paddingTop: "12px", borderTop: "1px solid #f1f5f9" }}>
                    {authMethod === "otp" ? (
                        <button
                            type="button"
                            className="auth-method-toggle"
                            onClick={() => { setAuthMethod("password"); setError(""); }}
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
                            className="auth-method-toggle"
                            onClick={() => { setAuthMethod("otp"); setStep("input"); setError(""); }}
                        >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <rect x="2" y="4" width="20" height="16" rx="2" />
                                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                            </svg>
                            <span>Or sign in with Email OTP code</span>
                        </button>
                    )}
                </div>

                {/* Mode switcher: Login vs Signup */}
                <p className="auth-switch-text">
                    {mode === "login" ? "Don't have an account? " : "Already have an account? "}
                    <button
                        type="button"
                        className="auth-switch-btn"
                        onClick={() => {
                            setMode(mode === "login" ? "signup" : "login");
                            setStep("input");
                            setError("");
                        }}
                    >
                        {mode === "login" ? "Sign Up" : "Login"}
                    </button>
                </p>

            </div>
        </div>
    );
}
