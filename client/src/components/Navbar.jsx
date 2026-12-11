import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AuthModal from "./AuthModal";

import {
    ActionIcon,
    Avatar,
    Box,
    Burger,
    Button,
    Divider,
    Drawer,
    Group,
    Menu,
    Paper,
    Stack,
    Text,
    TextInput,
    UnstyledButton,
    Collapse,
} from "@mantine/core";
import {
    IconSearch,
    IconUser,
    IconHeart,
    IconChevronDown,
    IconLayoutDashboard,
    IconReceipt,
    IconLogout,
    IconX,
    IconShieldCheck,
} from "@tabler/icons-react";
import "./Navbar.css";

const NAV_LINKS = [
    { to: "/", label: "Home", end: true },
    { to: "/campaigns", label: "Campaigns" },
    { to: "/monthly-giving", label: "Monthly Giving" },
    { to: "/gallery", label: "Gallery" },
    { to: "/volunteer", label: "Volunteer" },
    { to: "/contact", label: "Contact" },
];

const ABOUT_LINKS = [
    { to: "/about", label: "About Us" },
    { to: "/certifications", label: "Certifications" },
    { to: "/blog", label: "Blog" },
];

export default function Navbar() {
    const [drawerOpen, setDrawerOpen]   = useState(false);
    const [searchOpen, setSearchOpen]   = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [authOpen, setAuthOpen]       = useState(false);
    const [aboutOpen, setAboutOpen]     = useState(false);
    const navigate  = useNavigate();
    const searchRef = useRef(null);
    const { user, logout }  = useAuth();

    useEffect(() => {
        if (searchOpen) setTimeout(() => searchRef.current?.focus(), 80);
    }, [searchOpen]);

    useEffect(() => {
        const fn = (e) => {
            if (e.key === "Escape") { setSearchOpen(false); setDrawerOpen(false); }
        };
        window.addEventListener("keydown", fn);
        return () => window.removeEventListener("keydown", fn);
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/campaigns?search=${encodeURIComponent(searchQuery.trim())}`);
            setSearchOpen(false);
            setSearchQuery("");
            setDrawerOpen(false);
        }
    };

    const isAdmin = [
        import.meta.env.VITE_ADMIN_EMAIL,
        import.meta.env.VITE_ADMIN_EMAIL_2,
    ].filter(Boolean).map((e) => e.toLowerCase()).includes(user?.email?.toLowerCase());

    const closeDrawer = () => setDrawerOpen(false);

    return (
        <>
            <Box
                component="header"
                style={{
                    position: "sticky",
                    top: 0,
                    zIndex: 200,
                    background: "#fff",
                    borderBottom: "1px solid #e8ede4",
                    boxShadow: "0 1px 12px rgba(0,0,0,0.06)",
                }}
            >
                <Box px={{ base: 16, sm: 24, md: 40 }} py={12}>
                    <Group justify="space-between" align="center" wrap="nowrap">

                        {/* ── Logo ── */}
                        <Link to="/" style={{ display: "flex", alignItems: "center", textDecoration: "none", flexShrink: 0 }}>
                            <img
                                src="/images/sewaam_foundation_logo_dark_text_transparent.png"
                                alt="Sewaam Foundation"
                                style={{ height: 42 }}
                                onError={(e) => { e.currentTarget.src = "/images/sewaam-logo.svg"; }}
                            />
                        </Link>

                        {/* ── Desktop nav links ── */}
                        <Group gap={2} visibleFrom="md" style={{
                            background: "#f7faf7",
                            border: "1.5px solid #d4e8d0",
                            borderRadius: 999,
                            padding: "5px 10px",
                        }}>
                            {NAV_LINKS.map(({ to, label, end }) => (
                                <NavLink key={to} to={to} end={end}>
                                    {({ isActive }) => (
                                        <UnstyledButton
                                            px={14}
                                            py={7}
                                            style={{
                                                borderRadius: 999,
                                                fontWeight: isActive ? 700 : 500,
                                                fontSize: 14,
                                                color: isActive ? "#15803d" : "#374151",
                                                background: isActive ? "#fff" : "transparent",
                                                boxShadow: isActive ? "0 1px 6px rgba(0,0,0,0.08)" : "none",
                                                border: isActive ? "1px solid #d4e8d0" : "1px solid transparent",
                                                transition: "all 0.15s",
                                                textDecoration: "none",
                                                display: "block",
                                            }}
                                        >
                                            {label}
                                        </UnstyledButton>
                                    )}
                                </NavLink>
                            ))}

                            {/* About Us dropdown */}
                            <Menu shadow="md" radius="lg" width={180} withinPortal>
                                <Menu.Target>
                                    <UnstyledButton
                                        px={14}
                                        py={7}
                                        style={{
                                            borderRadius: 999,
                                            fontWeight: 500,
                                            fontSize: 14,
                                            color: "#374151",
                                            background: "transparent",
                                            border: "1px solid transparent",
                                            display: "flex",
                                            alignItems: "center",
                                            gap: 4,
                                            cursor: "pointer",
                                        }}
                                    >
                                        About Us <IconChevronDown size={13} />
                                    </UnstyledButton>
                                </Menu.Target>
                                <Menu.Dropdown>
                                    {ABOUT_LINKS.map(({ to, label }) => (
                                        <Menu.Item key={to} component={Link} to={to} fw={500} fz={14}>
                                            {label}
                                        </Menu.Item>
                                    ))}
                                </Menu.Dropdown>
                            </Menu>
                        </Group>

                        {/* ── Right actions ── */}
                        <Group gap={8} wrap="nowrap" align="center">

                            {/* Search */}
                            <ActionIcon
                                variant="subtle"
                                color="gray"
                                size="lg"
                                radius="xl"
                                aria-label="Search"
                                onClick={() => setSearchOpen((o) => !o)}
                            >
                                <IconSearch size={18} />
                            </ActionIcon>

                            {/* User / Avatar */}
                            {user ? (
                                <Menu shadow="lg" radius="lg" width={220} withinPortal position="bottom-end">
                                    <Menu.Target>
                                        <Avatar
                                            color="forest"
                                            radius="xl"
                                            size={36}
                                            style={{ cursor: "pointer", fontWeight: 800 }}
                                        >
                                            {user.name.charAt(0).toUpperCase()}
                                        </Avatar>
                                    </Menu.Target>
                                    <Menu.Dropdown>
                                        <Box px={12} py={8}>
                                            <Text fw={700} size="sm">{user.name}</Text>
                                            <Text size="xs" c="dimmed">{user.email}</Text>
                                        </Box>
                                        <Divider />
                                        {isAdmin && (
                                            <Menu.Item
                                                component={Link}
                                                to="/sewaam-mgmt"
                                                leftSection={<IconShieldCheck size={15} />}
                                                fw={700}
                                                c="forest.6"
                                            >
                                                Admin Panel
                                            </Menu.Item>
                                        )}
                                        <Menu.Item
                                            component={Link}
                                            to="/my-donations"
                                            leftSection={<IconReceipt size={15} />}
                                        >
                                            My Donations
                                        </Menu.Item>
                                        <Divider />
                                        <Menu.Item
                                            leftSection={<IconLogout size={15} />}
                                            color="red"
                                            onClick={() => logout()}
                                        >
                                            Sign Out
                                        </Menu.Item>
                                    </Menu.Dropdown>
                                </Menu>
                            ) : (
                                <ActionIcon
                                    variant="subtle"
                                    color="gray"
                                    size="lg"
                                    radius="xl"
                                    aria-label="Login"
                                    onClick={() => setAuthOpen(true)}
                                >
                                    <IconUser size={18} />
                                </ActionIcon>
                            )}

                            {/* Donate Now */}
                            <Button
                                component={Link}
                                to="/campaigns"
                                radius="xl"
                                size="sm"
                                fw={700}
                                visibleFrom="sm"
                                rightSection={<IconHeart size={14} />}
                                style={{ backgroundColor: "#6abf30", color: "#fff" }}
                            >
                                Donate Now
                            </Button>

                            {/* Hamburger */}
                            <Burger
                                opened={drawerOpen}
                                onClick={() => setDrawerOpen((o) => !o)}
                                size="sm"
                                hiddenFrom="md"
                                aria-label="Toggle menu"
                            />
                        </Group>
                    </Group>

                    {/* ── Search bar ── */}
                    <Collapse in={searchOpen}>
                        <Box component="form" onSubmit={handleSearch} mt={12}>
                            <TextInput
                                ref={searchRef}
                                placeholder="Search campaigns, stories…"
                                leftSection={<IconSearch size={16} />}
                                rightSection={
                                    <ActionIcon variant="subtle" color="gray" onClick={() => setSearchOpen(false)}>
                                        <IconX size={14} />
                                    </ActionIcon>
                                }
                                radius="xl"
                                size="sm"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                style={{ maxWidth: 480 }}
                            />
                        </Box>
                    </Collapse>
                </Box>
            </Box>

            {/* ── Mobile Drawer ── */}
            <Drawer
                opened={drawerOpen}
                onClose={closeDrawer}
                title={
                    <img
                        src="/images/sewaam_foundation_logo_dark_text_transparent.png"
                        alt="Sewaam Foundation"
                        style={{ height: 36 }}
                    />
                }
                position="right"
                size="xs"
                radius="lg"
                overlayProps={{ blur: 3 }}
            >
                <Stack gap={4}>
                    {NAV_LINKS.map(({ to, label, end }) => (
                        <NavLink key={to} to={to} end={end} onClick={closeDrawer}>
                            {({ isActive }) => (
                                <UnstyledButton
                                    w="100%"
                                    px={14}
                                    py={10}
                                    style={{
                                        borderRadius: 10,
                                        fontWeight: isActive ? 700 : 500,
                                        fontSize: 15,
                                        color: isActive ? "#15803d" : "#374151",
                                        background: isActive ? "#e8f5ee" : "transparent",
                                        textDecoration: "none",
                                        display: "block",
                                    }}
                                >
                                    {label}
                                </UnstyledButton>
                            )}
                        </NavLink>
                    ))}

                    {/* About Us collapsible */}
                    <UnstyledButton
                        w="100%"
                        px={14}
                        py={10}
                        style={{
                            borderRadius: 10,
                            fontWeight: 500,
                            fontSize: 15,
                            color: "#374151",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                        }}
                        onClick={() => setAboutOpen((o) => !o)}
                    >
                        About Us
                        <IconChevronDown size={15} style={{ transform: aboutOpen ? "rotate(180deg)" : "none", transition: "transform 0.2s" }} />
                    </UnstyledButton>
                    <Collapse in={aboutOpen}>
                        <Stack gap={2} pl={14}>
                            {ABOUT_LINKS.map(({ to, label }) => (
                                <UnstyledButton
                                    key={to}
                                    component={Link}
                                    to={to}
                                    px={12}
                                    py={8}
                                    onClick={closeDrawer}
                                    style={{ borderRadius: 8, fontSize: 14, color: "#374151", textDecoration: "none", display: "block" }}
                                >
                                    {label}
                                </UnstyledButton>
                            ))}
                        </Stack>
                    </Collapse>

                    <Divider my={8} />

                    {user ? (
                        <>
                            <Group gap={10} px={14} py={8}>
                                <Avatar color="forest" radius="xl" size={38}>{user.name.charAt(0).toUpperCase()}</Avatar>
                                <Box>
                                    <Text fw={700} size="sm">{user.name}</Text>
                                    <Text size="xs" c="dimmed">{user.email}</Text>
                                </Box>
                            </Group>
                            {isAdmin && (
                                <UnstyledButton
                                    component={Link}
                                    to="/sewaam-mgmt"
                                    onClick={closeDrawer}
                                    px={14} py={10}
                                    style={{ borderRadius: 10, fontSize: 14, fontWeight: 700, color: "#15803d", display: "flex", alignItems: "center", gap: 8, textDecoration: "none" }}
                                >
                                    <IconShieldCheck size={16} /> Admin Panel
                                </UnstyledButton>
                            )}
                            <UnstyledButton
                                component={Link}
                                to="/my-donations"
                                onClick={closeDrawer}
                                px={14} py={10}
                                style={{ borderRadius: 10, fontSize: 14, fontWeight: 500, color: "#374151", display: "flex", alignItems: "center", gap: 8, textDecoration: "none" }}
                            >
                                <IconReceipt size={16} /> My Donations
                            </UnstyledButton>
                            <UnstyledButton
                                px={14} py={10}
                                onClick={() => { logout(); closeDrawer(); }}
                                style={{ borderRadius: 10, fontSize: 14, fontWeight: 500, color: "#dc2626", display: "flex", alignItems: "center", gap: 8 }}
                            >
                                <IconLogout size={16} /> Sign Out
                            </UnstyledButton>
                        </>
                    ) : (
                        <Button
                            fullWidth
                            variant="light"
                            color="forest"
                            radius="xl"
                            leftSection={<IconUser size={15} />}
                            onClick={() => { setAuthOpen(true); closeDrawer(); }}
                        >
                            Login / Sign Up
                        </Button>
                    )}

                    <Button
                        component={Link}
                        to="/campaigns"
                        radius="xl"
                        fullWidth
                        mt={4}
                        rightSection={<IconHeart size={14} />}
                        onClick={closeDrawer}
                        style={{ backgroundColor: "#6abf30", color: "#fff" }}
                    >
                        Donate Now
                    </Button>
                </Stack>
            </Drawer>

            {authOpen && <AuthModal onClose={() => setAuthOpen(false)} />}
        </>
    );
}
