import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Eye, ScanSearch, SunMedium } from "lucide-react";

export const metadata: Metadata = {
  title: "Studio",
  description:
    "Meet the fictional curation studio and point of view behind Insight Estates.",
};

export default function StudioPage() {
  return (
    <div className="inner-page studio-page">
      <header
        className="studio-hero section-shell depth-section"
        data-depth-section
      >
        <p className="eyebrow">Insight studio · An independent point of view</p>
        <h1>
          We find homes by
          <br />
          reading between the plans.
        </h1>
        <div className="studio-intro">
          <p>
            Insight began with a simple frustration: property search had become
            very good at counting rooms and strangely bad at describing life.
          </p>
          <p>
            So we built a quieter way to look—architecture first, local
            knowledge always, technology only when it helps you see more.
          </p>
        </div>
      </header>

      <section
        className="founder-section depth-section"
        data-depth-section
      >
        <div
          className="founder-portrait"
          role="img"
          aria-label="Insight studio worktable with architectural model and material samples"
        >
          <Image
            src="/properties/insight-studio.webp"
            alt=""
            fill
            sizes="(max-width: 1080px) 100vw, 50vw"
            priority
            unoptimized
          />
          <div className="founder-image-depth" aria-hidden="true" />
        </div>
        <div className="founder-copy">
          <p className="eyebrow">Founder &amp; property curator</p>
          <h2>Shayan A.</h2>
          <blockquote>
            “I started Insight to make finding a home feel less like filtering
            inventory and more like understanding a future life.”
          </blockquote>
          <p>
            Based between the city and the coast, Shayan brings together
            architecture, spatial storytelling and hands-on property research.
            This profile and all site listings are fictional concept content.
          </p>
        </div>
      </section>

      <section
        className="principles-section section-shell depth-section"
        data-depth-section
      >
        <div className="section-heading split-heading">
          <div>
            <p className="eyebrow">Our lens</p>
            <h2>Three things we refuse to fake.</h2>
          </div>
          <p>
            A beautiful image earns attention. A useful understanding earns
            trust.
          </p>
        </div>
        <div className="principles-grid">
          <article>
            <Eye size={28} strokeWidth={1.3} />
            <span>01</span>
            <h3>The actual view</h3>
            <p>
              We show context, neighbouring scale and the unedited relationship
              between a home and its landscape.
            </p>
          </article>
          <article>
            <SunMedium size={28} strokeWidth={1.3} />
            <span>02</span>
            <h3>The changing light</h3>
            <p>
              Morning, noon and evening matter. Orientation is experienced, not
              buried in a PDF.
            </p>
          </article>
          <article>
            <ScanSearch size={28} strokeWidth={1.3} />
            <span>03</span>
            <h3>The hard questions</h3>
            <p>
              Planning, build quality, maintenance and resale are part of the
              design conversation from the start.
            </p>
          </article>
        </div>
      </section>

      <section className="studio-cta depth-section" data-depth-section>
        <p className="eyebrow">A considered introduction</p>
        <h2>Your next place deserves more than a search result.</h2>
        <Link className="button primary dark" href="/contact">
          Meet Insight <ArrowUpRight size={18} />
        </Link>
      </section>
    </div>
  );
}
