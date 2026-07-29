"use client";

import { ArchitecturePoster } from "@/components/architecture-poster";
import { Maximize2, Minimize2 } from "lucide-react";
import { useState } from "react";

const perspectives = [
  {
    name: "Wide",
    scale: 1.02,
    x: "0%",
    y: "0%",
  },
  {
    name: "Arrival",
    scale: 1.12,
    x: "-2.5%",
    y: "0.5%",
  },
  {
    name: "Material",
    scale: 1.24,
    x: "3.5%",
    y: "-1.5%",
  },
  {
    name: "Horizon",
    scale: 1.14,
    x: "-4%",
    y: "1%",
  },
] as const;

export function ResidenceModel({
  palette,
  residenceName,
  imageSrc,
}: {
  palette: [string, string, string];
  residenceName: string;
  imageSrc: string;
}) {
  const [selectedPerspective, setSelectedPerspective] = useState(0);
  const [closer, setCloser] = useState(false);
  const perspective = perspectives[selectedPerspective];

  return (
    <div className="residence-model">
      <div className="model-stage">
        <div
          className="model-photo-view"
          data-closer={closer}
          style={
            {
              "--model-photo-scale": perspective.scale,
              "--model-photo-x": perspective.x,
              "--model-photo-y": perspective.y,
            } as React.CSSProperties
          }
        >
          <ArchitecturePoster
            compact
            palette={palette}
            imageSrc={imageSrc}
            label={`Photographic architectural study of ${residenceName}`}
          />
        </div>
        <div className="model-photo-glass" aria-hidden="true" />
        <p className="model-caption">
          Real property photography · select a perspective
        </p>
      </div>
      <div className="model-controls">
        <div>
          <p className="eyebrow">Photographic study</p>
          <h2>Read the architecture.</h2>
        </div>
        <button
          type="button"
          className="model-expand"
          aria-pressed={closer}
          onClick={() => setCloser((current) => !current)}
        >
          {closer ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
          {closer ? "Return to full frame" : "Move closer"}
        </button>
        <div
          className="floor-tabs"
          role="group"
          aria-label="Choose a photographic perspective"
        >
          {perspectives.map((item, index) => (
            <button
              type="button"
              key={item.name}
              className={selectedPerspective === index ? "is-active" : ""}
              aria-pressed={selectedPerspective === index}
              onClick={() => setSelectedPerspective(index)}
            >
              <span>0{index + 1}</span>
              {item.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
