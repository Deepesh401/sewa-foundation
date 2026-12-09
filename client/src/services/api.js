const API_BASE_URL = import.meta.env?.VITE_API_URL || "http://localhost:5000/api";

// Fetch data from the backend
export async function getData(endpoint) {
    const response = await fetch(`${API_BASE_URL}${endpoint}`);

    if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`);
    }

    return response.json();
}

// Send data to the backend
export async function postData(endpoint, data) {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(result.message || "Something went wrong");
    }

    return result;
}

// Specific API helper functions used across pages
export const getCampaigns = () => getData("/campaigns");
export const getCampaignById = (id) => getData(`/campaigns/${id}`);
export const createOrder = (data) => postData("/payments/create-order", data);
export const verifyPayment = (data) => postData("/payments/verify", data);
export const getRecentDonations = () => getData("/donations/recent");
export const getCampaignDonations = (campaignId) => getData(`/donations/recent?campaignId=${encodeURIComponent(campaignId)}`);
export const getServices = () => getData("/services");
export const getDonationItems = () => getData("/donation-items");
export const getGalleryItems = () => getData("/gallery");
export const getHeroSlides = () => getData("/hero-slides");
export const getBannerTemplates = () => getData("/banner-templates");
export const getStorySlides = () => getData("/story-slides");
export const submitVolunteer = (data) => postData("/volunteers", data);
export const submitContact = (data) => postData("/contact", data);
export const getBlogs = () => getData("/blogs");
export const getBlogById = (id) => getData(`/blogs/${id}`);
export const createBlog = (data) => postData("/blogs", data);
export const getReviews = () => getData("/reviews");
export const submitReview = (data) => postData("/reviews", data);

// Local donation storage helpers for offline/instant tracking in My Donations
export function recordLocalDonation(donation) {
    if (!donation) return;
    try {
        const history = JSON.parse(localStorage.getItem("sewaam_donations_history") || "[]");
        const exists = history.some(d =>
            (donation.receiptNo && d.receiptNo === donation.receiptNo) ||
            (donation.transactionId && d.transactionId === donation.transactionId) ||
            (donation._id && d._id === donation._id)
        );
        if (!exists) {
            const formatted = {
                _id: donation._id || `don_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
                donorName: donation.name || donation.donorName || "Donor",
                email: donation.email || "",
                phone: donation.phone || "",
                amount: Number(donation.amount) || 0,
                campaign: typeof donation.campaign === "string"
                    ? { title: donation.campaign }
                    : (donation.campaign || { title: "General Donation" }),
                message: donation.message || "",
                paymentStatus: "Successful",
                createdAt: donation.createdAt || new Date().toISOString(),
                receiptNo: donation.receiptNo || `SWM-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
                transactionId: donation.transactionId || `TXN-${Date.now().toString().slice(-6)}`,
                panNumber: donation.panNumber || "",
                want80G: Boolean(donation.want80G || donation.panNumber),
                date: donation.date || new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "2-digit", year: "numeric" }),
            };
            history.unshift(formatted);
            localStorage.setItem("sewaam_donations_history", JSON.stringify(history));
        }
    } catch (_) {}
}

export function getLocalDonations(userEmail) {
    try {
        // Automatically check if sewaam_last_donation exists and persist to history
        const last = JSON.parse(localStorage.getItem("sewaam_last_donation") || "null");
        if (last) {
            recordLocalDonation(last);
        }
        const history = JSON.parse(localStorage.getItem("sewaam_donations_history") || "[]");
        if (!userEmail) return history;
        const normalized = userEmail.trim().toLowerCase();
        const emailPrefix = normalized.split("@")[0].replace(/[0-9]/g, "");

        // Match exact email, email variations with numbers, or local donations on this device
        return history.filter(d => {
            if (!d.email) return true;
            const dEmail = d.email.toLowerCase();
            if (dEmail === normalized) return true;
            const dPrefix = dEmail.split("@")[0].replace(/[0-9]/g, "");
            return emailPrefix && emailPrefix.length >= 4 && emailPrefix === dPrefix;
        });
    } catch (_) {
        return [];
    }
}
