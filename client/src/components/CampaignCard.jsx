import { Link } from "react-router-dom";
import "./CampaignCard.css";

export function formatCurrencyLakhs(amount) {
    if (!amount || isNaN(amount)) return "₹0";
    const num = Number(amount);
    if (num >= 10000000) return `₹${(num / 10000000).toFixed(1).replace(/\.0$/, "")}Cr`;
    if (num >= 100000) return `₹${(num / 100000).toFixed(1).replace(/\.0$/, "")}L`;
    if (num >= 1000) return `₹${(num / 1000).toFixed(1).replace(/\.0$/, "")}k`;
    return `₹${num.toLocaleString("en-IN")}`;
}

function formatExactCurrency(amount) {
    if (!amount || isNaN(amount)) return "₹0";
    return `₹${Number(amount).toLocaleString("en-IN")}`;
}

export default function CampaignCard({ campaign }) {
    if (!campaign) return null;

    const id = campaign._id || campaign.id;
    const title = campaign.title || "Untitled Campaign";
    const targetAmount = campaign.targetAmount || campaign.goal || 100000;
    const raisedAmount = campaign.raisedAmount || 0;
    const percentage = targetAmount > 0
        ? Math.min(100, Math.round((raisedAmount / targetAmount) * 100))
        : 0;

    return (
        <article className="cc-card">

            {/* ── Image ── */}
            <div className="cc-img-wrap">
                <Link to={`/campaigns/${id}`} tabIndex={-1} aria-hidden="true">
                    {campaign.image ? (
                        <img src={campaign.image} alt={title} className="cc-img" />
                    ) : (
                        <div className="cc-img-placeholder" aria-hidden="true">
                            <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="#15803d" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                            </svg>
                        </div>
                    )}
                </Link>

                {/* Category badge — top left */}
                {campaign.category && (
                    <div className="cc-cat-badge">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M7 20h10" />
                            <path d="M10 20c5.5-2.5 8-6.4 8-12a8 8 0 0 0-8-8c0 5.6 2.5 9.5 8 12" />
                            <path d="M10 20c-4-2-6-5-6-9a6 6 0 0 1 6-6" />
                        </svg>
                        <span>{campaign.category}</span>
                    </div>
                )}

                {/* Tax badge — top right */}
                {campaign.hasTaxBenefit && (
                    <div className="cc-tax-badge">Tax Benefit</div>
                )}
            </div>

            {/* ── Body ── */}
            <div className="cc-body">

                {/* Title */}
                <h3 className="cc-title">
                    <Link to={`/campaigns/${id}`}>{title}</Link>
                </h3>

                {/* Inner Progress + Raised / Goal Box */}
                <div className="cc-stats-box">
                    <div className="cc-progress-track">
                        <div
                            className="cc-progress-fill"
                            style={{ width: `${Math.max(percentage, 2)}%` }}
                        />
                    </div>

                    <div className="cc-amounts-row">
                        <div className="cc-amount-col">
                            <span className="cc-amount-label">RAISED</span>
                            <span className="cc-amount-value cc-amount-value--raised">
                                {formatExactCurrency(raisedAmount)}
                            </span>
                        </div>
                        <div className="cc-amount-col cc-amount-col--right">
                            <span className="cc-amount-label">GOAL</span>
                            <span className="cc-amount-value">
                                {formatExactCurrency(targetAmount)}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Footer: funded % + Donate Now */}
                <div className="cc-footer-row">
                    <span className="cc-funded-label">{percentage}% Funded</span>
                    <Link to={`/campaigns/${id}`} className="cc-donate-btn">
                        <span>Donate Now</span>
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <line x1="5" y1="12" x2="19" y2="12" />
                            <polyline points="12 5 19 12 12 19" />
                        </svg>
                    </Link>
                </div>

            </div>
        </article>
    );
}
