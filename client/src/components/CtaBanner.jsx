import { Link } from "react-router-dom";
import "./CtaBanner.css";

/**
 * Full-width orange call-to-action banner linking to campaigns and Instagram.
 */
export default function CtaBanner() {
    return (
        <section className="cta-banner-section">
            <div className="cta-banner-container cta-banner-inner">
                <div>
                    <h2>Ready to Make a Difference?</h2>
                    <p>Join thousands of donors who are changing lives every day.</p>
                </div>
                <div className="cta-banner-btns">
                    <Link to="/campaigns" className="cta-banner-btn cta-banner-btn--primary">
                        Donate Now →
                    </Link>
                    <a
                        href="https://www.instagram.com/sewaamfoundation/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="cta-banner-btn cta-banner-btn--outline"
                    >
                        Follow Us
                    </a>
                </div>
            </div>
        </section>
    );
}
