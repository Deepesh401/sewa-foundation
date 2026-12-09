const Review = require("../models/Review");

// Default initial reviews to display if database has none
const DEFAULT_REVIEWS = [
    {
        name: "Anit Sharma",
        location: "Monthly Donor • Delhi",
        rating: 5,
        comment: "Donating to Sewaam Foundation is simple, transparent, and deeply reassuring. I could support urgent relief quickly, and the best part is how smoothly the 80G tax certificate was issued immediately.",
    },
    {
        name: "Rohan Das",
        location: "Verified Supporter • Mumbai",
        rating: 5,
        comment: "What I like most is that Sewaam Foundation stays 100% focused on direct grassroots impact — feeding hungry families, animal rescue, and real education. You know exactly where your funds are making a difference.",
    },
    {
        name: "Amit Verma",
        location: "Annual Contributor • Bangalore",
        rating: 5,
        comment: "I have donated to several organizations, but Sewaam stands out for its integrity and compassion. Seeing the ground updates and real stories of lives changed inspires me to keep giving every month.",
    },
    {
        name: "Neha Reddy",
        location: "Care Champion • Hyderabad",
        rating: 5,
        comment: "Sewaam's essential needs campaigns are so well organized. The live updates and photos shared by the volunteers build immense trust and an emotional bond with the work being done.",
    },
    {
        name: "Pooja Malhotra",
        location: "Donor • Pune",
        rating: 5,
        comment: "Knowing that even ₹500 provides meals to children who need it most gives great satisfaction. The donation experience was seamless with UPI, and receipt download took seconds.",
    },
];

// GET /api/reviews
exports.getReviews = async (req, res) => {
    try {
        const reviews = await Review.find({ isApproved: true }).sort({ createdAt: -1 }).lean();
        if (!reviews || reviews.length === 0) {
            return res.status(200).json({ success: true, reviews: DEFAULT_REVIEWS });
        }
        res.status(200).json({ success: true, reviews });
    } catch (error) {
        res.status(200).json({ success: true, reviews: DEFAULT_REVIEWS });
    }
};

// POST /api/reviews
exports.createReview = async (req, res) => {
    try {
        const { name, location, rating, comment } = req.body;
        if (!name || !String(name).trim()) {
            return res.status(400).json({ success: false, message: "Please provide your name." });
        }
        if (!comment || !String(comment).trim()) {
            return res.status(400).json({ success: false, message: "Please write your review comment." });
        }

        const review = await Review.create({
            name: String(name).trim(),
            location: location ? String(location).trim() : "Supporter",
            rating: Number(rating) || 5,
            comment: String(comment).trim(),
            isApproved: true,
        });

        res.status(201).json({ success: true, review });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message || "Failed to submit review." });
    }
};

// DELETE /api/reviews/:id
exports.deleteReview = async (req, res) => {
    try {
        const review = await Review.findByIdAndDelete(req.params.id);
        if (!review) {
            return res.status(404).json({ success: false, message: "Review not found." });
        }
        res.status(200).json({ success: true, message: "Review deleted successfully." });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

