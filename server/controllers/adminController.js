const bcrypt = require("bcryptjs");
const AdminUser = require("../models/AdminUser");
const Otp = require("../models/Otp");
const { sendOtpEmail } = require("../config/email");

const MASTER_EMAIL = (process.env.ADMIN_EMAIL || "deepeshanjana61@gmail.com").toLowerCase();
const MASTER_PASS = process.env.ADMIN_PASS || "sewaam@2026";
const MASTER_EMAIL_2 = (process.env.ADMIN_EMAIL_2 || "").toLowerCase();
const MASTER_PASS_2 = process.env.ADMIN_PASS_2 || "";
const SMTP_USER = (process.env.SMTP_USER || "deepeshanjana5@gmail.com").toLowerCase();

// POST /api/admin/send-otp
exports.adminSendOtp = async (req, res) => {
    try {
        const { email, role } = req.body;
        if (!email || !email.trim()) {
            return res.status(400).json({ success: false, message: "Email is required." });
        }

        const cleanEmail = email.trim().toLowerCase();
        const roleMode = role || "super_admin";
        let targetEmail = cleanEmail;
        let recipientLabel = "Super Admin";

        if (roleMode === "super_admin") {
            const isMaster =
                cleanEmail === MASTER_EMAIL ||
                cleanEmail === SMTP_USER ||
                cleanEmail === "admin" ||
                (MASTER_EMAIL_2 && cleanEmail === MASTER_EMAIL_2);

            if (!isMaster) {
                return res.status(404).json({ success: false, message: "No Super Admin account found with this email." });
            }
            targetEmail = cleanEmail === "admin" ? SMTP_USER : cleanEmail;
            recipientLabel = "Super Admin Portal";
        } else {
            // Staff Admin check
            const staff = await AdminUser.findOne({ email: cleanEmail });
            if (!staff) {
                return res.status(404).json({ success: false, message: "No staff admin account found with this email. Contact Super Admin." });
            }
            if (!staff.isActive) {
                return res.status(403).json({ success: false, message: "This staff account has been deactivated." });
            }
            targetEmail = staff.email;
            recipientLabel = `Staff Admin (${staff.name})`;
        }

        // Generate 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        const purpose = roleMode === "super_admin" ? "super_admin_auth" : "admin_auth";
        await Otp.deleteMany({ email: targetEmail, purpose });
        await Otp.create({ email: targetEmail, otp, purpose });

        // Respond immediately — don't make the user wait for the email to send.
        res.json({
            success: true,
            message: `Verification code sent to ${targetEmail}. Please check your inbox.`,
        });

        // Send email in the background after responding.
        sendOtpEmail(targetEmail, otp, recipientLabel).then((result) => {
            if (!result?.success) {
                console.error(`[OTP] ❌ Background email failed for ${targetEmail}:`, result?.error);
            }
        }).catch((err) => {
            console.error(`[OTP] ❌ Background email error for ${targetEmail}:`, err.message);
        });
    } catch (err) {
        console.error("Admin send OTP error:", err.message);
        return res.status(500).json({ success: false, message: err.message });
    }
};

// POST /api/admin/verify-otp
exports.adminVerifyOtp = async (req, res) => {
    try {
        const { email, otp, role } = req.body;
        if (!email || !otp) {
            return res.status(400).json({ success: false, message: "Email and verification code are required." });
        }

        const cleanEmail = email.trim().toLowerCase();
        const cleanOtp = otp.toString().trim();
        const roleMode = role || "super_admin";
        const purpose = roleMode === "super_admin" ? "super_admin_auth" : "admin_auth";
        const lookupEmail = (roleMode === "super_admin" && cleanEmail === "admin") ? SMTP_USER : cleanEmail;

        const record = await Otp.findOne({ email: lookupEmail, otp: cleanOtp, purpose });
        if (!record) {
            return res.status(400).json({ success: false, message: "Invalid or expired verification code." });
        }

        // Consume OTP
        await Otp.deleteMany({ email: lookupEmail, purpose });

        if (roleMode === "super_admin") {
            return res.json({
                success: true,
                role: "super_admin",
                name: "Super Admin",
                email: lookupEmail,
                permissions: ["all"],
            });
        } else {
            const staff = await AdminUser.findOne({ email: cleanEmail });
            return res.json({
                success: true,
                role: "staff_admin",
                name: staff ? staff.name : "Staff Admin",
                email: cleanEmail,
                permissions: staff ? staff.permissions : [],
            });
        }
    } catch (err) {
        console.error("Admin verify OTP error:", err.message);
        return res.status(500).json({ success: false, message: err.message });
    }
};

// POST /api/admin/login
exports.adminLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ success: false, message: "Email and password are required." });
        }

        const cleanEmail = email.trim().toLowerCase();
        const cleanPass = password.trim();

        // 1. Check Super Admin master credentials
        const isMaster1 = (cleanEmail === MASTER_EMAIL || cleanEmail === "admin") && cleanPass === MASTER_PASS;
        const isMaster2 = MASTER_EMAIL_2 && (cleanEmail === MASTER_EMAIL_2 || cleanEmail === "admin2") && cleanPass === MASTER_PASS_2;

        if (isMaster1 || isMaster2) {
            return res.json({
                success: true,
                role: "super_admin",
                name: "Super Admin",
                email: cleanEmail,
                permissions: ["all"],
            });
        }

        // 2. Check Staff Admin in Database
        const staff = await AdminUser.findOne({ email: cleanEmail });
        if (!staff) {
            return res.status(401).json({ success: false, message: "No admin account found with this email." });
        }

        if (!staff.isActive) {
            return res.status(403).json({ success: false, message: "This admin account is deactivated. Contact Super Admin." });
        }

        const isMatch = bcrypt.compareSync(cleanPass, staff.password);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: "Incorrect password. Please try again." });
        }

        return res.json({
            success: true,
            role: staff.role || "staff_admin",
            name: staff.name,
            email: staff.email,
            permissions: staff.permissions || [],
        });
    } catch (err) {
        console.error("Admin login error:", err.message);
        return res.status(500).json({ success: false, message: err.message });
    }
};

// GET /api/admin/staff
exports.getStaffList = async (req, res) => {
    try {
        const staffList = await AdminUser.find().select("-password").sort({ createdAt: -1 });
        return res.json({ success: true, data: staffList });
    } catch (err) {
        console.error("Get staff error:", err.message);
        return res.status(500).json({ success: false, message: err.message });
    }
};

// POST /api/admin/staff
exports.createStaffAdmin = async (req, res) => {
    try {
        const { name, email, password, permissions } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ success: false, message: "Name, email, and password are required." });
        }

        if (password.length < 6) {
            return res.status(400).json({ success: false, message: "Password must be at least 6 characters." });
        }

        const cleanEmail = email.trim().toLowerCase();

        // Check against master admin email
        if (cleanEmail === MASTER_EMAIL || cleanEmail === "admin") {
            return res.status(400).json({ success: false, message: "This email is reserved for Super Admin." });
        }

        const existing = await AdminUser.findOne({ email: cleanEmail });
        if (existing) {
            return res.status(400).json({ success: false, message: "An admin account with this email already exists." });
        }

        const hashedPassword = bcrypt.hashSync(password.trim(), 10);

        const newStaff = await AdminUser.create({
            name: name.trim(),
            email: cleanEmail,
            password: hashedPassword,
            role: "staff_admin",
            permissions: Array.isArray(permissions) ? permissions : [],
            isActive: true,
        });

        return res.status(201).json({
            success: true,
            message: "Staff admin created successfully.",
            data: {
                _id: newStaff._id,
                name: newStaff.name,
                email: newStaff.email,
                role: newStaff.role,
                permissions: newStaff.permissions,
                isActive: newStaff.isActive,
                createdAt: newStaff.createdAt,
            },
        });
    } catch (err) {
        console.error("Create staff error:", err.message);
        return res.status(500).json({ success: false, message: err.message });
    }
};

// PUT /api/admin/staff/:id
exports.updateStaffAdmin = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, permissions, isActive, password } = req.body;

        const staff = await AdminUser.findById(id);
        if (!staff) {
            return res.status(404).json({ success: false, message: "Staff admin not found." });
        }

        if (name) staff.name = name.trim();
        if (Array.isArray(permissions)) staff.permissions = permissions;
        if (typeof isActive === "boolean") staff.isActive = isActive;
        if (password && password.trim().length >= 6) {
            staff.password = bcrypt.hashSync(password.trim(), 10);
        }

        await staff.save();

        return res.json({
            success: true,
            message: "Staff admin updated successfully.",
            data: {
                _id: staff._id,
                name: staff.name,
                email: staff.email,
                role: staff.role,
                permissions: staff.permissions,
                isActive: staff.isActive,
                updatedAt: staff.updatedAt,
            },
        });
    } catch (err) {
        console.error("Update staff error:", err.message);
        return res.status(500).json({ success: false, message: err.message });
    }
};

// DELETE /api/admin/staff/:id
exports.deleteStaffAdmin = async (req, res) => {
    try {
        const { id } = req.params;
        const staff = await AdminUser.findByIdAndDelete(id);
        if (!staff) {
            return res.status(404).json({ success: false, message: "Staff admin not found." });
        }
        return res.json({ success: true, message: "Staff admin removed successfully." });
    } catch (err) {
        console.error("Delete staff error:", err.message);
        return res.status(500).json({ success: false, message: err.message });
    }
};

