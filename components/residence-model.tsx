"use client";

import { ArchitecturePoster } from "@/components/architecture-poster";
import { CanvasBoundary } from "@/components/canvas-boundary";
import { useReducedMotion } from "@/components/use-reduced-motion";
import { Layers3, Minus, Plus } from "lucide-react";
import { lazy, Suspense, useState } from "react";

const ResidenceModelCanvas = lazy(
  () => import("@/components/residence-model-canvas"),
);

const floorNames = ["Garden", "Living", "Private", "Roof"];

export function ResidenceModel({
  palette,
  residenceName,
  imageSrc,
}: {
  palette: [string, string, string];
  residenceName: string;
  imageSrc: string;
}) {
  const [selectedFloor, setSelectedFloor] = useState(1);
  const [expanded, setExpanded] = useState(true);
  const reducedMotion = useReducedMotion();

  return (
    <div className="residence-model">
      <div className="model-stage">
        <ArchitecturePoster compact palette={palette} imageSrc={imageSrc} />
        <CanvasBoundary
          fallback={
            <ArchitecturePoster
              compact
              palette={palette}
              imageSrc={imageSrc}
              label={`Architectural model of ${residenceName}`}
            />
          }
        >
          <Suspense fallback={null}>
            <ResidenceModelCanvas
              selectedFloor={selectedFloor}
              expanded={expanded}
              palette={palette}
              reducedMotion={reducedMotion}
            />
          </Suspense>
        </CanvasBoundary>
        <p className="model-caption">
          {reducedMotion
            ? "Choose a floor below"
            : "Drag your pointer to inspect · choose a floor below"}
        </p>
      </div>
      <div className="model-controls">
        <div>
          <p className="eyebrow">Spatial model</p>
          <h2>Understand the layers.</h2>
        </div>
        <button
          type="button"
          className="model-expand"
          aria-pressed={expanded}
          onClick={() => setExpanded((current) => !current)}
        >
          <Layers3 size={17} />
          {expanded ? "Assemble floors" : "Separate floors"}
          {expanded ? <Minus size={15} /> : <Plus size={15} />}
        </button>
        <div className="floor-tabs" role="group" aria-label="Choose a floor">
          {floorNames.map((floor, index) => (
            <button
              type="button"
              key={floor}
              className={selectedFloor === index ? "is-active" : ""}
              aria-pressed={selectedFloor === index}
              onClick={() => setSelectedFloor(index)}
            >
              <span>0{index + 1}</span>
              {floor}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
