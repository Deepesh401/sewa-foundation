import { Link } from "react-router-dom";
import "./Footer.css";

export default function Footer() {
    return (
        <footer
            className="footer-wrap"
            id="contact"
            style={{
                backgroundImage: "url('/images/Sewaam Foundation Compassion Collage.png')",
                backgroundSize: "cover",
                backgroundPosition: "center top",
            }}
        >
            <div className="footer-inner">

                {/* Brand Column */}
                <div className="footer-col brand-col">
                    <Link to="/" className="footer-logo-link">
                        <img
                            src="/images/sewaam_foundation_logo_dark_text_transparent.png"
                            alt="Sewaam Foundation"
                            className="footer-logo-img"
                            onError={(e) => { e.target.onerror = null; e.target.src = "/images/sewaam_foundation_logo_dark_text_transparent.png"; }}
                        />
                    </Link>
                    <p className="footer-brand-desc">
                        Sewaam Foundation is dedicated to empowering vulnerable communities, feeding elders and hungry families, rescuing animals, and educating children across India.
                    </p>

                    {/* Social links */}
                    <div className="footer-socials">
                        {/* Facebook */}
                        <a href="https://www.facebook.com/sewaamfoundation" target="_blank" rel="noopener noreferrer" className="footer-social-icon footer-social-icon--fb" aria-label="Facebook">
                            <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
                                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
                            </svg>
                        </a>
                        {/* LinkedIn */}
                        <a href="https://www.linkedin.com/company/sewaamfoundation" target="_blank" rel="noopener noreferrer" className="footer-social-icon footer-social-icon--li" aria-label="LinkedIn">
                            <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
                                <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/>
                                <rect x="2" y="9" width="4" height="12"/>
                                <circle cx="4" cy="4" r="2"/>
                            </svg>
                        </a>
                        {/* X (Twitter) */}
                        <a href="https://www.x.com/sewaamfoundation" target="_blank" rel="noopener noreferrer" className="footer-social-icon footer-social-icon--x" aria-label="X (Twitter)">
                            <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
                                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L2.0 2.25h6.955l4.265 5.633L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77z"/>
                            </svg>
                        </a>
                        {/* Instagram */}
                        <a href="https://www.instagram.com/sewaamfoundation/" target="_blank" rel="noopener noreferrer" className="footer-social-icon footer-social-icon--ig" aria-label="Instagram">
                            <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
                                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" fill="none" stroke="currentColor" strokeWidth="2"/>
                                <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2"/>
                                <circle cx="17.5" cy="6.5" r="1" fill="currentColor"/>
                            </svg>
                        </a>
                        {/* YouTube */}
                        <a href="https://www.youtube.com/@Sewaamfoundation" target="_blank" rel="noopener noreferrer" className="footer-social-icon footer-social-icon--yt" aria-label="YouTube">
                            <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
                                <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.5 31.5 0 0 0 0 12a31.5 31.5 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.5 31.5 0 0 0 24 12a31.5 31.5 0 0 0-.5-5.8zM9.75 15.5v-7l6.25 3.5-6.25 3.5z"/>
                            </svg>
                        </a>
                    </div>
                </div>

                {/* Quick Links Column */}
                <div className="footer-col">
                    <h4 className="footer-heading">Quick Links</h4>
                    <ul className="footer-links-list">
                        <li><Link to="/">Home</Link></li>
                        <li><Link to="/campaigns">Featured Campaigns</Link></li>
                        <li><Link to="/blog">Blog &amp; Stories</Link></li>
                        <li><a href="/#about">About Our Mission</a></li>
                        <li><a href="/#needs">Essential Needs</a></li>
                        <li><Link to="/campaigns">Donate Now</Link></li>
                    </ul>
                </div>

                {/* Initiatives Column */}
                <div className="footer-col">
                    <h4 className="footer-heading">Our Initiatives</h4>
                    <ul className="footer-links-list">
                        <li><span>Meals for Elders & Hungry</span></li>
                        <li><span>Stray Animal Rescue & Care</span></li>
                        <li><span>Child Education Support</span></li>
                        <li><span>Disaster Relief & Healthcare</span></li>
                    </ul>
                </div>

                {/* Contact Column */}
                <div className="footer-col contact-col">
                    <h4 className="footer-heading">Get in Touch</h4>
                    <p className="footer-contact-item">
                        <span className="footer-contact-icon">📍</span>
                        73 Ganesh Ganj, Bada Ganpati, Indore.
                    </p>
                    <p className="footer-contact-item">
                        <span className="footer-contact-icon">✉️</span>
                        Support@Sewaam.Com
                    </p>
                    <p className="footer-contact-item">
                        <span className="footer-contact-icon">📞</span>
                        +91 96445 15186
                    </p>

                    <Link to="/campaigns" className="footer-donate-pill">
                        Donate Now →
                    </Link>
                </div>
            </div>

            {/* Bottom bar — payment icons + copyright */}
            <div className="footer-bottom-bar">
                <div className="footer-bottom-inner">
                    <span>© {new Date().getFullYear()} Sewaam Foundation. All rights reserved.</span>

                    {/* Payment methods */}
                    <div className="footer-payments">
                        <span className="footer-payments-label">We accept</span>

                        {/* UPI */}
                        <div className="footer-pay-chip" title="UPI" style={{ background: "white", padding: "5px 12px", borderRadius: "6px", display: "flex", alignItems: "center", gap: "10px", height: "32px" }}>
                            {/* UPI Text */}
                            <svg viewBox="0 0 70 30" width="45" height="20" xmlns="http://www.w3.org/2000/svg">
                                <text x="0" y="22" fontSize="20" fontWeight="900" fill="#737373" fontFamily="Arial, Helvetica, sans-serif" letterSpacing="1.5">UPI</text>
                            </svg>
                            
                            {/* Official UPI Arrow Icon */}
                            <svg viewBox="0 0 32 32" width="20" height="20" xmlns="http://www.w3.org/2000/svg">
                                {/* Orange Triangle */}
                                <path d="M 4 2 L 4 30 L 18 16 Z" fill="#FF6B00"/>
                                {/* Green Triangle */}
                                <path d="M 14 8 L 14 24 L 28 16 Z" fill="#0D9B4A"/>
                            </svg>
                        </div>

                        {/* Visa */}
                        <div className="footer-pay-chip" title="Visa">
                            <svg viewBox="0 0 48 16" width="42" height="16">
                                <text x="0" y="14" fontSize="14" fontWeight="900" fill="#1a1f71" fontFamily="Arial" letterSpacing="-0.5">VISA</text>
                            </svg>
                        </div>

                        {/* Mastercard */}
                        <div className="footer-pay-chip footer-pay-chip--mc" title="Mastercard">
                            <svg viewBox="0 0 38 24" width="38" height="24">
                                <circle cx="14" cy="12" r="10" fill="#eb001b"/>
                                <circle cx="24" cy="12" r="10" fill="#f79e1b"/>
                                <path d="M19 5.3a10 10 0 0 1 0 13.4A10 10 0 0 1 19 5.3z" fill="#ff5f00"/>
                            </svg>
                        </div>

                        {/* RuPay */}
                        <div className="footer-pay-chip" title="RuPay">
                            <svg viewBox="0 0 60 20" width="46" height="20">
                                <text x="0" y="15" fontSize="13" fontWeight="800" fill="#016938" fontFamily="Arial">Ru</text>
                                <text x="20" y="15" fontSize="13" fontWeight="800" fill="#e8692a" fontFamily="Arial">Pay</text>
                            </svg>
                        </div>

                        {/* Net Banking */}
                        <div className="footer-pay-chip" title="Net Banking" style={{ fontSize: "10px", fontWeight: 700, color: "#444", padding: "3px 7px" }}>
                            Net Banking
                        </div>
                    </div>

                    <span className="footer-slogan">Kindness Feeds Lives.</span>
                </div>
            </div>
        </footer>
    );
}
