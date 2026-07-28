import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowDown, ArrowLeft, ArrowUpRight } from "lucide-react";
import { ArchitecturePoster } from "@/components/architecture-poster";
import { ResidenceModel } from "@/components/residence-model";
import { getResidence, residences } from "@/data/residences";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return residences.map((residence) => ({ slug: residence.slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const residence = getResidence(slug);
  if (!residence) return {};
  return {
    title: residence.name,
    description: `${residence.summary} Explore this fictional ${residence.type.toLowerCase()} by Insight.`,
  };
}

export default async function ResidenceDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const residence = getResidence(slug);
  if (!residence) notFound();
  const currentIndex = residences.indexOf(residence);
  const nextResidence = residences[(currentIndex + 1) % residences.length];

  return (
    <article className="residence-detail">
      <header className="residence-detail-hero">
        <ArchitecturePoster
          palette={residence.palette}
          imageSrc={residence.image}
          eager
          label={`Photorealistic architectural view of ${residence.name}`}
        />
        <div className="detail-hero-scrim" />
        <Link className="detail-back" href="/residences">
          <ArrowLeft size={17} /> All residences
        </Link>
        <div className="detail-hero-copy">
          <p className="eyebrow">
            {residence.type} · {residence.region}
          </p>
          <h1>{residence.name}</h1>
          <p>{residence.summary}</p>
        </div>
        <a className="detail-scroll" href="#overview">
          Overview <ArrowDown size={18} />
        </a>
      </header>

      <section
        className="detail-overview section-shell depth-section"
        id="overview"
        data-depth-section
      >
        <dl className="detail-facts" aria-label="Property facts">
          <div>
            <dt>Price</dt>
            <dd>{residence.price}</dd>
          </div>
          <div>
            <dt>Bedrooms</dt>
            <dd>{residence.beds}</dd>
          </div>
          <div>
            <dt>Bathrooms</dt>
            <dd>{residence.baths}</dd>
          </div>
          <div>
            <dt>Interior</dt>
            <dd>{residence.area}</dd>
          </div>
          <div>
            <dt>Availability</dt>
            <dd>{residence.availability}</dd>
          </div>
        </dl>
        <div className="detail-statement">
          <p className="eyebrow">The idea</p>
          <h2>{residence.statement}</h2>
        </div>
      </section>

      <section
        className="model-section section-shell depth-section"
        data-depth-section
      >
        <ResidenceModel
          palette={residence.palette}
          residenceName={residence.name}
          imageSrc={residence.image}
        />
      </section>

      <section
        className="material-section section-shell depth-section"
        data-depth-section
      >
        <div className="section-heading split-heading">
          <div>
            <p className="eyebrow">Material &amp; living</p>
            <h2>Made to age well.</h2>
          </div>
          <p>
            A restrained palette lets texture, changing daylight and the
            landscape do the expressive work.
          </p>
        </div>
        <div className="material-grid">
          {residence.features.map((feature, index) => (
            <article
              key={feature}
              style={
                {
                  "--material-color":
                    residence.palette[index % residence.palette.length],
                  "--material-image": `url("${residence.image}")`,
                  "--material-position": [
                    "center 24%",
                    "center 46%",
                    "22% 72%",
                    "78% 68%",
                  ][index],
                } as React.CSSProperties
              }
            >
              <span>0{index + 1}</span>
              <div className="material-swatch" />
              <h3>{feature}</h3>
            </article>
          ))}
        </div>
      </section>

      <section className="next-residence depth-section" data-depth-section>
        <div>
          <p className="eyebrow">Next residence</p>
          <h2>{nextResidence.name}</h2>
          <p>{nextResidence.location}</p>
        </div>
        <Link href={`/residences/${nextResidence.slug}`}>
          Continue the collection <ArrowUpRight size={20} />
        </Link>
      </section>
    </article>
  );
}
