import PageHeroBanner from "../components/PageHeroBanner";
import CertificationsShowcase from "../components/CertificationsShowcase";
import CtaBanner from "../components/CtaBanner";
import "./Certifications.css";

export default function Certifications() {
    return (
        <div className="cert-page">
            <PageHeroBanner title="Our Certifications" />
            <CertificationsShowcase variant="mint" />
            <CtaBanner />
        </div>
    );
}
