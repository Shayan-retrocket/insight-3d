"use client";

import { ArchitecturePoster } from "@/components/architecture-poster";
import { CanvasBoundary } from "@/components/canvas-boundary";
import { useReducedMotion } from "@/components/use-reduced-motion";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Hand,
  Move3D,
} from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  startTransition,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { teamMembers } from "@/data/team";
import { VILLA_STORY_CHAPTERS, chapterIndexAt } from "@/lib/villa-story";
import styles from "./home-experience.module.css";

const VillaWorldCanvas = dynamic(
  () =>
    import("@/components/experience/villa-world-canvas").then(
      (module) => module.VillaWorldCanvas,
    ),
  {
    ssr: false,
  },
);

const STORY_LENGTH = VILLA_STORY_CHAPTERS.length;

type SceneLoadPhase =
  | "module"
  | "assets"
  | "warming"
  | "ready"
  | "fallback";

type SceneLoadState = {
  phase: SceneLoadPhase;
  loaded: number;
  total: number;
  progress: number;
};

const INITIAL_SCENE_LOAD: SceneLoadState = {
  phase: "module",
  loaded: 0,
  total: 0,
  progress: 0,
};

export function HomeExperience() {
  const rootRef = useRef<HTMLElement>(null);
  const progressRef = useRef(0);
  const canvasInvalidateRef = useRef<(() => void) | null>(null);
  const activeChapterRef = useRef(0);
  const sectionVisibleRef = useRef(true);
  const [activeChapter, setActiveChapter] = useState(0);
  const [canvasReady, setCanvasReady] = useState(false);
  const [mountCanvas, setMountCanvas] = useState(false);
  const [showLoader, setShowLoader] = useState(false);
  const [sceneLoad, setSceneLoad] =
    useState<SceneLoadState>(INITIAL_SCENE_LOAD);
  const [isVisible, setIsVisible] = useState(true);
  const reducedMotion = useReducedMotion();
  const handleCanvasReady = useCallback(() => {
    setCanvasReady(true);
    setShowLoader(false);
    setSceneLoad((current) => ({
      ...current,
      phase: "ready",
      progress: 100,
    }));
  }, []);
  const handleLoadPhase = useCallback(
    (phase: Extract<SceneLoadPhase, "assets" | "warming">) => {
      setSceneLoad((current) =>
        current.phase === phase ? current : { ...current, phase },
      );
    },
    [],
  );
  const handleLoadProgress = useCallback(
    (loaded: number, total: number, progress: number) => {
      setSceneLoad((current) => {
        if (current.phase === "ready" || current.phase === "fallback") {
          return current;
        }
        return {
          phase: current.phase === "warming" ? "warming" : "assets",
          loaded,
          total,
          progress,
        };
      });
    },
    [],
  );
  const handleCanvasFailure = useCallback(() => {
    canvasInvalidateRef.current = null;
    setCanvasReady(false);
    setMountCanvas(false);
    setSceneLoad((current) => ({ ...current, phase: "fallback" }));
    setShowLoader(true);
  }, []);

  const writeProgress = useCallback((value: number) => {
    const root = rootRef.current;
    if (!root) return;

    const clamped = Math.min(1, Math.max(0, value));
    progressRef.current = clamped;
    root.style.setProperty("--story-progress", clamped.toFixed(5));
    canvasInvalidateRef.current?.();

    const nextChapter = chapterIndexAt(clamped);
    if (activeChapterRef.current !== nextChapter) {
      activeChapterRef.current = nextChapter;
      startTransition(() => setActiveChapter(nextChapter));
    }
  }, []);

  useEffect(() => {
    let frame = 0;
    let idle = 0;
    let timer = 0;
    let disposed = false;
    const idleWindow = window as Window & {
      requestIdleCallback?: (
        callback: IdleRequestCallback,
        options?: IdleRequestOptions,
      ) => number;
      cancelIdleCallback?: (handle: number) => void;
    };

    const startCanvas = () => {
      if (!disposed) setMountCanvas(true);
    };

    frame = requestAnimationFrame(() => {
      if (idleWindow.requestIdleCallback) {
        idle = idleWindow.requestIdleCallback(startCanvas, { timeout: 650 });
      } else {
        timer = window.setTimeout(startCanvas, 120);
      }
    });

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      if (idle) idleWindow.cancelIdleCallback?.(idle);
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (canvasReady) return undefined;

    const timer = window.setTimeout(() => setShowLoader(true), 250);
    return () => window.clearTimeout(timer);
  }, [canvasReady]);

  useEffect(() => {
    document.body.classList.add("insight-home-route");
    return () => document.body.classList.remove("insight-home-route");
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        sectionVisibleRef.current = entry?.isIntersecting ?? true;
        setIsVisible(sectionVisibleRef.current && !document.hidden);
      },
      { rootMargin: "20% 0px" },
    );
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const syncVisibility = () => {
      setIsVisible(sectionVisibleRef.current && !document.hidden);
    };
    document.addEventListener("visibilitychange", syncVisibility);
    return () =>
      document.removeEventListener("visibilitychange", syncVisibility);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    let disposed = false;
    let nativeCleanup: (() => void) | undefined;
    let animationCleanup: (() => void) | undefined;

    const updateFromScroll = () => {
      const bounds = root.getBoundingClientRect();
      const travel = Math.max(root.offsetHeight - window.innerHeight, 1);
      writeProgress(-bounds.top / travel);
    };

    const enableNativeFallback = () => {
      let frame = 0;
      const requestUpdate = () => {
        if (frame) return;
        frame = requestAnimationFrame(() => {
          updateFromScroll();
          frame = 0;
        });
      };

      updateFromScroll();
      window.addEventListener("scroll", requestUpdate, { passive: true });
      window.addEventListener("resize", requestUpdate);
      nativeCleanup = () => {
        cancelAnimationFrame(frame);
        window.removeEventListener("scroll", requestUpdate);
        window.removeEventListener("resize", requestUpdate);
      };
    };

    Promise.all([import("gsap"), import("gsap/ScrollTrigger")])
      .then(([gsapModule, scrollTriggerModule]) => {
        if (disposed) return;

        const gsap = gsapModule.gsap;
        const ScrollTrigger = scrollTriggerModule.ScrollTrigger;
        gsap.registerPlugin(ScrollTrigger);

        const context = gsap.context(() => {
          const state = { progress: progressRef.current };
          const timeline = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: root,
              start: "top top",
              end: "bottom bottom",
              scrub: reducedMotion ? false : 0.72,
              invalidateOnRefresh: true,
              onRefresh: updateFromScroll,
            },
          });

          timeline.to(state, {
            progress: 1,
            duration: 1,
            onUpdate: () => writeProgress(state.progress),
          });

          const chapterElements = gsap.utils.toArray<HTMLElement>(
            "[data-story-chapter]",
          );
          chapterElements.forEach((chapter, chapterIndex) => {
            const copy = chapter.querySelector<HTMLElement>(
              "[data-chapter-copy]",
            );
            if (!copy) return;

            gsap.fromTo(
              copy,
              {
                autoAlpha: 0,
                y: reducedMotion ? 0 : 56,
              },
              {
                autoAlpha: 1,
                y: 0,
                ease: "power2.out",
                scrollTrigger: {
                  trigger: chapter,
                  start: "top 72%",
                  end: "top 38%",
                  scrub: reducedMotion ? false : 0.55,
                },
              },
            );

            if (chapterIndex === chapterElements.length - 1) return;

            gsap.to(copy, {
              autoAlpha: 0,
              y: reducedMotion ? 0 : -34,
              ease: "power1.in",
              scrollTrigger: {
                trigger: chapter,
                start: "bottom 48%",
                end: "bottom 20%",
                scrub: reducedMotion ? false : 0.5,
              },
            });
          });

          animationCleanup = () => {
            timeline.scrollTrigger?.kill();
            timeline.kill();
            context.revert();
          };
        }, root);
      })
      .catch(() => {
        if (!disposed) enableNativeFallback();
      });

    return () => {
      disposed = true;
      nativeCleanup?.();
      animationCleanup?.();
    };
  }, [reducedMotion, writeProgress]);

  const goToChapter = (index: number) => {
    const root = rootRef.current;
    if (!root) return;

    if (!mountCanvas && sceneLoad.phase !== "fallback") {
      setMountCanvas(true);
    }

    const travel = Math.max(root.offsetHeight - window.innerHeight, 0);
    window.scrollTo({
      top: root.offsetTop + travel * (index / (STORY_LENGTH - 1)),
      behavior: reducedMotion ? "auto" : "smooth",
    });
  };

  const retryCanvas = () => {
    window.location.reload();
  };

  const loaderMessage =
    sceneLoad.phase === "assets"
      ? "Loading material library"
      : sceneLoad.phase === "warming"
        ? "Calibrating light and glass"
        : sceneLoad.phase === "fallback"
          ? "Still image mode"
          : "Starting the spatial engine";
  const hasMeasuredProgress =
    sceneLoad.phase === "assets" && sceneLoad.total > 0;
  const loaderValue = hasMeasuredProgress
    ? `${sceneLoad.loaded}/${sceneLoad.total} · ${Math.round(sceneLoad.progress)}%`
    : sceneLoad.phase === "warming"
      ? "Final pass"
      : sceneLoad.phase === "fallback"
        ? "3D paused"
        : "Initializing";

  return (
    <section
      ref={rootRef}
      className={styles.story}
      id="insight-experience"
      aria-label="A scroll-controlled 3D journey from Aster House to the Insight studio"
      style={
        {
          "--story-chapters": STORY_LENGTH,
        } as React.CSSProperties
      }
      data-active-chapter={VILLA_STORY_CHAPTERS[activeChapter].id}
    >
      <div className={styles.stage}>
        <div
          className={`${styles.poster} ${canvasReady ? styles.posterHidden : ""}`}
          aria-hidden="true"
        >
          <ArchitecturePoster
            imageSrc="/experience/aster-journey-poster.jpg"
            eager
          />
        </div>

        <div
          className={`${styles.canvasShell} ${
            canvasReady ? styles.canvasReady : ""
          }`}
          aria-hidden="true"
          aria-busy={!canvasReady && sceneLoad.phase !== "fallback"}
        >
          {mountCanvas ? (
            <CanvasBoundary
              onError={handleCanvasFailure}
              fallback={
                <ArchitecturePoster
                  imageSrc="/experience/aster-journey-poster.jpg"
                  eager
                />
              }
            >
              <VillaWorldCanvas
                progress={progressRef}
                activeChapter={activeChapter}
                reducedMotion={reducedMotion}
                active={isVisible}
                invalidateRef={canvasInvalidateRef}
                onLoadPhase={handleLoadPhase}
                onLoadProgress={handleLoadProgress}
                onReady={handleCanvasReady}
                onFailure={handleCanvasFailure}
              />
            </CanvasBoundary>
          ) : null}
        </div>

        <div className={styles.grade} aria-hidden="true" />
        <div className={styles.grain} aria-hidden="true" />

        <div className={styles.coordinates} aria-hidden="true">
          <span>35°20&apos;31&quot;N</span>
          <i />
          <span>33°34&apos;24&quot;E</span>
          <strong>{VILLA_STORY_CHAPTERS[activeChapter].label}</strong>
        </div>

        <div className={styles.storyRail} aria-label="Journey chapters">
          <span className={styles.railTitle}>Aster House / Insight studio</span>
          <div className={styles.railLine}>
            <i />
          </div>
          {VILLA_STORY_CHAPTERS.map((chapter, index) => (
            <button
              key={chapter.id}
              type="button"
              className={index === activeChapter ? styles.railActive : ""}
              aria-label={`Go to ${chapter.label}`}
              aria-current={index === activeChapter ? "step" : undefined}
              onClick={() => goToChapter(index)}
            >
              <span>{chapter.number}</span>
              <b>{chapter.label}</b>
            </button>
          ))}
        </div>

        <div className={styles.depthReadout} aria-hidden="true">
          <span>Depth</span>
          <strong>
            {String(Math.round((activeChapter / (STORY_LENGTH - 1)) * 100)).padStart(
              2,
              "0",
            )}
          </strong>
        </div>

        <aside
          className={styles.sceneFacts}
          aria-label={`${VILLA_STORY_CHAPTERS[activeChapter].label} details`}
        >
          <span>Material + measure</span>
          <dl>
            {VILLA_STORY_CHAPTERS[activeChapter].details.map((detail) => (
              <div key={detail.label}>
                <dt>{detail.label}</dt>
                <dd>{detail.value}</dd>
              </div>
            ))}
          </dl>
        </aside>

        {activeChapter === 5 ? (
          <>
            <div className={styles.motionCompass} aria-hidden="true">
              <span />
              <span />
              <span />
              <i />
            </div>
            <div className={styles.gestureSignal} aria-hidden="true">
              <Hand />
              <div>
                <span>Two fingers</span>
                <strong>Spread to enter / pinch to leave</strong>
              </div>
            </div>
          </>
        ) : null}

        <div
          className={`${styles.loadPanel} ${
            showLoader && !canvasReady ? styles.loadPanelVisible : ""
          }`}
          data-phase={sceneLoad.phase}
          role="status"
          aria-live="polite"
          aria-hidden={!showLoader || canvasReady}
        >
          <div className={styles.loadPlan} aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
            <i />
          </div>
          <div className={styles.loadContent}>
            <div className={styles.loadHeading}>
              <span>Aster House / Opening scene</span>
              <strong>{loaderValue}</strong>
            </div>
            <div
              className={styles.loadProgress}
              data-indeterminate={!hasMeasuredProgress}
              style={
                {
                  "--load-progress": `${sceneLoad.progress}%`,
                } as React.CSSProperties
              }
              aria-hidden="true"
            >
              <i />
            </div>
            <div className={styles.loadStatus}>
              <span>{loaderMessage}</span>
              {sceneLoad.phase === "fallback" ? (
                <button type="button" onClick={retryCanvas}>
                  Retry 3D
                </button>
              ) : (
                <span>Scroll remains available</span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className={styles.chapterTrack}>
        {VILLA_STORY_CHAPTERS.map((chapter, index) => (
          <article
            className={`${styles.chapter} ${
              chapter.alignment === "right" ? styles.alignRight : ""
            } ${chapter.id === "studio" ? styles.teamChapter : ""}`}
            data-story-chapter
            data-chapter={chapter.id}
            key={chapter.id}
          >
            <div
              className={`${styles.chapterCopy} ${
                chapter.id === "studio" ? styles.teamChapterCopy : ""
              }`}
              data-chapter-copy
            >
              <p className={styles.eyebrow}>
                <span>{chapter.number}</span>
                {chapter.eyebrow}
              </p>
              {index === 0 ? (
                <h1>{chapter.title}</h1>
              ) : (
                <h2>{chapter.title}</h2>
              )}
              <p className={styles.description}>{chapter.description}</p>

              {index === 0 ? (
                <div className={styles.actions}>
                  <button
                    className={styles.primaryAction}
                    type="button"
                    onClick={() => goToChapter(1)}
                  >
                    Begin the journey <ArrowDown size={17} />
                  </button>
                  <Link
                    className={styles.secondaryAction}
                    href="/residences"
                    prefetch={false}
                  >
                    View residences <ArrowUpRight size={17} />
                  </Link>
                </div>
              ) : null}

              {chapter.id === "gesture" ? (
                <div className={styles.gestureAction}>
                  <Move3D aria-hidden="true" />
                  <p>
                    No camera opens here. The private gesture room starts only
                    after your choice.
                  </p>
                  <Link href="/villa" prefetch={false}>
                    Open gesture villa <ArrowRight size={17} />
                  </Link>
                </div>
              ) : null}

              {chapter.id === "studio" ? (
                <div className={styles.teamRoster}>
                  <div className={styles.teamRosterIntro}>
                    <span>Inside the studio</span>
                    <strong>
                      Five specialists, one shared table and a visiting client.
                    </strong>
                  </div>
                  <ol aria-label="Insight studio team">
                    {teamMembers.map((member, memberIndex) => (
                      <li key={member.name}>
                        <span className={styles.teamIndex}>
                          {String(memberIndex + 1).padStart(2, "0")}
                        </span>
                        <span
                          className={styles.teamInitials}
                          aria-hidden="true"
                        >
                          {member.initials}
                        </span>
                        <span className={styles.teamIdentity}>
                          <strong>{member.name}</strong>
                          <small>{member.role}</small>
                        </span>
                        <p>{member.focus}</p>
                      </li>
                    ))}
                  </ol>
                </div>
              ) : null}

              {index === STORY_LENGTH - 1 ? (
                <div className={styles.finalActions}>
                  <Link
                    className={styles.primaryAction}
                    href="/contact"
                    prefetch={false}
                  >
                    Meet the team <ArrowUpRight size={17} />
                  </Link>
                  <Link
                    className={styles.secondaryAction}
                    href="/studio"
                    prefetch={false}
                  >
                    Studio story <ArrowRight size={17} />
                  </Link>
                  <div className={styles.contactLine}>
                    <span>Limassol · Cyprus</span>
                    <a href="mailto:hello@insight.estate">
                      hello@insight.estate
                    </a>
                  </div>
                  <p className={styles.assetCredit}>
                    Car Concept by Eric Chadwick / Darmstadt Graphics Group ·{" "}
                    <a
                      href="https://creativecommons.org/licenses/by/4.0/"
                      target="_blank"
                      rel="noreferrer"
                    >
                      CC BY 4.0
                    </a>
                  </p>
                </div>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
