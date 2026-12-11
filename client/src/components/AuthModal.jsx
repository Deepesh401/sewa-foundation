import { useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext";
import OtpInput from "./OtpInput";

import {
    Box,
    Button,
    Divider,
    Group,
    Modal,
    PasswordInput,
    Stack,
    Tabs,
    Text,
    TextInput,
    Anchor,
    Alert,
} from "@mantine/core";
import {
    IconKey,
    IconMail,
    IconAlertCircle,
    IconArrowRight,
} from "@tabler/icons-react";

export default function AuthModal({ onClose }) {
    const [mode, setMode]               = useState("login"); // "login" | "signup"
    const [authMethod, setAuthMethod]   = useState("otp");   // "otp" | "password"
    const [step, setStep]               = useState("input"); // "input" | "otp"
    const [name, setName]               = useState("");
    const [email, setEmail]             = useState("");
    const [otp, setOtp]                 = useState("");
    const [password, setPassword]       = useState("");
    const [error, setError]             = useState("");
    const [loading, setLoading]         = useState(false);
    const [resendTimer, setResendTimer] = useState(0);

    const { login, register, sendOtp, verifyOtp } = useAuth();
    const emailRef = useRef(null);

    // Auto-focus email field on tab/step change
    useEffect(() => {
        const t = setTimeout(() => emailRef.current?.focus(), 80);
        return () => clearTimeout(t);
    }, [mode, step, authMethod]);

    // Resend countdown
    useEffect(() => {
        if (resendTimer > 0) {
            const t = setTimeout(() => setResendTimer((n) => n - 1), 1000);
            return () => clearTimeout(t);
        }
    }, [resendTimer]);

    const switchMode = (newMode) => {
        setMode(newMode);
        setStep("input");
        setOtp("");
        setError("");
    };

    // ── Send OTP ──────────────────────────────────────────────────────
    const handleSendOtp = async (e) => {
        if (e) e.preventDefault();
        setError("");
        if (mode === "signup" && !name.trim()) return setError("Please enter your full name.");
        if (!email.trim()) return setError("Please enter your email address.");

        setLoading(true);
        try {
            await sendOtp(email.trim(), mode);
            setStep("otp");
            setResendTimer(60);
        } catch (err) {
            const msg = err.message || "";
            if (msg.toLowerCase().includes("sign up") || msg.toLowerCase().includes("no account")) {
                setError("No account found with this email. Switching to Sign Up…");
                setTimeout(() => { switchMode("signup"); }, 2500);
            } else {
                setError(msg || "Failed to send verification code. Please try again.");
            }
        } finally {
            setLoading(false);
        }
    };

    // ── Verify OTP ────────────────────────────────────────────────────
    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        setError("");
        if (!otp.trim() || otp.trim().length < 6)
            return setError("Please enter the complete 6-digit verification code.");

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

    // ── Password login / signup ───────────────────────────────────────
    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            if (mode === "login") await login(email, password);
            else await register(name, email, password);
            onClose();
        } catch (err) {
            setError(err.message || "Authentication failed. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            opened
            onClose={onClose}
            radius="xl"
            padding="xl"
            size={420}
            centered
            withCloseButton
            closeButtonProps={{ "aria-label": "Close login modal" }}
            styles={{
                header: { paddingBottom: 0 },
                body: { paddingTop: 8 },
            }}
            title={
                <img
                    src="/images/sewaam_foundation_logo_dark_text_transparent.png"
                    alt="Sewaam Foundation"
                    style={{ height: 44, display: "block" }}
                    onError={(e) => {
                        e.target.style.display = "none";
                    }}
                />
            }
        >
            {/* ── Login / Sign Up tabs ── */}
            <Tabs
                value={mode}
                onChange={switchMode}
                variant="pills"
                radius="xl"
                mb="md"
            >
                <Tabs.List grow style={{ background: "#f1f5f9", borderRadius: 999, padding: 4 }}>
                    <Tabs.Tab
                        value="login"
                        fw={700}
                        style={mode === "login" ? { background: "#fff", color: "#16a34a" } : { color: "#64748b" }}
                    >
                        Login
                    </Tabs.Tab>
                    <Tabs.Tab
                        value="signup"
                        fw={700}
                        style={mode === "signup" ? { background: "#fff", color: "#16a34a" } : { color: "#64748b" }}
                    >
                        Sign Up
                    </Tabs.Tab>
                </Tabs.List>
            </Tabs>

            {/* ── Error alert ── */}
            {error && (
                <Alert
                    color="red"
                    radius="lg"
                    mb="md"
                    icon={<IconAlertCircle size={16} />}
                    p="sm"
                    styles={{ message: { fontSize: 13 } }}
                >
                    {error}
                    {error.includes("Sign Up") && (
                        <Anchor
                            component="button"
                            size="sm"
                            fw={700}
                            c="green"
                            display="block"
                            mt={4}
                            onClick={() => { switchMode("signup"); }}
                        >
                            → Click here to Sign Up
                        </Anchor>
                    )}
                </Alert>
            )}

            {/* ════════════════════════════════════════
                FLOW 1 — OTP (default)
                ════════════════════════════════════════ */}
            {authMethod === "otp" && step === "input" && (
                <Box component="form" onSubmit={handleSendOtp}>
                    <Stack gap="sm">
                        {mode === "signup" && (
                            <TextInput
                                label="Full Name"
                                placeholder="Your full name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                radius="md"
                                required
                            />
                        )}

                        <TextInput
                            ref={emailRef}
                            label="Email Address"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            type="email"
                            autoComplete="email"
                            radius="md"
                            required
                            styles={{
                                input: {
                                    borderColor: "#16a34a",
                                    "&:focus": { borderColor: "#16a34a" },
                                },
                            }}
                        />

                        <Text size="xs" c="dimmed">
                            We will send a secure 6-digit login code to your email.
                        </Text>

                        <Button
                            type="submit"
                            fullWidth
                            radius="xl"
                            size="md"
                            color="forest"
                            fw={700}
                            loading={loading}
                            rightSection={!loading && <IconArrowRight size={16} />}
                        >
                            Send Verification Code
                        </Button>
                    </Stack>
                </Box>
            )}

            {authMethod === "otp" && step === "otp" && (
                <Box component="form" onSubmit={handleVerifyOtp}>
                    <Stack gap="sm">
                        {/* Email row */}
                        <Group
                            justify="space-between"
                            align="center"
                            px="sm"
                            py={8}
                            style={{ background: "#f8fafc", borderRadius: 10, border: "1px solid #e2e8f0" }}
                        >
                            <Text size="xs" c="dimmed">
                                Code sent to <strong>{email}</strong>
                            </Text>
                            <Anchor
                                component="button"
                                type="button"
                                size="xs"
                                fw={700}
                                c="green"
                                onClick={() => { setStep("input"); setOtp(""); setError(""); }}
                            >
                                Change
                            </Anchor>
                        </Group>

                        <Box>
                            <Text size="sm" fw={500} mb={8}>
                                Enter 6-Digit Code
                            </Text>
                            <OtpInput value={otp} onChange={setOtp} />
                        </Box>

                        <Group justify="space-between" align="center">
                            <Text size="xs" c="dimmed">Didn&apos;t receive code?</Text>
                            {resendTimer > 0 ? (
                                <Text size="xs" c="dimmed">Resend in {resendTimer}s</Text>
                            ) : (
                                <Anchor
                                    component="button"
                                    type="button"
                                    size="xs"
                                    fw={700}
                                    c="green"
                                    onClick={handleSendOtp}
                                    disabled={loading}
                                >
                                    Resend Code
                                </Anchor>
                            )}
                        </Group>

                        <Button
                            type="submit"
                            fullWidth
                            radius="xl"
                            size="md"
                            color="forest"
                            fw={700}
                            loading={loading}
                            disabled={otp.length < 6}
                            rightSection={!loading && <IconArrowRight size={16} />}
                        >
                            Verify &amp; Sign In
                        </Button>
                    </Stack>
                </Box>
            )}

            {/* ════════════════════════════════════════
                FLOW 2 — Password
                ════════════════════════════════════════ */}
            {authMethod === "password" && (
                <Box component="form" onSubmit={handlePasswordSubmit}>
                    <Stack gap="sm">
                        {mode === "signup" && (
                            <TextInput
                                label="Full Name"
                                placeholder="Your full name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                radius="md"
                                required
                            />
                        )}

                        <TextInput
                            ref={emailRef}
                            label="Email Address"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            type="email"
                            autoComplete="email"
                            radius="md"
                            required
                        />

                        <PasswordInput
                            label="Password"
                            placeholder={mode === "signup" ? "Min. 6 characters" : "Your password"}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            radius="md"
                            required
                        />

                        <Button
                            type="submit"
                            fullWidth
                            radius="xl"
                            size="md"
                            color="forest"
                            fw={700}
                            loading={loading}
                            rightSection={!loading && <IconArrowRight size={16} />}
                        >
                            {mode === "login" ? "Login" : "Create Account"}
                        </Button>
                    </Stack>
                </Box>
            )}

            {/* ── Method switcher ── */}
            <Divider my="md" />

            <Group justify="center">
                {authMethod === "otp" ? (
                    <Anchor
                        component="button"
                        type="button"
                        size="sm"
                        c="dimmed"
                        fw={500}
                        onClick={() => { setAuthMethod("password"); setError(""); }}
                        style={{ display: "flex", alignItems: "center", gap: 6 }}
                    >
                        <IconKey size={14} />
                        Or sign in with password
                    </Anchor>
                ) : (
                    <Anchor
                        component="button"
                        type="button"
                        size="sm"
                        c="green"
                        fw={700}
                        onClick={() => { setAuthMethod("otp"); setStep("input"); setError(""); }}
                        style={{ display: "flex", alignItems: "center", gap: 6 }}
                    >
                        <IconMail size={14} />
                        Or sign in with Email OTP code
                    </Anchor>
                )}
            </Group>

            {/* ── Mode switcher ── */}
            <Text ta="center" size="sm" mt="md" c="dimmed">
                {mode === "login" ? "Don't have an account? " : "Already have an account? "}
                <Anchor
                    component="button"
                    type="button"
                    fw={800}
                    c="green"
                    onClick={() => switchMode(mode === "login" ? "signup" : "login")}
                >
                    {mode === "login" ? "Sign Up" : "Login"}
                </Anchor>
            </Text>
        </Modal>
    );
}
