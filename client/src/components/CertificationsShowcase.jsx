import { useState, useEffect } from "react";
import "./CertificationsShowcase.css";

const CERT_GROUPS = [
    {
        id: "reg-darpan-pan",
        image: "/images/ngodarpan.png",
        label: "Registration, NGO Darpan & PAN",
        certs: ["Registration Certificate", "NGO Darpan", "PAN"],
    },
    {
        id: "tan-12a-80g",
        image: "/images/Tan12a80gcertificate.png",
        label: "TAN, 12A & 80G Tax Exemption",
        certs: ["TAN", "12A Certificate", "80G Certificate"],
    },
];

const TRUST_HIGHLIGHTS = [
    "Govt. Registered NGO",
    "NITI Aayog Darpan Listed",
    "12A Tax Exempt Status",
    "80G Donor Tax Benefit",
];

/**
 * Displays Sewaam Foundation's official certificate collages with verified badges and a fullscreen lightbox.
 */
export default function CertificationsShowcase({ variant = "mint" }) {
    const [selectedCert, setSelectedCert] = useState(null);

    useEffect(() => {
        if (!selectedCert) return;
        document.body.style.overflow = "hidden";
        const onKeyDown = (e) => {
            if (e.key === "Escape") setSelectedCert(null);
        };
        window.addEventListener("keydown", onKeyDown);
        return () => {
            window.removeEventListener("keydown", onKeyDown);
            document.body.style.overflow = "";
        };
    }, [selectedCert]);

    return (
        <section className={`about-certs-section about-certs-section--${variant}`}>
            <div className="about-certs-container">
                <div className="about-certs-header">
                    <div className="about-certs-badge">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <circle cx="12" cy="8" r="6" />
                            <path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11" />
                        </svg>
                        <span>Our Certifications &amp; Approvals</span>
                    </div>
                    <h2 className="about-certs-title">
                        Official Recognition &amp;
                        <br />
                        Government Certificates
                    </h2>
                    <p className="about-certs-subtitle">
                        Sewaam Foundation is legally registered, compliant, and verified for transparent donations and 80G tax exemption.
                    </p>
                </div>

                <div className="about-certs-grid">
                    {CERT_GROUPS.map((group) => (
                        <div key={group.id} className="about-certs-card">
                            <div className="about-certs-card-top">
                                {group.certs.map((certName) => (
                                    <span key={certName} className="about-certs-top-tag">{certName}</span>
                                ))}
                            </div>

                            <button
                                type="button"
                                className="about-certs-media-btn"
                                onClick={() => setSelectedCert(group)}
                                aria-label={`Inspect ${group.label}`}
                            >
                                <img
                                    src={group.image}
                                    alt={group.label}
                                    className="about-certs-img"
                                    loading="lazy"
                                />
                                <span className="about-certs-hover">
                                    <span className="about-certs-hover-pill">
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                            <circle cx="11" cy="11" r="8" />
                                            <line x1="21" y1="21" x2="16.65" y2="16.65" />
                                            <line x1="11" y1="8" x2="11" y2="14" />
                                            <line x1="8" y1="11" x2="14" y2="11" />
                                        </svg>
                                        <span>Inspect Document</span>
                                    </span>
                                </span>
                            </button>
                        </div>
                    ))}
                </div>

                <div className="about-certs-trust-strip">
                    {TRUST_HIGHLIGHTS.map((item) => (
                        <div key={item} className="about-certs-trust-pill">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <polyline points="20 6 9 17 4 12" />
                            </svg>
                            <span>{item}</span>
                        </div>
                    ))}
                </div>
            </div>

            {selectedCert && (
                <div
                    className="about-certs-lightbox"
                    role="dialog"
                    aria-modal="true"
                    aria-label={selectedCert.label}
                    onClick={() => setSelectedCert(null)}
                >
                    <div className="about-certs-dialog" onClick={(e) => e.stopPropagation()}>
                        <div className="about-certs-dialog-head">
                            <div>
                                <h3>{selectedCert.label}</h3>
                                <div className="about-certs-dialog-tags">
                                    {selectedCert.certs.map((tag) => (
                                        <span key={tag}>{tag}</span>
                                    ))}
                                </div>
                            </div>
                            <button
                                type="button"
                                className="about-certs-close"
                                onClick={() => setSelectedCert(null)}
                                aria-label="Close certificate preview"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="about-certs-dialog-body">
                            <img src={selectedCert.image} alt={selectedCert.label} />
                        </div>

                        <div className="about-certs-dialog-foot">
                            <a
                                href={selectedCert.image}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                Open in new tab ↗
                            </a>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}
