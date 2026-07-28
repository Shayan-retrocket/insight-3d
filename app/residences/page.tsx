import type { Metadata } from "next";
import { ResidenceFilters } from "@/components/residence-filters";
import { residences } from "@/data/residences";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Residences",
  description:
    "Explore Insight's fictional collection of architect-led villas, apartments and penthouses across Cyprus.",
};

export default function ResidencesPage() {
  return (
    <div className="inner-page residences-page">
      <header
        className="editorial-hero section-shell depth-section"
        data-depth-section
      >
        <p className="eyebrow">The 2027 collection · 06 homes</p>
        <div className="editorial-hero-grid">
          <h1>
            Homes with
            <br />
            something to say.
          </h1>
          <div>
            <p>
              We select for light, proportion, material truth and a meaningful
              relationship to place—not for the size of the listing.
            </p>
            <a className="text-link" href="#collection">
              Browse the collection <ArrowDown size={18} />
            </a>
          </div>
        </div>
        <div className="hero-rule">
          <span>Cyprus · Mediterranean</span>
          <span>Private introductions</span>
        </div>
      </header>

      <section
        className="residences-browser-section section-shell depth-section"
        id="collection"
        data-depth-section
      >
        <h2 className="sr-only">Residence collection</h2>
        <ResidenceFilters residences={residences} />
      </section>

      <section className="buying-approach depth-section" data-depth-section>
        <div className="section-shell">
          <p className="eyebrow">How we work</p>
          <div className="approach-grid">
            <article>
              <span>01</span>
              <h2>Listen first</h2>
              <p>
                We begin with the life you want, not a filter form or a
                preselected development.
              </p>
            </article>
            <article>
              <span>02</span>
              <h2>Read the place</h2>
              <p>
                We test orientation, access, planning, construction and the
                everyday rhythm around each home.
              </p>
            </article>
            <article>
              <span>03</span>
              <h2>Open the door</h2>
              <p>
                Shortlists stay short. Viewings are private, informed and
                paced around real decisions.
              </p>
            </article>
          </div>
          <Link className="button primary" href="/contact">
            Tell us what you are looking for <ArrowUpRight size={18} />
          </Link>
        </div>
      </section>
    </div>
  );
}
