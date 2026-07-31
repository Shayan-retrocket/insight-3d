"use client";

import { VillaWorld } from "@/components/experience/villa-world";
import { useProgress } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import type { MutableRefObject } from "react";
import {
  Suspense,
  useCallback,
  useEffect,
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

export type QualityTier = "lite" | "balanced" | "full";

const JOURNEY_WARMUP_STAGES = [
  { chapter: 3, progress: 0.4 },
  { chapter: 6, progress: 0.75 },
  { chapter: 7, progress: 0.88 },
  { chapter: 8, progress: 0.98 },
  { chapter: 0, progress: 0 },
] as const;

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
    window.innerWidth < 1600 ||
    cores <= 8 ||
    (deviceMemory !== undefined && deviceMemory <= 8)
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
  useEffect(() => {
    if (!enabled) return undefined;

    let timer = 0;
    const report = (state: ReturnType<typeof useProgress.getState>) => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (state.errors.length > 0) {
          onFailure();
          return;
        }
        if (state.active || state.total > 0) {
          onLoadProgress(state.loaded, state.total, state.progress);
        }
      }, 0);
    };

    report(useProgress.getState());
    const unsubscribe = useProgress.subscribe(report);
    return () => {
      window.clearTimeout(timer);
      unsubscribe();
    };
  }, [enabled, onFailure, onLoadProgress]);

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

function JourneyWarmup({
  assetsReady,
  onFailure,
  onLoadPhase,
  onCompiled,
  onStage,
}: {
  assetsReady: boolean;
  onFailure: () => void;
  onLoadPhase: VillaWorldCanvasProps["onLoadPhase"];
  onCompiled: () => void;
  onStage: (chapter: number, progress: number) => void;
}) {
  const invalidate = useThree((state) => state.invalidate);
  const completed = useRef(false);

  useEffect(() => {
    if (!assetsReady || completed.current) return undefined;

    let cancelled = false;
    const wait = (duration: number) =>
      new Promise<void>((resolve) => window.setTimeout(resolve, duration));

    const warmJourney = async () => {
      onLoadPhase("warming");
      let quietChecks = 0;
      const deadline = performance.now() + 20_000;
      while (!cancelled && performance.now() < deadline) {
        const loadState = useProgress.getState();
        if (loadState.errors.length > 0) {
          onFailure();
          return;
        }
        quietChecks = loadState.active ? 0 : quietChecks + 1;
        if (quietChecks >= 4) break;
        await wait(90);
      }
      if (cancelled) return;
      if (quietChecks < 4) {
        onFailure();
        return;
      }

      for (const stage of JOURNEY_WARMUP_STAGES) {
        if (cancelled) return;
        onStage(stage.chapter, stage.progress);
        await wait(48);
        invalidate();
        await wait(220);
        invalidate();
        await wait(stage.chapter === 8 ? 360 : 160);
      }

      if (cancelled) return;
      completed.current = true;
      onCompiled();
    };

    void warmJourney();

    return () => {
      cancelled = true;
    };
  }, [
    assetsReady,
    invalidate,
    onCompiled,
    onFailure,
    onLoadPhase,
    onStage,
  ]);

  return null;
}

function FirstFrameReporter({
  enabled,
  onReady,
}: {
  enabled: boolean;
  onReady: () => void;
}) {
  const invalidate = useThree((state) => state.invalidate);
  const reported = useRef(false);

  useEffect(() => {
    if (enabled && !reported.current) invalidate();
  }, [enabled, invalidate]);

  useFrame(() => {
    if (!enabled || reported.current) return;
    reported.current = true;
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
  const [warmupChapter, setWarmupChapter] = useState(0);
  const warmupProgress = useRef(0);
  const handleAssetsReady = useCallback(() => setAssetsReady(true), []);
  const handleSceneCompiled = useCallback(() => {
    setSceneReady(true);
  }, []);
  const handleWarmupStage = useCallback(
    (chapter: number, stageProgress: number) => {
      warmupProgress.current = stageProgress;
      setWarmupChapter(chapter);
    },
    [],
  );
  const handleFirstFrame = useCallback(() => {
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
      dpr={1}
      frameloop="demand"
      shadows={false}
      gl={{
        antialias: false,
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
        gl.transmissionResolutionScale = 0.25;
        gl.debug.checkShaderErrors = false;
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
          progress={sceneReady ? progress : warmupProgress}
          activeChapter={sceneReady ? activeChapter : warmupChapter}
          quality={quality}
          preloadInterior
          preloadOffice
          reducedMotion={sceneReady ? reducedMotion : true}
          paused={!sceneReady || !active || reducedMotion}
          onReady={handleAssetsReady}
        />
      </Suspense>
      <JourneyWarmup
        assetsReady={assetsReady}
        onFailure={onFailure}
        onLoadPhase={onLoadPhase}
        onCompiled={handleSceneCompiled}
        onStage={handleWarmupStage}
      />
      <FirstFrameReporter enabled={sceneReady} onReady={handleFirstFrame} />
    </Canvas>
  );
}
