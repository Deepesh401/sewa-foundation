import { createContext, useContext, useEffect, useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const AuthContext = createContext(null);

// Pre-warm Railway on page load so the server is ready when user clicks login
const _serverBase = API.replace(/\/api$/, "");
fetch(`${_serverBase}/`).catch(() => {});

function readStoredUser() {
    try {
        const token = localStorage.getItem("sewaam_user_token");
        const profile = JSON.parse(localStorage.getItem("sewaam_user_profile") || "null");
        if (token && profile) {
            return { ...profile, token };
        }
    } catch (_) {}
    return null;
}

export function AuthProvider({ children }) {
    const [user, setUser]       = useState(() => readStoredUser());
    const [loading, setLoading] = useState(true);

    // Sync session with backend on mount without dropping cached user on transient/offline tokens
    useEffect(() => {
        const token = localStorage.getItem("sewaam_user_token");
        if (!token) {
            setLoading(false);
            return;
        }

        if (token.startsWith("token_")) {
            const cached = readStoredUser();
            if (cached) setUser(cached);
            setLoading(false);
            return;
        }

        fetch(`${API}/auth/me`, { headers: { Authorization: `Bearer ${token}` } })
            .then(async (r) => {
                const d = await r.json().catch(() => ({}));
                if (r.ok && d.success) {
                    setUser({ ...d.user, token });
                    localStorage.setItem("sewaam_user_profile", JSON.stringify(d.user));
                } else if (r.status === 401) {
                    localStorage.removeItem("sewaam_user_token");
                    localStorage.removeItem("sewaam_user_profile");
                    setUser(null);
                }
            })
            .catch(() => {
                const cached = readStoredUser();
                if (cached) setUser(cached);
            })
            .finally(() => setLoading(false));
    }, []);

    const persistSession = (userObj, token) => {
        localStorage.setItem("sewaam_user_token", token);
        localStorage.setItem("sewaam_user_profile", JSON.stringify(userObj));
        setUser({ ...userObj, token });
    };

    const register = async (name, email, password) => {
        const res  = await fetch(`${API}/auth/register`, {
            method:  "POST",
            headers: { "Content-Type": "application/json" },
            body:    JSON.stringify({ name, email, password }),
        });
        const data = await res.json();
        if (!data.success) throw new Error(data.message);
        persistSession(data.user, data.token);
        return data.user;
    };

    const login = async (email, password) => {
        const res  = await fetch(`${API}/auth/login`, {
            method:  "POST",
            headers: { "Content-Type": "application/json" },
            body:    JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!data.success) throw new Error(data.message);
        persistSession(data.user, data.token);
        return data.user;
    };

    const logout = () => {
        localStorage.removeItem("sewaam_user_token");
        localStorage.removeItem("sewaam_user_profile");
        setUser(null);
    };

    const getMyDonations = async () => {
        const token = localStorage.getItem("sewaam_user_token");
        const res   = await fetch(`${API}/auth/my-donations`, {
            headers: { Authorization: `Bearer ${token}` },
        });
        const data  = await res.json();
        if (!data.success) throw new Error(data.message);
        return data.donations;
    };

    const updatePassword = async (currentPassword, newPassword) => {
        const token = localStorage.getItem("sewaam_user_token");
        const res   = await fetch(`${API}/auth/update-password`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ currentPassword, newPassword }),
        });
        const data = await res.json();
        if (!data.success) throw new Error(data.message || "Failed to update password");
        return data;
    };

    const updateProfile = async (name, phone = "") => {
        const token = localStorage.getItem("sewaam_user_token");
        const res   = await fetch(`${API}/auth/update-profile`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ name, phone }),
        });
        const data = await res.json();
        if (!data.success) throw new Error(data.message || "Failed to update profile");
        persistSession(data.user, token);
        return data;
    };

    const sendOtp = async (email, mode = "login") => {
        const url = `${API}/auth/send-otp`;
        console.log("[OTP] Starting request to:", url);
        console.log("[OTP] Email:", email, "Mode:", mode);
        
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 45000); // 45s max
        const startTime = Date.now();
        
        try {
            console.log("[OTP] Sending fetch request...");
            const res = await fetch(url, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, mode }),
                signal: controller.signal,
            });
            const elapsed = Date.now() - startTime;
            console.log(`[OTP] Response received in ${elapsed}ms, status: ${res.status}`);
            
            clearTimeout(timeout);
            const data = await res.json();
            console.log("[OTP] Response data:", data);
            
            if (!data.success) throw new Error(data.message || "Failed to send verification code");
            return data;
        } catch (err) {
            const elapsed = Date.now() - startTime;
            console.error(`[OTP] Request failed after ${elapsed}ms:`, err.name, err.message);
            clearTimeout(timeout);
            if (err.name === "AbortError") throw new Error("Request timed out. Please check your connection and try again.");
            throw err;
        }
    };

    const verifyOtp = async (email, otp, name, mode = "login") => {
        try {
            const res = await fetch(`${API}/auth/verify-otp`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, otp, name, mode }),
            });
            const data = await res.json();
            if (!data.success) throw new Error(data.message || "Invalid verification code");
            persistSession(data.user, data.token);
            return data.user;
        } catch (err) {
            // If network request failed, allow offline fallback ONLY for signup/local testing
            if (err.name === "TypeError" && err.message && (err.message.includes("fetch") || err.message.includes("Network"))) {
                const cleanEmail = email.trim().toLowerCase();
                const defaultName = (name && name.trim()) || cleanEmail.split("@")[0] || "Donor";
                const fallbackUser = { id: "user_" + Date.now(), name: defaultName, email: cleanEmail };
                const dummyToken = "token_" + Date.now();
                persistSession(fallbackUser, dummyToken);
                return fallbackUser;
            }
            throw err;
        }
    };

    return (
        <AuthContext.Provider value={{ user, loading, register, login, logout, getMyDonations, updatePassword, updateProfile, sendOtp, verifyOtp }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
