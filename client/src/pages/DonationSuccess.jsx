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
import {
    Box, Button, Center, Container, Divider, Group, Modal,
    Paper, Rating, SimpleGrid, Stack, Text, Textarea, TextInput,
    ThemeIcon, Title, Badge,
} from "@mantine/core";
import {
    IconCheck, IconStar, IconArrowRight, IconReceipt, IconHome,
} from "@tabler/icons-react";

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

        // Don't auto-open review modal — user clicks "Write Review" button to open it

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
        <Box bg="#f7fdf9" mih="100vh" py={{ base: 32, sm: 56 }} px={{ base: 16, sm: 24 }}>
            <Container size={560} p={0}>

                {/* ── Thank You Card ── */}
                <Paper radius="xl" withBorder shadow="md" overflow="hidden">
                    {/* Top accent bar */}
                    <Box style={{ height: 5, background: "linear-gradient(90deg, #6abf30, #3da96a)" }} />

                    <Stack align="center" gap={0} p={{ base: "lg", sm: "xl" }}>
                        {/* Check circle */}
                        <ThemeIcon size={72} radius="xl" color="forest" variant="filled" mb={16}>
                            <IconCheck size={36} />
                        </ThemeIcon>

                        <Badge color="forest" variant="light" radius="xl" size="md" mb={12} fw={700} tt="uppercase" lts={1}>
                            Donation Confirmed
                        </Badge>

                        <Title order={1} fw={800} ta="center" mb={8} style={{ fontSize: "clamp(22px, 5vw, 32px)" }}>
                            {donation?.name ? `Thank you, ${donation.name}!` : "Thank You!"}
                        </Title>

                        <Text ta="center" size="md" c="dimmed" mb={4}>
                            Your contribution of{" "}
                            <Text component="span" fw={900} c="forest.5" style={{ fontSize: 20 }}>
                                ₹{donation?.amount ? Number(donation.amount).toLocaleString("en-IN") : "—"}
                            </Text>{" "}
                            has been received successfully.
                        </Text>

                        <Text ta="center" size="sm" c="dimmed" mb={24}>
                            {donation?.want80G
                                ? "Your 80G certificate has been sent to your email."
                                : "A confirmation has been sent to your email."}
                        </Text>

                        {/* Summary grid */}
                        {donation && (
                            <Paper radius="lg" withBorder p="md" w="100%" mb={20} style={{ background: "#f8fdf8" }}>
                                <SimpleGrid cols={2} spacing="sm">
                                    {[
                                        { label: "Campaign", val: donation.campaign || "General Donation", mono: false },
                                        { label: "Date", val: donation.date || "—", mono: false },
                                        { label: "Receipt No", val: donation.receiptNo || "—", mono: true },
                                        { label: "Transaction ID", val: donation.transactionId || "—", mono: true },
                                    ].map(({ label, val, mono }) => (
                                        <Box key={label}>
                                            <Text size="xs" fw={700} tt="uppercase" lts={0.8} c="dimmed">{label}</Text>
                                            <Text size="sm" fw={600} style={{ fontFamily: mono ? "monospace" : "inherit", wordBreak: "break-all" }}>
                                                {val}
                                            </Text>
                                        </Box>
                                    ))}
                                </SimpleGrid>
                            </Paper>
                        )}

                        {/* Share Experience row */}
                        <Paper radius="lg" withBorder p="md" w="100%" mb={24}>
                            <Group justify="space-between" align="center" wrap="wrap" gap="sm">
                                <Group gap="sm" align="flex-start">
                                    <ThemeIcon size={38} radius="xl" color="yellow" variant="light">
                                        <IconStar size={18} />
                                    </ThemeIcon>
                                    <Box>
                                        <Text fw={700} size="sm">Share Your Experience</Text>
                                        <Text size="xs" c="dimmed">
                                            {reviewDone ? "Thank you for your feedback!" : "Your words inspire others to support the cause."}
                                        </Text>
                                    </Box>
                                </Group>
                                <Button
                                    variant="outline"
                                    color="forest"
                                    radius="xl"
                                    size="sm"
                                    onClick={() => setShowReviewModal(true)}
                                >
                                    {reviewDone ? "Edit Review" : "Write Review"}
                                </Button>
                            </Group>
                        </Paper>

                        {/* CTA buttons */}
                        <Stack w="100%" gap="sm">
                            <Button
                                component={Link}
                                to="/campaigns"
                                color="forest"
                                radius="xl"
                                size="md"
                                fullWidth
                                fw={700}
                                rightSection={<IconArrowRight size={16} />}
                            >
                                Explore More Campaigns
                            </Button>
                            <Group grow gap="sm">
                                <Button
                                    component={Link}
                                    to="/my-donations"
                                    variant="default"
                                    radius="xl"
                                    leftSection={<IconReceipt size={15} />}
                                >
                                    My Donations
                                </Button>
                                <Button
                                    component={Link}
                                    to="/"
                                    variant="default"
                                    radius="xl"
                                    leftSection={<IconHome size={15} />}
                                >
                                    Back to Home
                                </Button>
                            </Group>
                        </Stack>
                    </Stack>
                </Paper>
            </Container>

            {/* ── Review Modal ── */}
            <Modal
                opened={showReviewModal}
                onClose={() => setShowReviewModal(false)}
                title={
                    <Group gap="sm">
                        <ThemeIcon size={34} radius="xl" color="yellow" variant="light">
                            <IconStar size={16} />
                        </ThemeIcon>
                        <Box>
                            <Text fw={700} size="sm">Share Your Experience</Text>
                            <Text size="xs" c="dimmed">Your feedback inspires more supporters</Text>
                        </Box>
                    </Group>
                }
                radius="xl"
                size="md"
                centered
                overlayProps={{ blur: 3 }}
            >
                {reviewMsg && (
                    <Text size="sm" c={reviewMsg.startsWith("✓") ? "green" : "red"} fw={600} mb="sm">
                        {reviewMsg}
                    </Text>
                )}

                <Box component="form" onSubmit={handleReviewSubmit}>
                    <Stack gap="sm">
                        <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
                            <TextInput
                                label="Your Full Name"
                                placeholder="e.g. Rahul Sharma"
                                required
                                radius="md"
                                value={reviewForm.name}
                                onChange={(e) => setReviewForm({ ...reviewForm, name: e.target.value })}
                            />
                            <TextInput
                                label="City or Tag"
                                placeholder="e.g. Indore • Monthly Donor"
                                radius="md"
                                value={reviewForm.location}
                                onChange={(e) => setReviewForm({ ...reviewForm, location: e.target.value })}
                            />
                        </SimpleGrid>

                        <Box>
                            <Text size="sm" fw={500} mb={6}>Your Rating</Text>
                            <Group align="center" gap="sm">
                                <Rating
                                    value={reviewForm.rating}
                                    onChange={(val) => setReviewForm({ ...reviewForm, rating: val })}
                                    size="lg"
                                    color="yellow"
                                />
                                <Badge color="yellow" variant="light" radius="xl">{reviewForm.rating} / 5</Badge>
                            </Group>
                        </Box>

                        <Textarea
                            label="Your Experience"
                            placeholder="How was your donation experience? What causes matter most to you?"
                            required
                            rows={4}
                            radius="md"
                            value={reviewForm.comment}
                            onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                        />

                        <Group justify="flex-end" gap="sm" mt={4}>
                            <Button variant="default" radius="xl" onClick={() => setShowReviewModal(false)}>
                                Maybe Later
                            </Button>
                            <Button
                                type="submit"
                                color="forest"
                                radius="xl"
                                loading={reviewSubmitting}
                                rightSection={!reviewSubmitting && <IconArrowRight size={15} />}
                            >
                                Publish Review
                            </Button>
                        </Group>
                    </Stack>
                </Box>
            </Modal>
        </Box>
    );
}
