import { ArchitecturePoster } from "@/components/architecture-poster";
import type { Residence } from "@/data/residences";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

export function ResidenceCard({
  residence,
  index,
  featured = false,
}: {
  residence: Residence;
  index: number;
  featured?: boolean;
}) {
  return (
    <article
      className={`residence-card ${featured ? "is-featured" : ""}`}
      style={{ "--card-index": index } as React.CSSProperties}
    >
      <Link
        className="residence-visual"
        href={`/residences/${residence.slug}`}
        aria-label={`Explore ${residence.name}`}
      >
        <ArchitecturePoster
          compact
          palette={residence.palette}
          imageSrc={residence.image}
          eager={index < 2}
          label={`Photorealistic architectural view of ${residence.name}`}
        />
        <span className="residence-index">0{index + 1}</span>
        <span className="residence-status">{residence.availability}</span>
        <span className="residence-arrow" aria-hidden="true">
          <ArrowUpRight size={18} />
        </span>
      </Link>
      <div className="residence-card-copy">
        <div>
          <p>{residence.location}</p>
          <h3>
            <Link href={`/residences/${residence.slug}`}>{residence.name}</Link>
          </h3>
        </div>
        <div className="residence-facts">
          <span>{residence.price}</span>
          <span>{residence.beds} beds</span>
          <span>{residence.area}</span>
        </div>
      </div>
    </article>
  );
}
