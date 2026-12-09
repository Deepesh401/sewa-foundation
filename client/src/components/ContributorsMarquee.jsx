import { useEffect, useState } from "react";
import { getRecentDonations } from "../services/api";

function timeAgo(dateStr) {
    if (!dateStr) return "";
    const diff = (Date.now() - new Date(dateStr).getTime()) / 1000;
    if (diff < 60) return "just now";
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
}

function DonorCard({ donor }) {
    const initial = (donor.donorName || "?").charAt(0).toUpperCase();
    const formattedAmount = Number(donor.amount || 0).toLocaleString("en-IN");
    const ago = timeAgo(donor.createdAt);

    return (
        <div className="contrib-card">
            <div className="contrib-avatar">{initial}</div>
            <div className="contrib-info">
                <span className="contrib-name">{donor.donorName}</span>
                <span className="contrib-amount">Donated ₹{formattedAmount}</span>
                {ago && <span className="contrib-time">{ago}</span>}
            </div>
        </div>
    );
}

export default function ContributorsMarquee() {
    const [donors, setDonors] = useState([]);

    useEffect(() => {
        getRecentDonations()
            .then((d) => { if (d?.donations?.length > 0) setDonors(d.donations); })
            .catch(() => {});
    }, []);

    useEffect(() => {
        const handle = (e) => {
            if (e.detail) setDonors((prev) => [{
                donorName: e.detail.name,
                amount: e.detail.amount,
                campaignName: e.detail.campaign,
                createdAt: new Date().toISOString(),
            }, ...prev].slice(0, 30));
        };
        window.addEventListener("sewaam_donation_made", handle);
        return () => window.removeEventListener("sewaam_donation_made", handle);
    }, []);

    if (donors.length === 0) return null;

    const half = Math.ceil(donors.length / 2);
    const row1 = donors.slice(0, half);
    const row2 = donors.slice(half);
    const singleRow = donors.length < 4;

    return (
        <section className="contrib-section">
            <div className="contrib-header">
                <div className="campaigns-eyebrow">
                    <span className="campaigns-eyebrow-line" aria-hidden="true" />
                    <span>OUR CHANGEMAKERS</span>
                    <span className="campaigns-eyebrow-line" aria-hidden="true" />
                </div>
                <h2 className="contrib-title">
                    Generous Hearts, <span className="campaigns-title-accent">Lasting Impact</span>.
                </h2>
                <p className="contrib-subtitle">Every contribution creates a ripple of hope and brings dignity to families in need</p>
            </div>

            <div className="contrib-track-wrap">
                <div className="contrib-track contrib-track--left">
                    {[...row1, ...row1, ...row1, ...row1].map((d, i) => <DonorCard key={i} donor={d} />)}
                </div>
                {!singleRow && (
                    <div className="contrib-track contrib-track--right">
                        {[...row2, ...row2, ...row2, ...row2].map((d, i) => <DonorCard key={i} donor={d} />)}
                    </div>
                )}
            </div>
        </section>
    );
}

