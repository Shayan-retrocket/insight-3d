"use client";

import { ResidenceCard } from "@/components/residence-card";
import type { Residence } from "@/data/residences";
import { SlidersHorizontal } from "lucide-react";
import { useMemo, useState } from "react";

const filters = ["All", "Villa", "Apartment", "Penthouse"] as const;

export function ResidenceFilters({ residences }: { residences: Residence[] }) {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const filtered = useMemo(
    () =>
      filter === "All"
        ? residences
        : residences.filter((residence) => residence.type === filter),
    [filter, residences],
  );

  return (
    <div className="residence-browser">
      <div className="filter-row">
        <div className="filter-label">
          <SlidersHorizontal size={17} />
          Filter by type
        </div>
        <div className="filter-chips" role="group" aria-label="Filter residences">
          {filters.map((item) => (
            <button
              type="button"
              key={item}
              className={filter === item ? "is-active" : ""}
              aria-pressed={filter === item}
              onClick={() => setFilter(item)}
            >
              {item}
            </button>
          ))}
        </div>
        <p aria-live="polite">{filtered.length} residences</p>
      </div>
      <div className="residence-grid">
        {filtered.map((residence, index) => (
          <ResidenceCard
            key={residence.slug}
            residence={residence}
            index={residences.indexOf(residence)}
            featured={index === 0 && filter === "All"}
          />
        ))}
      </div>
    </div>
  );
}
