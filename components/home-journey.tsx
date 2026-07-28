"use client";

import { ArchitecturePoster } from "@/components/architecture-poster";
import { CanvasBoundary } from "@/components/canvas-boundary";
import { useReducedMotion } from "@/components/use-reduced-motion";
import { ArrowDown, ArrowUpRight, Pause, Play } from "lucide-react";
import Link from "next/link";
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

const HeroCanvas = lazy(() => import("@/components/hero-canvas"));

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
  const progress = useRef(0);
  const [chapter, setChapter] = useState(0);
  const [paused, setPaused] = useState(false);
  const [active, setActive] = useState(true);
  const reducedMotion = useReducedMotion();

  const updateChapter = useCallback((value: number) => {
    const next = Math.min(3, Math.floor(value * 4));
    setChapter((current) => (current === next ? current : next));
  }, []);

  useEffect(() => {
    const element = root.current;
    if (!element || reducedMotion) return;
    let disposed = false;
    let nativeCleanup: (() => void) | undefined;
    let gsapCleanup: (() => void) | undefined;

    const nativeProgress = () => {
      const bounds = element.getBoundingClientRect();
      const travel = Math.max(element.offsetHeight - window.innerHeight, 1);
      const value = Math.min(1, Math.max(0, -bounds.top / travel));
      progress.current = value;
      element.style.setProperty(
        "--story-photo-opacity",
        String(Math.max(0, 1 - value * 5.5)),
      );
      updateChapter(value);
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
              progress.current = self.progress;
              element.style.setProperty(
                "--story-photo-opacity",
                String(Math.max(0, 1 - self.progress * 5.5)),
              );
              updateChapter(self.progress);
            },
          });
          gsapCleanup = () => {
            trigger.kill();
            context.revert();
          };
        }, element);
      })
      .catch(enableNative);

    return () => {
      disposed = true;
      nativeCleanup?.();
      gsapCleanup?.();
    };
  }, [reducedMotion, updateChapter]);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => setActive(entry.isIntersecting),
      { rootMargin: "20% 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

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
        <div className="story-photo-poster">
          <ArchitecturePoster eager />
        </div>
        {!reducedMotion ? (
          <CanvasBoundary fallback={null}>
            <Suspense fallback={null}>
              <HeroCanvas
                progress={progress}
                paused={paused}
                active={active}
              />
            </Suspense>
          </CanvasBoundary>
        ) : null}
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
        {!reducedMotion ? (
          <button
            className="motion-toggle"
            type="button"
            onClick={() => setPaused((current) => !current)}
            aria-label={paused ? "Resume ambient motion" : "Pause ambient motion"}
          >
            {paused ? <Play size={15} /> : <Pause size={15} />}
            {paused ? "Resume" : "Pause"}
          </button>
        ) : null}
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
