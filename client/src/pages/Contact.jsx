import { useState } from "react";
import PageHeroBanner from "../components/PageHeroBanner";
import "./Contact.css";

export default function Contact() {
    const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
    const [sent, setSent] = useState(false);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = (e) => {
        e.preventDefault();
        // Opens WhatsApp with the message prefilled
        const text = encodeURIComponent(
            `Hi Sewaam Foundation!\n\nName: ${form.name}\nEmail: ${form.email}\nPhone: ${form.phone}\nMessage: ${form.message}`
        );
        window.open(`https://wa.me/919644515186?text=${text}`, "_blank");
        setSent(true);
        setForm({ name: "", email: "", phone: "", message: "" });
        setTimeout(() => setSent(false), 4000);
    };

    return (
        <div className="ct-page">
            {/* Hero */}
            <PageHeroBanner title="Contact Us" />

            {/* Main content */}
            <div className="ct-body">

                {/* ── Left: Contact info cards ── */}
                <div className="ct-info-col">

                    {/* WhatsApp */}
                    <a
                        href="https://wa.me/919644515186"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ct-info-card ct-info-card--wa"
                    >
                        <div className="ct-info-icon">
                            <svg viewBox="0 0 24 24" fill="currentColor" width="26" height="26">
                                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                            </svg>
                        </div>
                        <div className="ct-info-text">
                            <span className="ct-info-label">WHATSAPP US</span>
                            <span className="ct-info-value">+91 96445 15186</span>
                        </div>
                        <svg className="ct-info-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
                            <path d="M5 12h14M12 5l7 7-7 7"/>
                        </svg>
                    </a>

                    {/* Email */}
                    <a
                        href="mailto:Support@Sewaam.Com"
                        className="ct-info-card ct-info-card--email"
                    >
                        <div className="ct-info-icon">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="26" height="26">
                                <rect x="2" y="4" width="20" height="16" rx="2"/>
                                <path d="M22 7l-10 7L2 7"/>
                            </svg>
                        </div>
                        <div className="ct-info-text">
                            <span className="ct-info-label">OFFICIAL EMAIL</span>
                            <span className="ct-info-value">Support@Sewaam.Com</span>
                        </div>
                        <svg className="ct-info-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
                            <path d="M5 12h14M12 5l7 7-7 7"/>
                        </svg>
                    </a>

                    {/* Address */}
                    <div className="ct-info-card ct-info-card--addr">
                        <div className="ct-info-icon">
                            <svg viewBox="0 0 24 24" fill="currentColor" width="26" height="26">
                                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                            </svg>
                        </div>
                        <div className="ct-info-text">
                            <span className="ct-info-label">MAIN OFFICE</span>
                            <span className="ct-info-value">73 Ganesh Ganj, Bada Ganpati,<br/>Indore, Madhya Pradesh 452002</span>
                        </div>
                    </div>

                    {/* Social links */}
                    <div className="ct-socials">
                        <a href="https://www.facebook.com/sewaamfoundation" target="_blank" rel="noopener noreferrer" className="ct-social-btn" aria-label="Facebook">
                            <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
                                <path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/>
                            </svg>
                        </a>
                        <a href="https://twitter.com/sewaamfoundation" target="_blank" rel="noopener noreferrer" className="ct-social-btn" aria-label="X (Twitter)">
                            <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
                                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                            </svg>
                        </a>
                        <a href="https://www.instagram.com/sewaamfoundation/" target="_blank" rel="noopener noreferrer" className="ct-social-btn" aria-label="Instagram">
                            <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
                                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                            </svg>
                        </a>
                        <a href="https://www.youtube.com/@Sewaamfoundation" target="_blank" rel="noopener noreferrer" className="ct-social-btn" aria-label="YouTube">
                            <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
                                <path d="M23.5 6.2a3 3 0 00-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 00.5 6.2 31.5 31.5 0 000 12a31.5 31.5 0 00.5 5.8 3 3 0 002.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 002.1-2.1A31.5 31.5 0 0024 12a31.5 31.5 0 00-.5-5.8zM9.75 15.5v-7l6.25 3.5-6.25 3.5z"/>
                            </svg>
                        </a>
                    </div>
                </div>

                {/* ── Right: Contact form ── */}
                <div className="ct-form-col">
                    <div className="ct-form-card">
                        <h2 className="ct-form-title">Send Us a Message</h2>
                        <p className="ct-form-sub">Fill in the form and we'll get back to you within 24 hours.</p>

                        {sent && (
                            <div className="ct-success-banner">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="20" height="20">
                                    <polyline points="20 6 9 17 4 12"/>
                                </svg>
                                Message sent! We'll reply soon.
                            </div>
                        )}

                        <form className="ct-form" onSubmit={handleSubmit}>
                            <div className="ct-field-row">
                                <div className="ct-field">
                                    <label className="ct-label">Your Name</label>
                                    <input
                                        type="text"
                                        name="name"
                                        className="ct-input"
                                        placeholder="Ramesh Kumar"
                                        value={form.name}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                <div className="ct-field">
                                    <label className="ct-label">Email Address</label>
                                    <input
                                        type="email"
                                        name="email"
                                        className="ct-input"
                                        placeholder="you@example.com"
                                        value={form.email}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="ct-field">
                                <label className="ct-label">Phone Number</label>
                                <input
                                    type="tel"
                                    name="phone"
                                    className="ct-input"
                                    placeholder="+91 98765 43210"
                                    value={form.phone}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="ct-field">
                                <label className="ct-label">Your Message</label>
                                <textarea
                                    name="message"
                                    className="ct-textarea"
                                    placeholder="How can we help you?"
                                    rows={5}
                                    value={form.message}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <button type="submit" className="ct-submit-btn">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18">
                                    <line x1="22" y1="2" x2="11" y2="13"/>
                                    <polygon points="22 2 15 22 11 13 2 9 22 2"/>
                                </svg>
                                Send via WhatsApp
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}

