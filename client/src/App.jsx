
import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";

import Home from "./pages/Home";
import Campaigns from "./pages/Campaigns";
import CampaignDetails from "./pages/CampaignDetails";
import About from "./pages/About";
import MonthlyGiving from "./pages/MonthlyGiving";
import Gallery from "./pages/Gallery";
import DonationSuccess from "./pages/DonationSuccess";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import AccessDenied from "./pages/AccessDenied";
import Contact from "./pages/Contact";
import Volunteer from "./pages/Volunteer";
import MyDonations from "./pages/MyDonations";

import Certifications from "./pages/Certifications";
import Blog from "./pages/Blog";
import BlogDetails from "./pages/BlogDetails";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import DonationToast from "./components/DonationToast";
import ProtectedRoute from "./components/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";
import { Link } from "react-router-dom";

import "./App.css";

// Pages where Navbar & Footer should NOT appear
const ADMIN_PATHS = ["/sewaam-mgmt", "/sewaam-mgmt/login", "/sewaam-mgmt/dashboard"];

// ── Floating Donate FAB ──────────────────────────────────────────────
function DonateFAB() {
    return null;
}

function Layout() {
    const location = useLocation();
    const isAdminPage = ADMIN_PATHS.some((p) => location.pathname.startsWith(p));

    return (
        <>
            {!isAdminPage && <Navbar />}
            {!isAdminPage && <DonationToast />}
            {!isAdminPage && <DonateFAB />}

            <main>
                <Routes>
                    {/* Public routes */}
                    <Route path="/" element={<Home />} />
                    <Route path="/campaigns" element={<Campaigns />} />
                    <Route path="/campaigns/:id" element={<CampaignDetails />} />
                    <Route path="/about" element={<About />} />
                    <Route path="/monthly-giving" element={<MonthlyGiving />} />
                    <Route path="/gallery" element={<Gallery />} />
                    <Route path="/certifications" element={<Certifications />} />
                    <Route path="/blog" element={<Blog />} />
                    <Route path="/blog/:id" element={<BlogDetails />} />
                    <Route path="/volunteer" element={<Volunteer />} />
                    <Route path="/my-donations" element={<MyDonations />} />
                    <Route path="/contact" element={<Contact />} />
                    <Route path="/donate" element={<Navigate to="/campaigns" replace />} />
                    <Route path="/donation-success" element={<DonationSuccess />} />

                    {/* Admin — secret URL, no navbar/footer */}
                    <Route path="/sewaam-mgmt" element={<AdminLogin />} />
                    <Route path="/sewaam-mgmt/login" element={<AdminLogin />} />
                    <Route
                        path="/sewaam-mgmt/dashboard"
                        element={
                            <ProtectedRoute>
                                <AdminDashboard />
                            </ProtectedRoute>
                        }
                    />

                    {/* OLD admin URL → 404 to block normal users */}
                    <Route path="/admin" element={<AccessDenied />} />
                    <Route path="/admin/*" element={<AccessDenied />} />

                    {/* Access Denied */}
                    <Route path="/access-denied" element={<AccessDenied />} />

                    {/* Catch-all → Access Denied */}
                    <Route path="*" element={<AccessDenied />} />
                </Routes>
            </main>

            {!isAdminPage && <Footer />}
        </>
    );
}

function App() {
    useEffect(() => {
        try {
            const stored = JSON.parse(localStorage.getItem("sewaam_custom_campaigns") || "[]");
            const clean = stored.filter((c) => !String(c._id || "").startsWith("custom_"));
            if (clean.length !== stored.length) {
                localStorage.setItem("sewaam_custom_campaigns", JSON.stringify(clean));
            }
        } catch (_) { }
    }, []);

    return (
        <BrowserRouter>
            <AuthProvider>
                <Layout />
            </AuthProvider>
        </BrowserRouter>
    );
}

export default App;
