import "./PageHeroBanner.css";

/**
 * Shared full-width collage hero banner with centered page title.
 */
export default function PageHeroBanner({
    title,
    backgroundImage = "/images/gallery-hero-collage.jpg",
}) {
    return (
        <section
            className="page-hero-banner"
            style={{ backgroundImage: `url('${backgroundImage}')` }}
        >
            <div className="page-hero-overlay" />
            <div className="page-hero-content">
                <h1 className="page-hero-title">{title}</h1>
            </div>
        </section>
    );
}
