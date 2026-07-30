"use client";

import { VillaWorld } from "@/components/experience/villa-world";
import { useProgress } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import type { MutableRefObject } from "react";
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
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
  invalidateRef: MutableRefObject<(() => void) | null>;
  onLoadPhase: (phase: "assets" | "warming") => void;
  onLoadProgress: (
    loaded: number,
    total: number,
    progress: number,
  ) => void;
  onReady: () => void;
  onFailure: () => void;
};

type QualityTier = "lite" | "balanced" | "full";

const LazyVillaPostFx = lazy(() =>
  import("@/components/experience/villa-post-fx").then((module) => ({
    default: module.VillaPostFx,
  })),
);

function subscribeToViewport(callback: () => void) {
  window.addEventListener("resize", callback, { passive: true });
  return () => window.removeEventListener("resize", callback);
}

function getQualitySnapshot(): QualityTier {
  const connection = (
    navigator as Navigator & {
      connection?: { saveData?: boolean };
      deviceMemory?: number;
    }
  ).connection;
  const deviceMemory = (
    navigator as Navigator & { deviceMemory?: number }
  ).deviceMemory;
  const cores = navigator.hardwareConcurrency ?? 8;

  if (
    window.innerWidth < 760 ||
    connection?.saveData ||
    cores <= 4 ||
    (deviceMemory !== undefined && deviceMemory <= 4)
  ) {
    return "lite";
  }

  if (
    window.innerWidth < 1180 ||
    cores <= 6 ||
    (deviceMemory !== undefined && deviceMemory < 8)
  ) {
    return "balanced";
  }

  return "full";
}

function SceneProgressReporter({
  enabled,
  onLoadProgress,
  onFailure,
}: {
  enabled: boolean;
  onLoadProgress: VillaWorldCanvasProps["onLoadProgress"];
  onFailure: () => void;
}) {
  const { active, errors, loaded, progress, total } = useProgress();

  useEffect(() => {
    if (!enabled) return;
    if (errors.length > 0) {
      onFailure();
      return;
    }
    if (active || total > 0) {
      onLoadProgress(loaded, total, progress);
    }
  }, [
    active,
    enabled,
    errors,
    loaded,
    onFailure,
    onLoadProgress,
    progress,
    total,
  ]);

  return null;
}

function SceneLifecycle({
  invalidateRef,
  onFailure,
  onLoadPhase,
}: {
  invalidateRef: VillaWorldCanvasProps["invalidateRef"];
  onFailure: () => void;
  onLoadPhase: VillaWorldCanvasProps["onLoadPhase"];
}) {
  const gl = useThree((state) => state.gl);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    invalidateRef.current = invalidate;
    onLoadPhase("assets");
    return () => {
      if (invalidateRef.current === invalidate) {
        invalidateRef.current = null;
      }
    };
  }, [invalidate, invalidateRef, onLoadPhase]);

  useEffect(() => {
    const canvas = gl.domElement;
    const handleContextLoss = (event: Event) => {
      event.preventDefault();
      onFailure();
    };
    canvas.addEventListener("webglcontextlost", handleContextLoss);
    return () =>
      canvas.removeEventListener("webglcontextlost", handleContextLoss);
  }, [gl, onFailure]);

  return null;
}

function SceneWarmup({
  assetsReady,
  onLoadPhase,
  onReady,
}: {
  assetsReady: boolean;
  onLoadPhase: VillaWorldCanvasProps["onLoadPhase"];
  onReady: () => void;
}) {
  const invalidate = useThree((state) => state.invalidate);
  const armed = useRef(false);
  const completed = useRef(false);
  const stableFrames = useRef(0);

  useEffect(() => {
    if (!assetsReady || completed.current) return undefined;

    onLoadPhase("warming");
    armed.current = true;
    stableFrames.current = 0;
    invalidate();
    return undefined;
  }, [assetsReady, invalidate, onLoadPhase]);

  useFrame((state) => {
    if (!armed.current || completed.current) return;

    stableFrames.current += 1;
    if (stableFrames.current < 2) {
      state.invalidate();
      return;
    }

    armed.current = false;
    completed.current = true;
    onReady();
  });

  return null;
}

export function VillaWorldCanvas({
  progress,
  activeChapter,
  reducedMotion,
  active,
  invalidateRef,
  onLoadPhase,
  onLoadProgress,
  onReady,
  onFailure,
}: VillaWorldCanvasProps) {
  const quality = useSyncExternalStore(
    subscribeToViewport,
    getQualitySnapshot,
    () => "balanced" as QualityTier,
  );
  const compact = quality === "lite";
  const [assetsReady, setAssetsReady] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const dpr = useMemo<[number, number]>(
    () =>
      quality === "lite"
        ? [1, 1]
        : quality === "balanced"
          ? [1, 1.15]
          : [1, 1.3],
    [quality],
  );
  const handleAssetsReady = useCallback(() => setAssetsReady(true), []);
  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
    onReady();
  }, [onReady]);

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
      frameloop="demand"
      shadows={compact ? false : "percentage"}
      gl={{
        antialias: quality === "full",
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
      <SceneLifecycle
        invalidateRef={invalidateRef}
        onFailure={onFailure}
        onLoadPhase={onLoadPhase}
      />
      <SceneProgressReporter
        enabled={!sceneReady}
        onFailure={onFailure}
        onLoadProgress={onLoadProgress}
      />
      <Suspense fallback={null}>
        <VillaWorld
          progress={progress}
          activeChapter={activeChapter}
          reducedMotion={reducedMotion}
          paused={!active || reducedMotion}
          onReady={handleAssetsReady}
        />
      </Suspense>
      <SceneWarmup
        assetsReady={assetsReady}
        onLoadPhase={onLoadPhase}
        onReady={handleSceneReady}
      />
      {sceneReady && activeChapter >= 6 && quality === "full" ? (
        <Suspense fallback={null}>
          <LazyVillaPostFx
            activeChapter={activeChapter}
            compact={false}
          />
        </Suspense>
      ) : null}
    </Canvas>
  );
}
