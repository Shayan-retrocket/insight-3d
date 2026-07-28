"use client";

import { MapPin } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const districts = [
  {
    name: "North Coast",
    coordinates: "35.342° N · 33.574° E",
    note: "Mountain shade in the morning. Open Mediterranean light by noon.",
    stat: "4 curated homes",
  },
  {
    name: "Limassol",
    coordinates: "34.707° N · 33.023° E",
    note: "A walkable edge between old port grain and a new coastal rhythm.",
    stat: "3 private releases",
  },
  {
    name: "Paphos",
    coordinates: "34.775° N · 32.424° E",
    note: "Cliff paths, low winter sun and architecture carved into rock.",
    stat: "2 coastal houses",
  },
];

export function LivingMap() {
  const root = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    let frame = 0;
    const update = () => {
      const bounds = element.getBoundingClientRect();
      const travel = Math.max(element.offsetHeight - window.innerHeight, 1);
      const value = Math.min(1, Math.max(0, -bounds.top / travel));
      progress.current = value;
      element.style.setProperty("--map-progress", String(value));
      const next = Math.min(2, Math.floor(value * 3));
      setActive((current) => (current === next ? current : next));
      frame = 0;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section className="living-map" ref={root}>
      <div className="map-stage" aria-hidden="true">
        <div className="map-field">
          <span className="contour contour-a" />
          <span className="contour contour-b" />
          <span className="contour contour-c" />
          <span className="map-coastline" />
          {districts.map((district, index) => (
            <span
              className={`map-pin map-pin-${index + 1} ${
                active === index ? "is-active" : ""
              }`}
              key={district.name}
            >
              <MapPin size={24} />
              <i>{district.name}</i>
            </span>
          ))}
        </div>
        <div className="map-noise" />
      </div>
      <div className="map-intro">
        <p className="eyebrow">03 · The living map</p>
        <h2>
          Place is more
          <br />
          than a pin.
        </h2>
      </div>
      <div className="map-chapters">
        {districts.map((district, index) => (
          <article key={district.name}>
            <span>0{index + 1}</span>
            <p className="eyebrow">{district.coordinates}</p>
            <h3>{district.name}</h3>
            <p>{district.note}</p>
            <strong>{district.stat}</strong>
          </article>
        ))}
      </div>
    </section>
  );
}
