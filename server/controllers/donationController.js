
const Donation = require("../models/Donation");

// GET all successful donations for the public popup / campaign leaderboard
// GET /api/donations/recent?campaignId=...
const getRecentDonations = async (req, res) => {
    try {
        const { campaignId } = req.query;
        const filter = { paymentStatus: "Successful" };
        if (campaignId && /^[a-f\d]{24}$/i.test(campaignId)) {
            filter.campaign = campaignId;
        } else {
            filter.isAnonymous = false;
        }

        const donations = await Donation.find(filter)
            .select("donorName amount campaign createdAt isAnonymous")
            .populate("campaign", "title")
            .sort({ createdAt: -1 })
            .limit(campaignId ? 30 : 10)
            .lean();

        const publicDonations = donations.map((donation) => {
            if (donation.isAnonymous) {
                return {
                    donorName: "Anonymous",
                    amount: donation.amount,
                    campaignName: donation.campaign?.title || "a good cause",
                    createdAt: donation.createdAt,
                };
            }
            const parts = (donation.donorName || "Supporter").trim().split(/\s+/);
            const firstName = parts[0];

            // Display full name for leaderboard or first + initial for popup
            return {
                donorName: campaignId
                    ? donation.donorName.trim()
                    : `${firstName} ${parts.length > 1 ? parts.slice(-1)[0][0] + "." : ""}`.trim(),
                amount: donation.amount,
                campaignName: donation.campaign?.title || "a good cause",
                createdAt: donation.createdAt,
            };
        });

        res.status(200).json({
            success: true,
            count: publicDonations.length,
            donations: publicDonations,
        });
    } catch (error) {
        console.error("Get recent donations error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to fetch recent donations",
        });
    }
};

// GET donation records for the admin dashboard
// GET /api/donations
// Protect this endpoint with admin authentication before deployment.
const getAllDonations = async (req, res) => {
    try {
        const donations = await Donation.find()
            .populate("campaign", "title")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: donations.length,
            donations,
        });
    } catch (error) {
        console.error("Get all donations error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to fetch donations",
        });
    }
};

// GET a donation by ID
// GET /api/donations/:id
// Protect this endpoint with admin authentication before deployment.
const getDonationById = async (req, res) => {
    try {
        const donation = await Donation.findById(req.params.id)
            .populate("campaign", "title");

        if (!donation) {
            return res.status(404).json({
                success: false,
                message: "Donation not found",
            });
        }

        res.status(200).json({
            success: true,
            donation,
        });
    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid donation ID",
            });
        }

        res.status(500).json({
            success: false,
            message: "Failed to fetch donation",
        });
    }
};

// UPDATE a donation record (Admin)
// PUT /api/donations/:id
const updateDonation = async (req, res) => {
    try {
        const { donorName, email, phone, panNumber, paymentStatus } = req.body;
        const updates = {};
        if (donorName) updates.donorName = String(donorName).trim();
        if (email) updates.email = String(email).trim().toLowerCase();
        if (phone !== undefined) updates.phone = String(phone).trim();
        if (panNumber !== undefined) {
            updates.panNumber = String(panNumber).trim().toUpperCase();
            updates.want80G = Boolean(panNumber);
        }
        if (paymentStatus) updates.paymentStatus = paymentStatus;

        const donation = await Donation.findByIdAndUpdate(req.params.id, updates, { new: true })
            .populate("campaign", "title");

        if (!donation) {
            return res.status(404).json({ success: false, message: "Donation not found" });
        }

        res.status(200).json({ success: true, donation });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    getRecentDonations,
    getAllDonations,
    getDonationById,
    updateDonation,
};
