const express = require("express");
const router = express.Router();
const {
    adminLogin,
    adminSendOtp,
    adminVerifyOtp,
    getStaffList,
    createStaffAdmin,
    updateStaffAdmin,
    deleteStaffAdmin,
} = require("../controllers/adminController");

router.post("/login", adminLogin);
router.post("/send-otp", adminSendOtp);
router.post("/verify-otp", adminVerifyOtp);
router.get("/staff", getStaffList);
router.post("/staff", createStaffAdmin);
router.put("/staff/:id", updateStaffAdmin);
router.delete("/staff/:id", deleteStaffAdmin);

module.exports = router;

