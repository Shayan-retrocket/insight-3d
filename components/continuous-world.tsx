"use client";

import { CanvasBoundary } from "@/components/canvas-boundary";
import { useReducedMotion } from "@/components/use-reduced-motion";
import { usePathname } from "next/navigation";
import {
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
} from "react";

const ContinuousWorldCanvas = lazy(
  () => import("@/components/continuous-world-canvas"),
);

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
  const progress = useRef(0);
  const [active, setActive] = useState(true);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    let frame = 0;

    const update = () => {
      const travel = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1,
      );
      progress.current = Math.min(1, Math.max(0, window.scrollY / travel));
      document.documentElement.style.setProperty(
        "--world-progress",
        progress.current.toFixed(4),
      );
      if (!reducedMotion) updateDepthSections();
      frame = 0;
    };

    const requestUpdate = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    const onVisibility = () => setActive(!document.hidden);

    update();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
      document.removeEventListener("visibilitychange", onVisibility);
      cancelAnimationFrame(frame);
    };
  }, [pathname, reducedMotion]);

  return (
    <div className="continuous-world" aria-hidden="true">
      <div className="continuous-world-fallback" />
      <CanvasBoundary fallback={null}>
        <Suspense fallback={null}>
          <ContinuousWorldCanvas
            active={active}
            pathname={pathname}
            progress={progress}
            reducedMotion={reducedMotion}
          />
        </Suspense>
      </CanvasBoundary>
      <div className="continuous-world-atmosphere" />
    </div>
  );
}
