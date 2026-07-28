import type { Metadata } from "next";
import { HomeJourney } from "@/components/home-journey";
import { LivingMap } from "@/components/living-map";
import { ResidenceCard } from "@/components/residence-card";
import { ArchitecturePoster } from "@/components/architecture-poster";
import { residences } from "@/data/residences";
import { ArrowRight, ArrowUpRight, Hand, Move3D } from "lucide-react";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Architecture you can enter",
  description:
    "Insight curates architect-led homes across Cyprus and lets you cross the threshold before you arrive.",
};

export default function Home() {
  return (
    <>
      <HomeJourney />

      <section
        className="collection-section section-shell depth-section"
        data-depth-section
      >
        <div className="section-heading split-heading">
          <div>
            <p className="eyebrow">02 · Selected residences</p>
            <h2>
              Six homes.
              <br />
              No repeats.
            </h2>
          </div>
          <div>
            <p>
              We look for homes with a clear architectural idea—places where
              material, light and landscape already belong together.
            </p>
            <Link className="text-link" href="/residences">
              View the full collection <ArrowUpRight size={18} />
            </Link>
          </div>
        </div>
        <div className="home-collection-grid">
          {residences.slice(0, 3).map((residence, index) => (
            <ResidenceCard
              residence={residence}
              index={index}
              featured={index === 0}
              key={residence.slug}
            />
          ))}
        </div>
      </section>

      <LivingMap />

      <section
        className="proof-section section-shell depth-section"
        data-depth-section
      >
        <div className="proof-intro">
          <p className="eyebrow">04 · Curation, not inventory</p>
          <h2>Fewer places. Deeper understanding.</h2>
          <p>
            We study how a home faces the sun, how it meets the street and how
            it will feel after the photographs stop being new.
          </p>
        </div>
        <div className="proof-grid" aria-label="Insight concept metrics">
          <article>
            <strong>31</strong>
            <p>homes studied this season</p>
          </article>
          <article>
            <strong>09</strong>
            <p>neighbourhoods walked weekly</p>
          </article>
          <article>
            <strong>94%</strong>
            <p>referral introductions</p>
          </article>
        </div>
        <p className="data-note">
          Concept data created for this demonstration.
        </p>
      </section>

      <section
        className="gesture-invitation depth-section"
        data-depth-section
      >
        <div className="gesture-invitation-visual">
          <ArchitecturePoster
            palette={["#d7cbb7", "#617f79", "#101513"]}
            label="Aster House gesture experience preview"
          />
          <div className="gesture-orbit orbit-one" aria-hidden="true" />
          <div className="gesture-orbit orbit-two" aria-hidden="true" />
          <div className="gesture-cursor" aria-hidden="true">
            <Hand size={28} strokeWidth={1.35} />
          </div>
          <div className="gesture-mini-instruction">
            <Move3D size={18} />
            Spread two fingers to enter
          </div>
        </div>
        <div className="gesture-invitation-copy">
          <p className="eyebrow">05 · A touchless threshold</p>
          <h2>
            Move through a home
            <br />
            without touching the screen.
          </h2>
          <p>
            Enter the full-screen villa, then choose hand control. Your camera
            stays off until you ask, and every frame is processed on your
            device.
          </p>
          <Link className="button primary dark" href="/villa">
            Try the gesture villa <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      <section
        className="testimonial-section section-shell depth-section"
        data-depth-section
      >
        <p className="eyebrow">06 · One introduction</p>
        <blockquote>
          “Insight did not sell us square metres. They showed us how morning
          would feel.”
        </blockquote>
        <p>Elina &amp; Marc · London → Cyprus · fictional clients</p>
      </section>
    </>
  );
}
