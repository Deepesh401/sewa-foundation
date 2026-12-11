import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getLocalDonations } from "../services/api";
import { Receipt80G } from "./DonationSuccess";

import {
    Avatar, Badge, Box, Button, Center, Code, Container,
    Divider, Group, Loader, Paper, PasswordInput, SimpleGrid,
    Stack, Table, Text, TextInput, ThemeIcon, Title, Tooltip,
    Pagination, ScrollArea, Tabs,
} from "@mantine/core";
import {
    IconHeart, IconActivity, IconFileText, IconCalendar,
    IconSettings, IconWorld, IconLogout, IconSearch,
    IconDownload, IconArrowRight, IconUser,
} from "@tabler/icons-react";

const PAGE_SIZE = 8;

/* ── Stat Card ── */
function KpiCard({ icon, label, value, meta, color }) {
    return (
        <Paper radius="lg" p={{ base: "sm", sm: "lg" }} withBorder>
            <Stack gap={4} align="flex-start">
                <ThemeIcon variant="light" color={color} size={{ base: 36, sm: 44 }} radius="xl">
                    {icon}
                </ThemeIcon>
                <Text size="xs" c="dimmed" fw={500} tt="uppercase" lts={0.5} lineClamp={1}>{label}</Text>
                <Text size={{ base: "md", sm: "xl" }} fw={800} lh={1.2}>{value}</Text>
                {meta && <Text size="xs" c="dimmed">{meta}</Text>}
            </Stack>
        </Paper>
    );
}

export default function MyDonations() {
    const { user, logout, getMyDonations, updateProfile, updatePassword, loading: authLoading } = useAuth();
    const [donations, setDonations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedReceipt, setSelectedReceipt] = useState(null);
    const [activeTab, setActiveTab] = useState("donations");
    const [searchQuery, setSearchQuery] = useState("");
    const [filter80G, setFilter80G] = useState("all");
    const [page, setPage] = useState(1);
    const navigate = useNavigate();

    const [profileName, setProfileName] = useState("");
    const [profilePhone, setProfilePhone] = useState("");
    const [profLoading, setProfLoading] = useState(false);
    const [profMsg, setProfMsg] = useState({ type: "", text: "" });
    const [currentPass, setCurrentPass] = useState("");
    const [newPass, setNewPass] = useState("");
    const [confirmPass, setConfirmPass] = useState("");
    const [passLoading, setPassLoading] = useState(false);
    const [passMsg, setPassMsg] = useState({ type: "", text: "" });

    useEffect(() => {
        if (user?.name) setProfileName(user.name);
        if (user?.phone) setProfilePhone(user.phone);
    }, [user]);

    const loadDonations = async () => {
        setLoading(true);
        const local = getLocalDonations(user?.email);
        try {
            const apiDonations = await getMyDonations();
            if (Array.isArray(apiDonations) && apiDonations.length > 0) {
                const merged = [...apiDonations];
                for (const loc of local) {
                    const match = merged.some((a) =>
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
        } catch (_) {}
        setDonations(local);
        setLoading(false);
    };

    useEffect(() => {
        if (!authLoading && !user) { navigate("/"); return; }
        if (user) loadDonations();
    }, [user, authLoading]);

    useEffect(() => {
        if (!selectedReceipt) return;
        const onKey = (e) => { if (e.key === "Escape") setSelectedReceipt(null); };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [selectedReceipt]);

    const formatDateTime = (rawDate) => {
        if (!rawDate) return { dateStr: "Recent", timeStr: "" };
        const d = new Date(rawDate);
        if (isNaN(d.getTime())) return { dateStr: String(rawDate), timeStr: "" };
        const dateStr = d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
        const timeStr = d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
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
        win.document.write(`<!DOCTYPE html><html><head><meta charset="UTF-8"/><title>80G Receipt</title><style>*{box-sizing:border-box;margin:0;padding:0;}body{background:#fff;font-family:Arial,sans-serif;display:flex;justify-content:center;padding:20px;}@page{size:A4;margin:10mm;}@media print{body{padding:0;-webkit-print-color-adjust:exact;print-color-adjust:exact;}#receipt-80g{width:100%!important;border:14px solid #86b834!important;box-shadow:none!important;}}</style></head><body>${printContent.outerHTML}</body></html>`);
        win.document.close();
        win.focus();
        setTimeout(() => { win.print(); }, 500);
    };

    const handleProfileSubmit = async (e) => {
        e.preventDefault();
        setProfMsg({ type: "", text: "" });
        if (!profileName.trim()) { setProfMsg({ type: "error", text: "Name cannot be empty." }); return; }
        setProfLoading(true);
        try {
            await updateProfile(profileName.trim(), profilePhone.trim());
            setProfMsg({ type: "success", text: "Profile updated successfully!" });
        } catch (err) {
            setProfMsg({ type: "error", text: err.message || "Failed to update profile." });
        } finally { setProfLoading(false); }
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        setPassMsg({ type: "", text: "" });
        if (!currentPass) { setPassMsg({ type: "error", text: "Enter your current password." }); return; }
        if (newPass.length < 6) { setPassMsg({ type: "error", text: "Min 6 characters." }); return; }
        if (newPass !== confirmPass) { setPassMsg({ type: "error", text: "Passwords do not match." }); return; }
        setPassLoading(true);
        try {
            await updatePassword(currentPass, newPass);
            setPassMsg({ type: "success", text: "Password changed!" });
            setCurrentPass(""); setNewPass(""); setConfirmPass("");
        } catch (err) {
            setPassMsg({ type: "error", text: err.message || "Failed." });
        } finally { setPassLoading(false); }
    };

    if (authLoading || loading) {
        return (
            <Center mih="70vh">
                <Stack align="center" gap="sm">
                    <Loader color="forest" size="lg" />
                    <Text c="dimmed" size="sm">Loading your donor portal…</Text>
                </Stack>
            </Center>
        );
    }

    const userInitial = (user?.name || "S").trim().charAt(0).toUpperCase();

    /* ── Donations content (shared between sidebar layout & mobile tabs) ── */
    const DonationsContent = (
        <>
            <Group justify="space-between" align="flex-start" mb={16} wrap="wrap" gap="sm">
                <Box>
                    <Title order={3} fw={700}>My Giving History</Title>
                    <Text size="xs" c="dimmed">
                        Showing {filteredDonations.length} of {donations.length} record{donations.length === 1 ? "" : "s"}
                    </Text>
                </Box>
                {donations.length > 0 && (
                    <Group gap="sm" wrap="wrap">
                        <TextInput
                            placeholder="Search campaign or ID…"
                            leftSection={<IconSearch size={14} />}
                            size="sm"
                            radius="xl"
                            value={searchQuery}
                            onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
                            style={{ width: "100%", maxWidth: 240 }}
                        />
                        <Button.Group>
                            <Button size="sm" radius="xl" variant={filter80G === "all" ? "filled" : "default"} color="forest"
                                onClick={() => { setFilter80G("all"); setPage(1); }}>All</Button>
                            <Button size="sm" radius="xl" variant={filter80G === "80g" ? "filled" : "default"} color="forest"
                                onClick={() => { setFilter80G("80g"); setPage(1); }}>80G Only</Button>
                        </Button.Group>
                    </Group>
                )}
            </Group>

            {filteredDonations.length === 0 ? (
                <Center py={60}>
                    <Stack align="center" gap="sm">
                        <ThemeIcon size={64} radius="xl" color="forest" variant="light"><IconHeart size={32} /></ThemeIcon>
                        <Title order={4} ta="center">
                            {donations.length === 0 ? "No donations yet" : "No matching donations"}
                        </Title>
                        <Text c="dimmed" size="sm" ta="center" maw={280}>
                            {donations.length === 0
                                ? "Start your giving journey today."
                                : "Clear your search or filter."}
                        </Text>
                        {donations.length === 0 && (
                            <Button component={Link} to="/campaigns" color="forest" radius="xl" rightSection={<IconArrowRight size={15} />}>
                                Explore Campaigns
                            </Button>
                        )}
                    </Stack>
                </Center>
            ) : (
                <>
                    <ScrollArea>
                        <Table striped highlightOnHover verticalSpacing="sm" horizontalSpacing="sm" style={{ fontSize: 13, minWidth: 500 }}>
                            <Table.Thead>
                                <Table.Tr>
                                    <Table.Th>Date</Table.Th>
                                    <Table.Th>Campaign</Table.Th>
                                    <Table.Th visibleFrom="sm">Transaction ID</Table.Th>
                                    <Table.Th>Amount</Table.Th>
                                    <Table.Th style={{ textAlign: "right" }}>Receipt</Table.Th>
                                </Table.Tr>
                            </Table.Thead>
                            <Table.Tbody>
                                {pagedDonations.map((d, index) => {
                                    const campTitle = typeof d.campaign === "string" ? d.campaign : (d.campaign?.title || "General Donation");
                                    const { dateStr, timeStr } = formatDateTime(d.createdAt || d.date);
                                    const trxId = d.transactionId || d.paymentId || (d._id ? `Pay_${String(d._id).slice(-14)}` : "Direct");
                                    return (
                                        <Table.Tr key={d._id || d.receiptNo || d.transactionId || index}>
                                            <Table.Td>
                                                <Text fw={600} size="sm">{dateStr}</Text>
                                                {timeStr && <Text size="xs" c="dimmed">{timeStr}</Text>}
                                            </Table.Td>
                                            <Table.Td>
                                                <Text fw={500} size="sm" lineClamp={2}>{campTitle}</Text>
                                                {(d.panNumber || d.want80G) && (
                                                    <Badge color="forest" variant="light" size="xs" radius="sm" mt={3}>80G</Badge>
                                                )}
                                            </Table.Td>
                                            <Table.Td visibleFrom="sm">
                                                <Code style={{ fontSize: 11, color: "#15803d", padding: "3px 8px", borderRadius: 6, border: "1px solid #bbf7d0" }}>
                                                    {trxId}
                                                </Code>
                                            </Table.Td>
                                            <Table.Td>
                                                <Text fw={700} size="sm">₹{Number(d.amount).toLocaleString("en-IN")}</Text>
                                            </Table.Td>
                                            <Table.Td style={{ textAlign: "right" }}>
                                                <Tooltip label="80G PDF" position="left" withArrow>
                                                    <Button size="xs" radius="xl" color="forest" variant="light"
                                                        leftSection={<IconDownload size={12} />}
                                                        onClick={() => openReceiptModal(d)}>
                                                        80G
                                                    </Button>
                                                </Tooltip>
                                            </Table.Td>
                                        </Table.Tr>
                                    );
                                })}
                            </Table.Tbody>
                        </Table>
                    </ScrollArea>
                    {totalPages > 1 && (
                        <Center mt={20}>
                            <Pagination value={currentPage} onChange={setPage} total={totalPages} color="forest" radius="xl" size="sm" />
                        </Center>
                    )}
                </>
            )}
        </>
    );

    const SettingsContent = (
        <Stack gap="xl" maw={520}>
            <Title order={3} fw={700}>Account Settings</Title>
            <Box component="form" onSubmit={handleProfileSubmit}>
                <Title order={5} fw={600} mb={12}>Profile Details</Title>
                <Stack gap="sm">
                    <TextInput label="Full Name" placeholder="Your name" value={profileName}
                        onChange={(e) => setProfileName(e.target.value)} radius="md" />
                    <TextInput label="Phone (optional)" placeholder="10-digit number" value={profilePhone}
                        onChange={(e) => setProfilePhone(e.target.value)} radius="md" />
                    <TextInput label="Email" value={user?.email || ""} disabled radius="md" description="Cannot be changed" />
                    {profMsg.text && (
                        <Text size="sm" c={profMsg.type === "success" ? "green" : "red"} fw={500}>
                            {profMsg.type === "success" ? "✓ " : "✕ "}{profMsg.text}
                        </Text>
                    )}
                    <Button type="submit" color="forest" radius="xl" loading={profLoading} style={{ alignSelf: "flex-start" }}>
                        Save Profile
                    </Button>
                </Stack>
            </Box>
            <Divider />
            <Box component="form" onSubmit={handlePasswordSubmit}>
                <Title order={5} fw={600} mb={12}>Change Password</Title>
                <Stack gap="sm">
                    <PasswordInput label="Current Password" placeholder="••••••••" value={currentPass}
                        onChange={(e) => setCurrentPass(e.target.value)} radius="md" />
                    <PasswordInput label="New Password" placeholder="Min. 6 chars" value={newPass}
                        onChange={(e) => setNewPass(e.target.value)} radius="md" />
                    <PasswordInput label="Confirm New Password" placeholder="••••••••" value={confirmPass}
                        onChange={(e) => setConfirmPass(e.target.value)} radius="md" />
                    {passMsg.text && (
                        <Text size="sm" c={passMsg.type === "success" ? "green" : "red"} fw={500}>
                            {passMsg.type === "success" ? "✓ " : "✕ "}{passMsg.text}
                        </Text>
                    )}
                    <Button type="submit" color="forest" radius="xl" loading={passLoading} style={{ alignSelf: "flex-start" }}>
                        Update Password
                    </Button>
                </Stack>
            </Box>
        </Stack>
    );

    return (
        <Box bg="#f7fdf9" mih="100vh" py={{ base: 20, sm: 40 }} px={{ base: 12, sm: 28 }}>
            <Container size={1200} p={0}>

                {/* ── Header ── */}
                <Group justify="space-between" align="flex-end" mb={20} wrap="wrap" gap="sm">
                    <Box>
                        <Text size="xs" fw={800} tt="uppercase" lts={1.6} c="green.7" mb={6}
                            style={{ background: "#e6f4ee", display: "inline-block", padding: "4px 12px", borderRadius: 999 }}>
                            Donor Portal
                        </Text>
                        <Title order={1} fw={800} lh={1.15} style={{ fontSize: "clamp(22px, 5vw, 36px)" }}>
                            Welcome back,{" "}
                            <Text component="span" c="green.7" inherit>{user?.name || "Supporter"}</Text>
                        </Title>
                        <Text c="dimmed" size="sm" mt={4}>
                            Track contributions, download 80G receipts, manage your profile.
                        </Text>
                    </Box>
                    <Button component={Link} to="/campaigns" color="forest" radius="xl" size="sm"
                        rightSection={<IconArrowRight size={16} />}>
                        Donate to a Cause
                    </Button>
                </Group>

                {/* ── KPI Cards — always 3 columns ── */}
                <SimpleGrid cols={3} spacing={{ base: "xs", sm: "md" }} mb={20}>
                    <KpiCard icon={<IconHeart size={20} />} label="Total Contributed"
                        value={`₹${stats.totalAmount.toLocaleString("en-IN")}`} color="forest" />
                    <KpiCard icon={<IconActivity size={20} />} label="Contributions"
                        value={`${stats.count} Gifts`} color="yellow" />
                    <KpiCard icon={<IconFileText size={20} />} label="80G Receipts"
                        value={`${stats.count80G || stats.count} Ready`} meta={`Last: ${stats.latest}`} color="gray" />
                </SimpleGrid>

                {/* ── DESKTOP: sidebar + main ── */}
                <Group align="flex-start" gap="lg" wrap="nowrap" visibleFrom="sm">
                    {/* Sidebar */}
                    <Paper radius="xl" withBorder p="lg" style={{ width: 220, flexShrink: 0 }}>
                        <Stack align="center" gap={6} mb={20}>
                            <Avatar size={64} radius="xl" color="forest" variant="filled" style={{ fontSize: 26 }}>
                                {userInitial}
                            </Avatar>
                            <Text fw={700} size="md" ta="center">{user?.name || "Donor"}</Text>
                            {user?.email && (
                                <Text size="xs" c="dimmed" ta="center" style={{ wordBreak: "break-all" }}>{user.email}</Text>
                            )}
                            <Badge color="forest" variant="light" radius="xl" size="sm">Verified Supporter</Badge>
                        </Stack>
                        <Divider mb={12} />
                        <Stack gap={4}>
                            {[
                                { icon: <IconCalendar size={18} />, label: "My Donations", tab: "donations" },
                                { icon: <IconSettings size={18} />, label: "Account Settings", tab: "settings" },
                            ].map(({ icon, label, tab }) => (
                                <Button key={tab} variant={activeTab === tab ? "light" : "subtle"} color="forest"
                                    justify="flex-start" leftSection={icon} fw={activeTab === tab ? 700 : 500}
                                    radius="xl" fullWidth onClick={() => setActiveTab(tab)}>
                                    {label}
                                </Button>
                            ))}
                            <Button variant="subtle" color="gray" justify="flex-start" leftSection={<IconWorld size={18} />}
                                component={Link} to="/campaigns" radius="xl" fullWidth fw={500}>
                                Explore Campaigns
                            </Button>
                            <Button variant="subtle" color="red" justify="flex-start" leftSection={<IconLogout size={18} />}
                                radius="xl" fullWidth fw={500} onClick={() => { logout(); navigate("/"); }}>
                                Sign Out
                            </Button>
                        </Stack>
                    </Paper>

                    {/* Main */}
                    <Paper radius="xl" withBorder p="xl" style={{ flex: 1, minWidth: 0 }}>
                        {activeTab === "donations" ? DonationsContent : SettingsContent}
                    </Paper>
                </Group>

                {/* ── MOBILE: Tabs at top ── */}
                <Box hiddenFrom="sm">
                    {/* Mobile user info */}
                    <Paper radius="xl" withBorder p="md" mb={12}>
                        <Group gap={12}>
                            <Avatar size={48} radius="xl" color="forest" variant="filled" style={{ fontSize: 20 }}>
                                {userInitial}
                            </Avatar>
                            <Box style={{ flex: 1, minWidth: 0 }}>
                                <Text fw={700} size="sm">{user?.name || "Donor"}</Text>
                                <Text size="xs" c="dimmed" style={{ wordBreak: "break-all" }}>{user?.email}</Text>
                                <Badge color="forest" variant="light" radius="xl" size="xs" mt={4}>Verified Supporter</Badge>
                            </Box>
                            <Button size="xs" variant="subtle" color="red" onClick={() => { logout(); navigate("/"); }}>
                                Sign Out
                            </Button>
                        </Group>
                    </Paper>

                    {/* Mobile tabs */}
                    <Tabs value={activeTab} onChange={setActiveTab} color="forest" radius="xl" mb={12}>
                        <Tabs.List grow>
                            <Tabs.Tab value="donations" leftSection={<IconCalendar size={14} />} fw={600}>
                                Donations
                            </Tabs.Tab>
                            <Tabs.Tab value="settings" leftSection={<IconSettings size={14} />} fw={600}>
                                Settings
                            </Tabs.Tab>
                            <Tabs.Tab value="explore" leftSection={<IconWorld size={14} />} fw={600}
                                component={Link} to="/campaigns">
                                Explore
                            </Tabs.Tab>
                        </Tabs.List>
                    </Tabs>

                    <Paper radius="xl" withBorder p="md">
                        {activeTab === "donations" ? DonationsContent : SettingsContent}
                    </Paper>
                </Box>

            </Container>

            {/* ── 80G Receipt Modal ── */}
            {selectedReceipt && (
                <Box style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", backdropFilter: "blur(4px)", zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}
                    onClick={(e) => { if (e.target === e.currentTarget) setSelectedReceipt(null); }}>
                    <Paper radius="xl" p={{ base: "md", sm: "xl" }} style={{ maxWidth: 760, width: "100%", maxHeight: "90vh", overflowY: "auto" }}>
                        <Group justify="space-between" mb="md" wrap="wrap" gap="sm">
                            <Title order={4}>80G Tax Exemption Receipt</Title>
                            <Group gap="sm">
                                <Button color="forest" radius="xl" leftSection={<IconDownload size={15} />} onClick={handlePrintModal} size="sm">
                                    Print / Download
                                </Button>
                                <Button variant="default" radius="xl" size="sm" onClick={() => setSelectedReceipt(null)}>Close</Button>
                            </Group>
                        </Group>
                        <div id="receipt-80g">
                            <Receipt80G donation={selectedReceipt} />
                        </div>
                    </Paper>
                </Box>
            )}
        </Box>
    );
}
