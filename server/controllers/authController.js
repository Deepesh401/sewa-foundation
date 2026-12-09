const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Donation = require("../models/Donation");
const Otp = require("../models/Otp");
const { sendOtpEmail } = require("../config/email");

const signToken = (id) =>
    jwt.sign({ id }, process.env.JWT_SECRET || "sewaam_secret_key", { expiresIn: "30d" });

// POST /api/auth/send-otp (User/Donor Email OTP)
const sendUserOtp = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email || !email.trim()) {
            return res.status(400).json({ success: false, message: "Email is required." });
        }

        const cleanEmail = email.trim().toLowerCase();
        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        await Otp.deleteMany({ email: cleanEmail, purpose: "user_auth" });
        await Otp.create({ email: cleanEmail, otp, purpose: "user_auth" });

        await sendOtpEmail(cleanEmail, otp, "Your OTP");

        return res.json({
            success: true,
            message: `Verification code sent to ${cleanEmail}. Please check your inbox.`,
            debugOtp: process.env.NODE_ENV !== "production" ? otp : undefined,
        });
    } catch (err) {
        console.error("Send user OTP error:", err.message);
        return res.status(500).json({ success: false, message: err.message });
    }
};

// POST /api/auth/verify-otp (User/Donor Email OTP Verification)
const verifyUserOtp = async (req, res) => {
    try {
        const { email, otp, name } = req.body;
        if (!email || !otp) {
            return res.status(400).json({ success: false, message: "Email and verification code are required." });
        }

        const cleanEmail = email.trim().toLowerCase();
        const cleanOtp = otp.toString().trim();

        const record = await Otp.findOne({ email: cleanEmail, otp: cleanOtp, purpose: "user_auth" });
        if (!record) {
            return res.status(400).json({ success: false, message: "Invalid or expired verification code." });
        }

        await Otp.deleteMany({ email: cleanEmail, purpose: "user_auth" });

        let user = await User.findOne({ email: cleanEmail });
        if (!user) {
            const defaultName = (name && name.trim()) || cleanEmail.split("@")[0] || "Donor";
            const randomPass = Math.random().toString(36).slice(-8) + "1A!";
            const hashed = bcrypt.hashSync(randomPass, 10);
            user = await User.create({ name: defaultName, email: cleanEmail, password: hashed });
        }

        const token = signToken(user._id);

        return res.json({
            success: true,
            message: "Authentication successful.",
            token,
            user: { id: user._id, name: user.name, email: user.email },
        });
    } catch (err) {
        console.error("Verify user OTP error:", err.message);
        return res.status(500).json({ success: false, message: err.message });
    }
};

// POST /api/auth/register
const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password)
            return res.status(400).json({ success: false, message: "All fields are required." });

        if (password.length < 6)
            return res.status(400).json({ success: false, message: "Password must be at least 6 characters." });

        const existing = await User.findOne({ email });
        if (existing)
            return res.status(400).json({ success: false, message: "Email already registered. Please login." });

        // Hash password here — no pre-save hook
        const hashed = bcrypt.hashSync(password, 10);

        const user = await User.create({ name, email, password: hashed });
        const token = signToken(user._id);

        return res.status(201).json({
            success: true,
            token,
            user: { id: user._id, name: user.name, email: user.email },
        });
    } catch (err) {
        console.error("Register error:", err.message);
        return res.status(500).json({ success: false, message: err.message });
    }
};

// POST /api/auth/login
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password)
            return res.status(400).json({ success: false, message: "Email and password are required." });

        const user = await User.findOne({ email });
        if (!user)
            return res.status(401).json({ success: false, message: "Invalid email or password." });

        const isMatch = bcrypt.compareSync(password, user.password);
        if (!isMatch)
            return res.status(401).json({ success: false, message: "Invalid email or password." });

        const token = signToken(user._id);
        return res.json({
            success: true,
            token,
            user: { id: user._id, name: user.name, email: user.email },
        });
    } catch (err) {
        console.error("Login error:", err.message);
        return res.status(500).json({ success: false, message: err.message });
    }
};

// GET /api/auth/me
const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.userId).select("-password");
        if (!user) return res.status(404).json({ success: false, message: "User not found." });
        return res.json({ success: true, user: { id: user._id, name: user.name, email: user.email } });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
};

// GET /api/auth/my-donations
const getMyDonations = async (req, res) => {
    try {
        const user = await User.findById(req.userId).select("email");
        if (!user) return res.status(404).json({ success: false, message: "User not found." });

        const safeEmail = user.email ? user.email.trim() : "";
        // Match exact email, or variations (e.g. deepeshanjana5@gmail.com & deepeshanjana61@gmail.com)
        const emailPrefix = safeEmail.split("@")[0].replace(/[0-9]/g, "");
        const conditions = [{ email: { $regex: new RegExp(`^${safeEmail}$`, "i") } }];
        if (emailPrefix && emailPrefix.length >= 4) {
            conditions.push({ email: { $regex: new RegExp(`^${emailPrefix}\\d*@`, "i") } });
        }

        const donations = await Donation.find({ $or: conditions })
            .populate("campaign", "title image")
            .sort({ createdAt: -1 })
            .lean();

        return res.json({ success: true, donations });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
};

// PUT /api/auth/update-password
const updatePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({ success: false, message: "Please provide current and new password." });
        }
        if (newPassword.length < 6) {
            return res.status(400).json({ success: false, message: "New password must be at least 6 characters." });
        }

        const user = await User.findById(req.userId);
        if (!user) return res.status(404).json({ success: false, message: "User not found." });

        const isMatch = bcrypt.compareSync(currentPassword, user.password);
        if (!isMatch) {
            return res.status(400).json({ success: false, message: "Incorrect current password." });
        }

        user.password = bcrypt.hashSync(newPassword, 10);
        await user.save();

        return res.json({ success: true, message: "Password updated successfully!" });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
};

// PUT /api/auth/update-profile
const updateProfile = async (req, res) => {
    try {
        const { name, phone } = req.body;
        if (!name || !name.trim()) {
            return res.status(400).json({ success: false, message: "Name cannot be empty." });
        }

        const user = await User.findById(req.userId);
        if (!user) return res.status(404).json({ success: false, message: "User not found." });

        user.name = name.trim();
        if (phone !== undefined) {
            user.phone = phone.trim();
        }
        await user.save();

        return res.json({
            success: true,
            message: "Profile updated successfully!",
            user: { id: user._id, name: user.name, email: user.email, phone: user.phone },
        });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
};

module.exports = {
    register,
    login,
    sendUserOtp,
    verifyUserOtp,
    getMe,
    getMyDonations,
    updatePassword,
    updateProfile,
};
