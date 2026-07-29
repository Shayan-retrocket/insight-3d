"use client";

import { useReducedMotion } from "@/components/use-reduced-motion";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Hand,
  MapPin,
  Move3D,
} from "lucide-react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import {
  startTransition,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

const JourneyImageSequence = dynamic(
  () =>
    import("@/components/journey-image-sequence").then(
      (module) => module.JourneyImageSequence,
    ),
  { ssr: false },
);

const chapters = [
  {
    number: "01",
    rail: "Arrival",
    eyebrow: "Esentepe ridge · 35.342° N",
    title: "See the life inside.",
    text: "A continuous passage through Aster House—from the first line of water to the quietest room.",
  },
  {
    number: "02",
    rail: "Waterline",
    eyebrow: "The approach · 18:42",
    title: "Follow the horizon.",
    text: "Scroll becomes distance. Stone, water and glass draw you toward the open threshold.",
  },
  {
    number: "03",
    rail: "Residences",
    eyebrow: "Selected residences · 03",
    title: "Three distinct ways to arrive.",
    text: "A small collection chosen for spatial clarity, honest materials and a strong relationship to place.",
  },
  {
    number: "04",
    rail: "Threshold",
    eyebrow: "The threshold · 42 mm",
    title: "Outside becomes inside.",
    text: "The frame narrows, sound softens and the architecture gives the landscape a new edge.",
  },
  {
    number: "05",
    rail: "District",
    eyebrow: "North coast · Cyprus",
    title: "Close enough. Quiet enough.",
    text: "A coastal ridge above Esentepe, with the sea to the north and the Kyrenia range behind.",
  },
  {
    number: "06",
    rail: "Gesture",
    eyebrow: "Gesture villa · private by design",
    title: "Enter with two fingers.",
    text: "Spread to move into the villa. Pinch to move out. The camera never opens until you choose hand control.",
  },
  {
    number: "07",
    rail: "Inside",
    eyebrow: "Living room · sea elevation",
    title: "Stay with the view.",
    text: "The journey ends where the conversation begins. Ask for the complete private study of Aster House.",
  },
] as const;

const featuredHomes = [
  {
    name: "Aster House",
    place: "Esentepe",
    meta: "4 beds · 520 m²",
    href: "/residences/aster-house",
  },
  {
    name: "Olive Line",
    place: "Bellapais",
    meta: "3 beds · 286 m²",
    href: "/residences",
  },
  {
    name: "Solace Penthouse",
    place: "Limassol",
    meta: "3 beds · 248 m²",
    href: "/residences",
  },
] as const;

export function HomeJourney() {
  const root = useRef<HTMLElement>(null);
  const progressRef = useRef(0);
  const [chapter, setChapter] = useState(0);
  const reducedMotion = useReducedMotion();

  const updateChapter = useCallback((value: number) => {
    const next = Math.min(
      chapters.length - 1,
      Math.floor(value * chapters.length),
    );
    startTransition(() => {
      setChapter((current) => (current === next ? current : next));
    });
  }, []);

  const updateVisual = useCallback(
    (element: HTMLElement, value: number) => {
      progressRef.current = value;
      element.style.setProperty("--journey-progress", value.toFixed(5));
      element.style.setProperty(
        "--journey-cue-opacity",
        String(Math.max(0, 1 - value * 11)),
      );
      updateChapter(value);
    },
    [updateChapter],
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
            onUpdate: (self) => updateVisual(element, self.progress),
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
      top: element.offsetTop + travel * (index / (chapters.length - 1)),
      behavior: reducedMotion ? "auto" : "smooth",
    });
  };

  return (
    <section
      className={`journey-story ${reducedMotion ? "is-reduced" : ""}`}
      ref={root}
      aria-label="A scroll-controlled journey through Aster House"
      style={
        {
          "--journey-chapters": chapters.length,
        } as React.CSSProperties
      }
    >
      <div className="journey-stage">
        <div className="journey-poster" aria-hidden="true">
          <Image
            src="/properties/aster-house.webp"
            alt=""
            fill
            priority
            sizes="100vw"
            unoptimized
          />
        </div>

        {!reducedMotion ? (
          <div className="journey-canvas-shell" aria-hidden="true">
            <JourneyImageSequence progressRef={progressRef} />
          </div>
        ) : null}

        <div className="journey-grade" aria-hidden="true" />
        <div className="journey-frame" aria-hidden="true" />

        <div className="journey-coordinate" aria-hidden="true">
          <span>35°20&apos;31&quot;N</span>
          <span>33°34&apos;24&quot;E</span>
          <span className="journey-coordinate-state">
            {chapters[chapter].rail}
          </span>
        </div>

        <div className="journey-materials" aria-hidden="true">
          <span className="journey-material journey-material-stone">
            <i />
            Limestone
          </span>
          <span className="journey-material journey-material-glass">
            <i />
            Low-iron glass
          </span>
          <span className="journey-material journey-material-oak">
            <i />
            Smoked oak
          </span>
        </div>

        {chapter < chapters.length - 1 ? (
          <button
            className="journey-skip"
            type="button"
            onClick={() => goToChapter(chapters.length - 1)}
          >
            Skip to inside <ArrowRight size={14} />
          </button>
        ) : null}

        <nav className="journey-rail" aria-label="Villa journey chapters">
          <p>
            Passage <span>{String(chapter + 1).padStart(2, "0")}</span> / 07
          </p>
          <div className="journey-rail-line" aria-hidden="true">
            <span />
          </div>
          {chapters.map((item, index) => (
            <button
              type="button"
              key={item.rail}
              className={chapter === index ? "is-active" : ""}
              onClick={() => goToChapter(index)}
              aria-label={`Go to ${item.rail}`}
              aria-current={chapter === index ? "step" : undefined}
            >
              <span>{String(index + 1).padStart(2, "0")}</span>
              {item.rail}
            </button>
          ))}
        </nav>
      </div>

      <div className="journey-copy">
        <article className="journey-chapter journey-chapter-arrival">
          <div className="journey-chapter-card journey-hero-copy">
            <p className="eyebrow">
              <span>{chapters[0].number}</span> {chapters[0].eyebrow}
            </p>
            <h1>{chapters[0].title}</h1>
            <p>{chapters[0].text}</p>
            <div className="hero-actions">
              <button
                className="button primary"
                type="button"
                onClick={() => goToChapter(1)}
              >
                Begin the passage <ArrowDown size={17} />
              </button>
              <Link className="button ghost" href="/residences">
                View residences
              </Link>
            </div>
          </div>
          <div className="journey-scroll-cue" aria-hidden="true">
            <span>Scroll to move through the house</span>
            <ArrowDown size={18} />
          </div>
        </article>

        <article className="journey-chapter journey-chapter-waterline">
          <div className="journey-chapter-card journey-spatial-card">
            <p className="eyebrow">
              <span>{chapters[1].number}</span> {chapters[1].eyebrow}
            </p>
            <h2>{chapters[1].title}</h2>
            <p>{chapters[1].text}</p>
            <dl className="journey-specs">
              <div>
                <dt>Interior</dt>
                <dd>520 m²</dd>
              </div>
              <div>
                <dt>Bedrooms</dt>
                <dd>04</dd>
              </div>
              <div>
                <dt>Guide</dt>
                <dd>€3.85m</dd>
              </div>
            </dl>
          </div>
        </article>

        <article
          className="journey-chapter journey-chapter-residences"
          id="selected-residences"
        >
          <div className="journey-chapter-card journey-residence-panel">
            <div className="journey-panel-heading">
              <div>
                <p className="eyebrow">
                  <span>{chapters[2].number}</span> {chapters[2].eyebrow}
                </p>
                <h2>{chapters[2].title}</h2>
              </div>
              <p>{chapters[2].text}</p>
            </div>
            <div className="journey-residence-list">
              {featuredHomes.map((home, index) => (
                <Link href={home.href} key={home.name}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <strong>{home.name}</strong>
                  <small>{home.place}</small>
                  <em>{home.meta}</em>
                  <ArrowUpRight size={17} />
                </Link>
              ))}
            </div>
          </div>
        </article>

        <article className="journey-chapter journey-chapter-threshold">
          <div className="journey-chapter-card journey-spatial-card">
            <p className="eyebrow">
              <span>{chapters[3].number}</span> {chapters[3].eyebrow}
            </p>
            <h2>{chapters[3].title}</h2>
            <p>{chapters[3].text}</p>
            <div className="journey-detail-line" aria-label="Material details">
              <span>Travertine</span>
              <span>Bronzed aluminium</span>
              <span>Low-iron glass</span>
            </div>
          </div>
        </article>

        <article className="journey-chapter journey-chapter-district">
          <div className="journey-chapter-card journey-location-card">
            <div className="journey-map-mark" aria-hidden="true">
              <MapPin size={22} strokeWidth={1.35} />
              <span />
            </div>
            <p className="eyebrow">
              <span>{chapters[4].number}</span> {chapters[4].eyebrow}
            </p>
            <h2>{chapters[4].title}</h2>
            <p>{chapters[4].text}</p>
            <div className="journey-location-grid">
              <span>
                <strong>06 min</strong>
                beach
              </span>
              <span>
                <strong>18 min</strong>
                golf
              </span>
              <span>
                <strong>34 min</strong>
                Kyrenia
              </span>
            </div>
            <Link className="text-link light" href="/districts">
              Read the district <ArrowUpRight size={17} />
            </Link>
          </div>
        </article>

        <article className="journey-chapter journey-chapter-gesture">
          <div className="journey-chapter-card journey-gesture-card">
            <div className="journey-gesture-icon" aria-hidden="true">
              <Hand size={32} strokeWidth={1.15} />
              <span />
            </div>
            <p className="eyebrow">
              <span>{chapters[5].number}</span> {chapters[5].eyebrow}
            </p>
            <h2>{chapters[5].title}</h2>
            <p>{chapters[5].text}</p>
            <div className="journey-gesture-instruction">
              <Move3D size={18} />
              No camera starts on this page
            </div>
            <Link className="button primary" href="/villa">
              Open Gesture villa <ArrowUpRight size={17} />
            </Link>
          </div>
        </article>

        <article className="journey-chapter journey-chapter-inside">
          <div className="journey-chapter-card journey-final-card">
            <p className="eyebrow">
              <span>{chapters[6].number}</span> {chapters[6].eyebrow}
            </p>
            <h2>{chapters[6].title}</h2>
            <p>{chapters[6].text}</p>
            <blockquote>
              “Insight showed us how morning would feel—not only how the rooms
              would look.”
            </blockquote>
            <div className="hero-actions">
              <Link className="button primary" href="/contact">
                Begin a conversation <ArrowUpRight size={17} />
              </Link>
              <Link
                className="text-link light"
                href="/residences/aster-house"
              >
                Aster House study <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        </article>
      </div>

      <p className="sr-only" aria-live="polite">
        Chapter {chapter + 1} of {chapters.length}: {chapters[chapter].rail}.{" "}
        {chapters[chapter].text}
      </p>
    </section>
  );
}
