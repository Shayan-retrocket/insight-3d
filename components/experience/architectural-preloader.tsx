"use client";

import { useEffect, useMemo, useState } from "react";
import styles from "./architectural-preloader.module.css";

type SceneLoadPhase =
  | "module"
  | "assets"
  | "warming"
  | "ready"
  | "fallback";

type ArchitecturalPreloaderProps = {
  phase: SceneLoadPhase;
  progress: number;
  ready: boolean;
  reducedMotion: boolean;
  onRetry: () => void;
  onUseStill: () => void;
};

const phaseCopy: Record<SceneLoadPhase, string> = {
  module: "Starting spatial engine",
  assets: "Loading structure and materials",
  warming: "Preparing every chapter",
  ready: "Aster House is ready",
  fallback: "3D could not start",
};

export function ArchitecturalPreloader({
  phase,
  progress,
  ready,
  reducedMotion,
  onRetry,
  onUseStill,
}: ArchitecturalPreloaderProps) {
  const [mounted, setMounted] = useState(true);
  const [revealing, setRevealing] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const measured =
    phase !== "module" && phase !== "fallback" && progress > 0;
  const percentage = Math.round(Math.min(100, Math.max(0, progress)));
  const progressLabel = measured
    ? `${percentage}%`
    : phase === "warming" || phase === "ready"
      ? phase === "warming"
        ? "Full journey"
        : "Ready"
      : phase === "fallback"
        ? "Still view available"
        : "Initializing";
  const meterValue = phase === "ready" ? 100 : measured ? percentage : 0;

  const detailCopy = useMemo(() => {
    if (phase === "fallback") {
      return "The architectural poster is ready while WebGL rests.";
    }
    if (showHelp) {
      return "This device is taking longer. You can enter the still view now.";
    }
    return "Villa, interiors, road and studio are prepared before entry.";
  }, [phase, showHelp]);

  useEffect(() => {
    if (ready) return undefined;
    const timer = window.setTimeout(() => setShowHelp(true), 12_000);
    return () => window.clearTimeout(timer);
  }, [ready]);

  useEffect(() => {
    if (!ready || !mounted) return undefined;

    const revealTimer = window.setTimeout(
      () => setRevealing(true),
      reducedMotion ? 80 : 240,
    );
    const finishTimer = window.setTimeout(
      () => setMounted(false),
      reducedMotion ? 360 : 1_160,
    );

    return () => {
      window.clearTimeout(revealTimer);
      window.clearTimeout(finishTimer);
    };
  }, [mounted, ready, reducedMotion]);

  useEffect(() => {
    if (!mounted) return undefined;

    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    document.body.classList.add("insight-is-loading");

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
      document.body.classList.remove("insight-is-loading");
    };
  }, [mounted]);

  if (!mounted) return null;

  const enterStill = () => {
    onUseStill();
    setMounted(false);
  };

  return (
    <div
      className={styles.preloader}
      data-insight-preloader
      data-phase={phase}
      data-revealing={revealing}
      role="dialog"
      aria-modal="true"
      aria-label="Preparing the Insight 3D journey"
      aria-busy={!ready && phase !== "fallback"}
    >
      <div className={styles.curtainLeft} aria-hidden="true" />
      <div className={styles.curtainRight} aria-hidden="true" />

      <div className={styles.interface}>
        <header className={styles.header}>
          <div className={styles.brand}>
            <span aria-hidden="true">I/</span>
            <strong>Insight</strong>
          </div>
          <div className={styles.coordinates} aria-hidden="true">
            <span>35°20&apos;31&quot;N</span>
            <i />
            <span>33°34&apos;24&quot;E</span>
          </div>
          <span className={styles.edition}>Aster House · 01</span>
        </header>

        <div className={styles.main}>
          <div className={styles.plan} aria-hidden="true">
            <svg viewBox="0 0 760 430" role="presentation">
              <path className={styles.siteLine} d="M32 384H728V48H32Z" />
              <path d="M107 331V112H563V331Z" />
              <path d="M107 198H563M353 112V331" />
              <path d="M563 151H664V331H563" />
              <path d="M150 151H307V198H150ZM399 234H520V298H399Z" />
              <path d="M107 331H664M563 112V151M307 112V198" />
              <path className={styles.waterLine} d="M72 348H493V384H72Z" />
              <circle cx="353" cy="198" r="11" />
              <circle cx="107" cy="331" r="6" />
              <circle cx="664" cy="331" r="6" />
            </svg>
            <span className={styles.planLabel}>Opening elevation / west</span>
          </div>

          <div className={styles.titleBlock}>
            <span>Preparing your passage</span>
            <h2>
              Space arrives
              <br />
              before you do.
            </h2>
          </div>
        </div>

        <footer className={styles.footer}>
          <div className={styles.status}>
            <span>{phaseCopy[phase]}</span>
            <strong>{progressLabel}</strong>
          </div>
          <div
            className={styles.progress}
            data-indeterminate={!measured && phase !== "ready"}
            role="progressbar"
            aria-label={phaseCopy[phase]}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={measured || phase === "ready" ? meterValue : undefined}
          >
            <i style={{ width: `${meterValue}%` }} />
          </div>
          <div className={styles.meta}>
            <p>{detailCopy}</p>
            {phase === "fallback" || showHelp ? (
              <div className={styles.actions}>
                <button type="button" onClick={onRetry}>
                  Retry 3D
                </button>
                <button type="button" onClick={enterStill}>
                  Enter still view
                </button>
              </div>
            ) : (
              <span>GPU-safe render · staged assets</span>
            )}
          </div>
        </footer>
      </div>
    </div>
  );
}
