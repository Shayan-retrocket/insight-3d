import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-invitation">
        <p className="eyebrow">Private introductions</p>
        <h2>
          Find the place that
          <br />
          already feels like yours.
        </h2>
        <Link className="text-link light" href="/contact">
          Begin a conversation <ArrowUpRight size={19} />
        </Link>
      </div>
      <div className="footer-grid">
        <Link className="wordmark footer-wordmark" href="/">
          <span className="wordmark-mark" aria-hidden="true">
            I/
          </span>
          <span>INSIGHT</span>
        </Link>
        <div>
          <p className="footer-label">Explore</p>
          <Link href="/residences">Residences</Link>
          <Link href="/districts">Districts</Link>
          <Link href="/villa">Gesture villa</Link>
        </div>
        <div>
          <p className="footer-label">Visit</p>
          <p>18 Seafront Lane</p>
          <p>Limassol 3042</p>
          <p>Cyprus · concept address</p>
        </div>
        <div>
          <p className="footer-label">Contact</p>
          <a href="mailto:hello@insight.estate">hello@insight.estate</a>
          <a href="tel:+35725555018">+357 25 555 018</a>
        </div>
      </div>
      <div className="footer-base">
        <p>© {new Date().getFullYear()} Insight Estates</p>
        <p>Concept experience · all listings are fictional</p>
        <Link href="/privacy">Privacy &amp; accessibility</Link>
      </div>
    </footer>
  );
}
