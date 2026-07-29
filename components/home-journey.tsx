"use client";

import { useReducedMotion } from "@/components/use-reduced-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

const storyFrames = [
  {
    src: "/properties/aster-house.webp",
    className: "story-photo-wide",
  },
  {
    src: "/properties/aster-house-approach-v2.webp",
    className: "story-photo-approach",
  },
  {
    src: "/properties/aster-house-threshold-v2.webp",
    className: "story-photo-threshold",
  },
  {
    src: "/properties/villa-interior.webp",
    className: "story-photo-inside",
  },
] as const;

const chapters = [
  {
    number: "01",
    rail: "Outside",
    eyebrow: "Esentepe Ridge · 35.342° N",
    title: "See the life inside.",
    text: "Insight curates architect-led homes, then lets you cross the threshold before you arrive.",
  },
  {
    number: "02",
    rail: "Approach",
    eyebrow: "The approach",
    title: "Distance becomes detail.",
    text: "Scroll closer. The horizon lowers, limestone catches the morning, and a house becomes a place you can feel.",
  },
  {
    number: "03",
    rail: "Threshold",
    eyebrow: "The threshold",
    title: "Architecture opens.",
    text: "The façade parts to reveal light, honest material and rooms shaped around the way a day moves.",
  },
  {
    number: "04",
    rail: "Inside",
    eyebrow: "Aster House · Living court",
    title: "Now imagine staying.",
    text: "Inside, the view is quieter. The sea remains. Everything unnecessary falls away.",
  },
];

export function HomeJourney() {
  const root = useRef<HTMLElement>(null);
  const [chapter, setChapter] = useState(0);
  const reducedMotion = useReducedMotion();

  const updateChapter = useCallback((value: number) => {
    const next = Math.min(3, Math.floor(value * 4));
    setChapter((current) => (current === next ? current : next));
  }, []);

  const updateVisual = useCallback(
    (element: HTMLElement, value: number) => {
      const activeChapter = Math.min(3, Math.floor(value * 4));
      const smoothstep = (start: number, end: number) => {
        const linear = Math.min(1, Math.max(0, (value - start) / (end - start)));
        return linear * linear * (3 - 2 * linear);
      };

      const frameOpacity = reducedMotion
        ? [
            1,
            activeChapter >= 1 ? 1 : 0,
            activeChapter >= 2 ? 1 : 0,
            activeChapter >= 3 ? 1 : 0,
          ]
        : [
            1,
            smoothstep(0.08, 0.3),
            smoothstep(0.31, 0.55),
            smoothstep(0.56, 0.76),
          ];

      frameOpacity.forEach((opacity, index) => {
        element.style.setProperty(
          `--story-frame-${index}`,
          opacity.toFixed(4),
        );
      });
      element.style.setProperty(
        "--story-media-scale",
        reducedMotion ? "1.02" : (1.02 + value * 0.065).toFixed(4),
      );
      element.style.setProperty(
        "--story-media-x",
        reducedMotion ? "0%" : `${(-value * 1.6).toFixed(3)}%`,
      );
      element.style.setProperty(
        "--story-media-y",
        reducedMotion ? "0%" : `${(-value * 0.45).toFixed(3)}%`,
      );
      element.style.setProperty(
        "--story-cue-opacity",
        String(Math.max(0, 1 - value * 8)),
      );
      updateChapter(value);
    },
    [reducedMotion, updateChapter],
  );

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    let disposed = false;
    let nativeCleanup: (() => void) | undefined;
    let gsapCleanup: (() => void) | undefined;

    const nativeProgress = () => {
      const bounds = element.getBoundingClientRect();
      const travel = Math.max(element.offsetHeight - window.innerHeight, 1);
      const value = Math.min(1, Math.max(0, -bounds.top / travel));
      updateVisual(element, value);
    };

    const enableNative = () => {
      let frame = 0;
      const onScroll = () => {
        if (frame) return;
        frame = requestAnimationFrame(() => {
          nativeProgress();
          frame = 0;
        });
      };
      nativeProgress();
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll);
      nativeCleanup = () => {
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onScroll);
        cancelAnimationFrame(frame);
      };
    };

    Promise.all([import("gsap"), import("gsap/ScrollTrigger")])
      .then(([gsapModule, triggerModule]) => {
        if (disposed) return;
        const gsap = gsapModule.gsap;
        const ScrollTrigger = triggerModule.ScrollTrigger;
        gsap.registerPlugin(ScrollTrigger);
        const context = gsap.context(() => {
          const trigger = ScrollTrigger.create({
            trigger: element,
            start: "top top",
            end: "bottom bottom",
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              updateVisual(element, self.progress);
            },
          });
          gsapCleanup = () => {
            trigger.kill();
            context.revert();
          };
        }, element);
      })
      .catch(() => {
        if (!disposed) enableNative();
      });

    return () => {
      disposed = true;
      nativeCleanup?.();
      gsapCleanup?.();
    };
  }, [updateVisual]);

  const goToChapter = (index: number) => {
    const element = root.current;
    if (!element) return;
    const travel = Math.max(element.offsetHeight - window.innerHeight, 0);
    window.scrollTo({
      top: element.offsetTop + travel * (index / 3),
      behavior: reducedMotion ? "auto" : "smooth",
    });
  };

  return (
    <section
      className={`home-story ${reducedMotion ? "is-reduced" : ""}`}
      ref={root}
      aria-label="A scroll journey through Aster House"
    >
      <div className="story-stage">
        <div className="story-photo-sequence" aria-hidden="true">
          {storyFrames.map((frame, index) => (
            <div
              className={`story-photo-frame ${frame.className}`}
              key={frame.src}
              style={
                {
                  "--story-frame-opacity": `var(--story-frame-${index})`,
                } as React.CSSProperties
              }
            >
              <Image
                src={frame.src}
                alt=""
                fill
                sizes="100vw"
                priority={index === 0}
                unoptimized
              />
            </div>
          ))}
          <div className="story-photo-reflection" />
        </div>
        <div className="story-vignette" aria-hidden="true" />
        <div className="story-coordinate" aria-hidden="true">
          <span>35°20&apos;31&quot;N</span>
          <span>33°34&apos;24&quot;E</span>
        </div>
        <div className="depth-rail" aria-label="Journey chapters">
          <p>Depth / 04</p>
          <div className="depth-line">
            <span style={{ transform: `scaleY(${(chapter + 1) / 4})` }} />
          </div>
          {chapters.map((item, index) => (
            <button
              type="button"
              key={item.rail}
              className={chapter === index ? "is-active" : ""}
              onClick={() => goToChapter(index)}
              aria-label={`Go to ${item.rail} chapter`}
            >
              <span>0{index + 1}</span>
              {item.rail}
            </button>
          ))}
        </div>
      </div>

      <div className="story-copy">
        {chapters.map((item, index) => (
          <article
            className={`story-chapter story-chapter-${index + 1}`}
            key={item.number}
            id={`story-chapter-${index + 1}`}
          >
            <div className="story-chapter-card">
              <p className="eyebrow">
                <span>{item.number}</span> {item.eyebrow}
              </p>
              {index === 0 ? <h1>{item.title}</h1> : <h2>{item.title}</h2>}
              <p>{item.text}</p>
              {index === 0 ? (
                <div className="hero-actions">
                  <Link className="button primary" href="/villa">
                    Enter Aster House <ArrowUpRight size={18} />
                  </Link>
                  <Link className="button ghost" href="/residences">
                    View residences
                  </Link>
                </div>
              ) : null}
              {index === 3 ? (
                <Link className="text-link light" href="/residences/aster-house">
                  Explore the residence <ArrowUpRight size={18} />
                </Link>
              ) : null}
            </div>
            {index === 0 ? (
              <div className="scroll-cue" aria-hidden="true">
                <span>Scroll to approach</span>
                <ArrowDown size={18} />
              </div>
            ) : null}
          </article>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        Chapter {chapter + 1} of 4: {chapters[chapter].rail}.{" "}
        {chapters[chapter].text}
      </p>
    </section>
  );
}
