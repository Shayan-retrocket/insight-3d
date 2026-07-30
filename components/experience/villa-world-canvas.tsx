"use client";

import { VillaPostFx } from "@/components/experience/villa-post-fx";
import { VillaWorld } from "@/components/experience/villa-world";
import { Canvas } from "@react-three/fiber";
import type { MutableRefObject } from "react";
import { Suspense, useMemo, useSyncExternalStore } from "react";
import {
  ACESFilmicToneMapping,
  NoToneMapping,
  SRGBColorSpace,
} from "three";

type VillaWorldCanvasProps = {
  progress: MutableRefObject<number>;
  activeChapter: number;
  reducedMotion: boolean;
  active: boolean;
  onReady: () => void;
};

function subscribeToViewport(callback: () => void) {
  window.addEventListener("resize", callback, { passive: true });
  return () => window.removeEventListener("resize", callback);
}

function getCompactSnapshot() {
  return (
    window.innerWidth < 760 ||
    (navigator.hardwareConcurrency ?? 8) <= 4
  );
}

export function VillaWorldCanvas({
  progress,
  activeChapter,
  reducedMotion,
  active,
  onReady,
}: VillaWorldCanvasProps) {
  const compact = useSyncExternalStore(
    subscribeToViewport,
    getCompactSnapshot,
    () => false,
  );
  const dpr = useMemo<[number, number]>(
    () => (compact ? [1, 1] : [1, 1.45]),
    [compact],
  );

  return (
    <Canvas
      aria-hidden="true"
      camera={{
        position: [13.8, 7.1, 19.4],
        fov: compact ? 31 : 27,
        near: 0.06,
        far: 120,
      }}
      dpr={dpr}
      frameloop={active && !reducedMotion ? "always" : "demand"}
      shadows="percentage"
      gl={{
        antialias: compact,
        alpha: false,
        powerPreference: "high-performance",
        toneMapping: ACESFilmicToneMapping,
        outputColorSpace: SRGBColorSpace,
        toneMappingExposure: compact ? 0.94 : 0.98,
      }}
      onCreated={({ gl }) => {
        // Keep the explicit setting close to the renderer: Vinext can reuse the
        // Canvas during route transitions and we do not want legacy defaults.
        gl.outputColorSpace = SRGBColorSpace;
        gl.toneMapping =
          gl.capabilities.isWebGL2 ? ACESFilmicToneMapping : NoToneMapping;
      }}
    >
      <Suspense fallback={null}>
        <VillaWorld
          progress={progress}
          activeChapter={activeChapter}
          reducedMotion={reducedMotion}
          paused={!active || reducedMotion}
          onReady={onReady}
        />
      </Suspense>
      <VillaPostFx activeChapter={activeChapter} compact={compact} />
    </Canvas>
  );
}
