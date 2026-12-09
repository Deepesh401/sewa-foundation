const express = require("express");
const router = express.Router();
const {
    register,
    login,
    sendUserOtp,
    verifyUserOtp,
    getMe,
    getMyDonations,
    updatePassword,
    updateProfile,
} = require("../controllers/authController");
const { protect } = require("../middlewares/authMiddleware");

router.post("/send-otp", sendUserOtp);
router.post("/verify-otp", verifyUserOtp);
router.post("/register", register);
router.post("/login", login);
router.get("/me", protect, getMe);
router.get("/my-donations", protect, getMyDonations);
router.put("/update-password", protect, updatePassword);
router.put("/update-profile", protect, updateProfile);

module.exports = router;
