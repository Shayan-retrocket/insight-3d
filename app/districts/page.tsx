import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, Clock3, Compass, MapPin } from "lucide-react";

export const metadata: Metadata = {
  title: "Districts",
  description:
    "Explore the fictional Cyprus districts and neighbourhood rhythms behind the Insight residence collection.",
};

const districts = [
  {
    number: "01",
    name: "North Coast",
    subtitle: "Mountain shade. Mediterranean horizon.",
    coordinates: "35.342° N · 33.574° E",
    description:
      "A slower edge of the island where limestone ridges fall into clear water. Days begin with mountain shade and end in a long western glow.",
    travel: ["Kyrenia · 28 min", "Ercan Airport · 38 min", "Sea trail · 3 min"],
    residences: "Aster House · Olive Line",
    color: "#789b94",
  },
  {
    number: "02",
    name: "Limassol",
    subtitle: "Port grain. New coastal energy.",
    coordinates: "34.707° N · 33.023° E",
    description:
      "The island’s most cosmopolitan shoreline, best when experienced on foot—from the old port workshops to the quieter eastern beaches.",
    travel: ["Old Port · 6 min", "Marina · 4 min", "Larnaca Airport · 42 min"],
    residences: "Solace Penthouse",
    color: "#aa8d67",
  },
  {
    number: "03",
    name: "Paphos",
    subtitle: "Rock, archaeology and winter light.",
    coordinates: "34.775° N · 32.424° E",
    description:
      "A west-facing landscape of cliff paths, old stone villages and the kind of low winter sun architects draw for.",
    travel: ["Harbour · 12 min", "Airport · 24 min", "Cliff path · 1 min"],
    residences: "Tidal House",
    color: "#6f8791",
  },
];

export default function DistrictsPage() {
  return (
    <div className="inner-page districts-page">
      <header
        className="districts-hero depth-section"
        data-depth-section
      >
        <div className="districts-orbit" aria-hidden="true">
          <span className="district-ring ring-a" />
          <span className="district-ring ring-b" />
          <span className="district-ring ring-c" />
          <span className="district-landmass" />
          <MapPin className="district-pin pin-a" />
          <MapPin className="district-pin pin-b" />
          <MapPin className="district-pin pin-c" />
        </div>
        <div className="districts-hero-copy">
          <p className="eyebrow">The living map · Cyprus</p>
          <h1>
            Choose your
            <br />
            rhythm first.
          </h1>
          <p>
            A home makes more sense when you understand the morning around it,
            the walk to water and the way a place changes after dark.
          </p>
          <a className="text-link light" href="#district-list">
            Read the districts <ArrowDown size={18} />
          </a>
        </div>
        <div className="districts-scale" aria-hidden="true">
          <span>30 KM</span>
          <i />
          <span>N 35°</span>
        </div>
      </header>

      <section
        className="district-list section-shell depth-section"
        id="district-list"
        data-depth-section
      >
        {districts.map((district) => (
          <article
            className="district-card"
            key={district.name}
            style={{ "--district-color": district.color } as React.CSSProperties}
          >
            <div className="district-number">{district.number}</div>
            <div className="district-copy">
              <p className="eyebrow">{district.coordinates}</p>
              <h2>{district.name}</h2>
              <h3>{district.subtitle}</h3>
              <p>{district.description}</p>
            </div>
            <div className="district-facts">
              <p className="eyebrow">
                <Clock3 size={15} /> From the front door
              </p>
              {district.travel.map((item) => (
                <span key={item}>{item}</span>
              ))}
              <p className="eyebrow district-homes">
                <Compass size={15} /> In the collection
              </p>
              <strong>{district.residences}</strong>
            </div>
            <div className="district-depth" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
          </article>
        ))}
      </section>

      <section
        className="district-cta section-shell depth-section"
        data-depth-section
      >
        <p className="eyebrow">Still deciding?</p>
        <h2>Tell us how you want an ordinary Tuesday to feel.</h2>
        <p>
          We will translate that into a place, a neighbourhood and a shortlist
          worth travelling for.
        </p>
        <Link className="button primary" href="/contact">
          Start with the life <ArrowUpRight size={18} />
        </Link>
      </section>
    </div>
  );
}
