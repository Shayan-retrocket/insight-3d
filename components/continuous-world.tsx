"use client";

import { useReducedMotion } from "@/components/use-reduced-motion";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

const routePhotography: Record<string, string> = {
  "aster-house": "/properties/aster-house.webp",
  "solace-penthouse": "/properties/solace-penthouse.webp",
  "courtyard-seven": "/properties/courtyard-seven.webp",
  "tidal-house": "/properties/tidal-house.webp",
  "olive-line": "/properties/olive-line.webp",
  "vale-residences": "/properties/vale-residences.webp",
};

function photographyForPath(pathname: string) {
  const residence = Object.entries(routePhotography).find(([slug]) =>
    pathname.includes(slug),
  );
  if (residence) return residence[1];
  if (pathname.startsWith("/studio")) return "/properties/insight-studio.webp";
  if (pathname.startsWith("/districts")) return "/properties/tidal-house.webp";
  if (pathname.startsWith("/contact")) {
    return "/properties/courtyard-seven.webp";
  }
  return "/properties/aster-house.webp";
}

function updateDepthSections() {
  const viewport = Math.max(window.innerHeight, 1);
  const sections = document.querySelectorAll<HTMLElement>(
    "[data-depth-section]",
  );

  sections.forEach((section) => {
    const bounds = section.getBoundingClientRect();
    const raw = (viewport - bounds.top) / (viewport + bounds.height);
    const progress = Math.min(1, Math.max(0, raw));
    const centered = progress - 0.5;

    section.style.setProperty("--depth-progress", progress.toFixed(4));
    section.style.setProperty("--depth-y", `${(-centered * 34).toFixed(2)}px`);
    section.style.setProperty(
      "--depth-tilt",
      `${(centered * -1.8).toFixed(3)}deg`,
    );
    section.style.setProperty(
      "--depth-scale",
      `${(0.992 + Math.sin(progress * Math.PI) * 0.008).toFixed(4)}`,
    );
  });
}

export function ContinuousWorld() {
  const pathname = usePathname();
  const reducedMotion = useReducedMotion();
  const imageSrc = photographyForPath(pathname);

  useEffect(() => {
    if (pathname === "/") return undefined;

    let frame = 0;

    const update = () => {
      const travel = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1,
      );
      const progress = Math.min(1, Math.max(0, window.scrollY / travel));
      document.documentElement.style.setProperty(
        "--world-progress",
        progress.toFixed(4),
      );
      document.documentElement.style.setProperty(
        "--world-x",
        reducedMotion ? "0%" : `${(-progress * 3.5).toFixed(3)}%`,
      );
      document.documentElement.style.setProperty(
        "--world-y",
        reducedMotion ? "0%" : `${(-progress * 2.2).toFixed(3)}%`,
      );
      document.documentElement.style.setProperty(
        "--world-scale",
        reducedMotion ? "1.08" : (1.08 + progress * 0.07).toFixed(4),
      );
      if (!reducedMotion) updateDepthSections();
      frame = 0;
    };

    const requestUpdate = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);

    return () => {
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
      cancelAnimationFrame(frame);
    };
  }, [pathname, reducedMotion]);

  if (pathname === "/") return null;

  return (
    <div className="continuous-world" aria-hidden="true">
      <div className="continuous-world-fallback" />
      <div className="continuous-world-photo">
        <Image
          src={imageSrc}
          alt=""
          fill
          sizes="100vw"
          unoptimized
        />
      </div>
      <div className="continuous-world-material" />
      <div className="continuous-world-atmosphere" />
    </div>
  );
}
