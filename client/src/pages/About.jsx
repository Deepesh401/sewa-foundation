import { useState } from "react";
import CtaBanner from "../components/CtaBanner";
import PageHeroBanner from "../components/PageHeroBanner";
import "./About.css";

const MISSION_HIGHLIGHTS = [
    "Successfully Funded Over 3,265+ Projects For The Underprivileged.",
    "We Empower Every Child With The Life-Changing Gift Of Education.",
    "We Help Companies Develop Powerful Corporate Social Responsibility (CSR) Impact.",
    "Committed To Providing Nutritious Meals And Healthcare To Poor Communities.",
];

export default function About() {
    const [openFAQ, setOpenFAQ] = useState(0);

    const faqs = [
        {
            question: "What is Sewaam Foundation?",
            answer: "Sewaam Foundation is dedicated to creating positive change by supporting people, animals, and communities in need. Through our initiatives, we work to provide essential resources, promote education, care for animals, support elderly people, and help families facing difficult circumstances."
        },
        {
            question: "How do I know my donation is being used properly?",
            answer: "We aim to maintain transparency and accountability in every donation. Contributions are directed toward the intended campaign or initiative, and we strive to share updates, activity reports, and information about the impact of our work with our supporters."
        },
        {
            question: "What causes can I support?",
            answer: "You can support a range of causes, including children's education, food and nutrition, animal rescue and welfare, elderly care, support for underprivileged families, disaster relief, and community development. Explore our active campaigns to choose a cause that matters to you."
        },
        {
            question: "What is monthly giving, and why does it matter?",
            answer: "Monthly giving allows you to contribute a fixed amount regularly to a cause you care about. Recurring donations can help us plan activities, provide consistent support, and respond more effectively to ongoing community needs. Please check the available recurring donation options before subscribing."
        },
        {
            question: "Can I support more than one cause?",
            answer: "Absolutely! You can contribute to multiple campaigns according to your interests and budget. Each campaign supports a different need, so you can choose where you would like your contribution to make a difference."
        },
        {
            question: "How else can I contribute besides donating?",
            answer: "There are many ways to help beyond financial contributions. You can volunteer your time, participate in our activities, donate useful supplies, spread awareness about our campaigns, or explore partnerships with us. Every act of support can help strengthen our community initiatives."
        },
        {
            question: "Can I volunteer with Sewaam Foundation?",
            answer: "Yes! If you want to make a difference, you can express your interest through our Volunteer page. You may be able to assist with community outreach, food distribution, educational activities, animal care, and other initiatives, depending on current requirements."
        },
        {
            question: "Can I donate food, clothes, books, or other supplies?",
            answer: "Yes, depending on the needs of our ongoing initiatives, useful supplies such as food, clothing, school books, stationery, and essential items may be accepted. Please contact our team before arranging a donation so we can confirm the items required and the delivery process."
        },
        {
            question: "Will I receive confirmation after making a donation?",
            answer: "Donation confirmation depends on the payment method and the available donation system. Please retain your payment receipt or transaction reference. If you do not receive confirmation, contact our support team with the relevant transaction details."
        },
        {
            question: "Can I donate on behalf of someone else?",
            answer: "Yes, you can make a donation in honour of a friend, family member, or loved one. Where available, you may include their name or a dedication while making your contribution."
        },
        {
            question: "How can I stay updated about Sewaam Foundation's activities?",
            answer: "You can follow our website and official social media channels for campaign announcements, volunteer activities, community initiatives, and updates about our work."
        },
        {
            question: "How can I contact Sewaam Foundation for more information?",
            answer: "You can reach out through the Contact Us page on our website. Share your question or concern along with your contact details, and our team can guide you regarding donations, volunteering, campaigns, and partnerships."
        }
    ];

    return (
        <div className="about-page">

            {/* ── Hero Banner ── */}
            <PageHeroBanner title="About Us" />

            {/* ── Helping Each Other ── */}
            <section className="about-mission-section">
                <div className="about-container about-mission-grid">
                    {/* Left Column */}
                    <div className="about-ms-left">
                        <div className="about-ms-eyebrow">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d="M12 10.5c-1.6-2-5-1.7-5 1.3 0 2.5 5 5.2 5 5.2s5-2.7 5-5.2c0-3-3.4-3.3-5-1.3z" />
                                <path d="M4 17l3.5-2.5h4.5c1 0 1.8.8 1.8 1.8H11" />
                                <path d="M4 20h10.5l4.5-2.8a1.5 1.5 0 0 0-1.6-2.5L13.8 17" />
                            </svg>
                            <span>Start Donating Poor People</span>
                        </div>

                        <h2 className="about-ms-title">
                            Helping Each Other Can Make The{" "}
                            <span className="about-ms-gold">World</span> Better.
                        </h2>

                        <p className="about-ms-lead">
                            At Sewaam, we believe that every small act of kindness creates a ripple of change. Volunteering with us offers opportunities to develop new skills and gain valuable experience, including leadership, communication, and project management, all while serving humanity.
                        </p>

                        <div className="about-ms-features">
                            <div className="about-ms-feature">
                                <div className="about-ms-feature-icon" aria-hidden="true">
                                    <span className="about-ms-icon-blob" />
                                    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                                        <circle cx="12" cy="8" r="3.5" />
                                        <path d="M6 19v-2.5a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3V19" />
                                        <path d="M3 14v5M21 14v5" />
                                    </svg>
                                </div>
                                <div>
                                    <h3>Start Helping Them</h3>
                                    <p>
                                        Raising awareness about the charity&apos;s mission and encouraging people to join our ground-level activities.
                                    </p>
                                </div>
                            </div>

                            <div className="about-ms-feature">
                                <div className="about-ms-feature-icon" aria-hidden="true">
                                    <span className="about-ms-icon-blob" />
                                    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                                        <path d="M9.5 11.5l2 2 3.5-3.5" />
                                    </svg>
                                </div>
                                <div>
                                    <h3>Make Donations</h3>
                                    <p>
                                        Your contributions directly fund our food, education, and healthcare programs for those who need it most.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <ul className="about-ms-checklist">
                            {MISSION_HIGHLIGHTS.map((point) => (
                                <li key={point}>
                                    <span className="about-ms-check" aria-hidden="true">
                                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
                                            <polyline points="20 6 9 17 4 12" />
                                        </svg>
                                    </span>
                                    <span>{point}</span>
                                </li>
                            ))}
                        </ul>

                        <svg className="about-ms-heart-watermark" viewBox="0 0 64 60" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
                            <path d="M32 54S6 37 6 19C6 10 13 4 21 4c5 0 9 2.5 11 6.5C34 6.5 38 4 43 4c8 0 15 6 15 15 0 18-26 35-26 35z" />
                        </svg>
                    </div>

                    {/* Right Column: Single Feature Image */}
                    <div className="about-ms-right">
                        <div className="about-single-image-wrap">
                            <img
                                src="/images/Joyful Community Meal Distribution.png"
                                alt="Sewaam Foundation volunteers serving meals to the community"
                                className="about-single-image"
                            />
                            <span className="about-single-image-accent" aria-hidden="true" />
                        </div>
                    </div>
                </div>
            </section>

            {/* ── FAQ Section ── */}
            <section className="about-faq-section">
                <div className="about-container">
                    <h2 className="about-faq-title">
                        Frequently <span className="about-faq-title--highlight">Asked Questions</span>
                    </h2>

                    <div className="about-faq-list">
                        {faqs.map((faq, index) => (
                            <div
                                key={index}
                                className={`about-faq-item ${openFAQ === index ? 'about-faq-item--open' : ''}`}
                            >
                                <button
                                    className="about-faq-question"
                                    onClick={() => setOpenFAQ(openFAQ === index ? -1 : index)}
                                >
                                    <span>{faq.question}</span>
                                    <svg
                                        className="about-faq-icon"
                                        width="24"
                                        height="24"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                    >
                                        <path
                                            d="M19 9L12 16L5 9"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    </svg>
                                </button>
                                <div className="about-faq-answer">
                                    <p>{faq.answer}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── CTA ── */}
            <CtaBanner />

        </div>
    );
}