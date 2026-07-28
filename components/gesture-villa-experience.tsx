"use client";

import { ArchitecturePoster } from "@/components/architecture-poster";
import { CanvasBoundary } from "@/components/canvas-boundary";
import { useReducedMotion } from "@/components/use-reduced-motion";
import {
  ArrowLeft,
  Camera,
  CameraOff,
  ChevronLeft,
  ChevronRight,
  Hand,
  LockKeyhole,
  MousePointer2,
  ScanLine,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import {
  lazy,
  PointerEvent as ReactPointerEvent,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

const GestureVillaCanvas = lazy(
  () => import("@/components/gesture-villa-canvas"),
);

type TrackingStatus =
  | "idle"
  | "loading"
  | "calibrating"
  | "tracking"
  | "lost"
  | "error"
  | "stopped";

type Landmark = { x: number; y: number; z?: number };

type HandLandmarkerAdapter = {
  detectForVideo(
    video: HTMLVideoElement,
    timestamp: number,
  ): { landmarks?: Landmark[][] };
  close(): void;
};

const chapters = [
  {
    at: 0,
    kicker: "Outside · Aster House",
    title: "A horizon held by stone.",
    text: "Spread thumb and index to move closer.",
  },
  {
    at: 0.28,
    kicker: "Approach · West court",
    title: "The façade begins to give.",
    text: "Keep opening your fingers to cross the threshold.",
  },
  {
    at: 0.54,
    kicker: "Threshold · Living room",
    title: "Light becomes the plan.",
    text: "The glass parts before you enter.",
  },
  {
    at: 0.78,
    kicker: "Inside · Sea room",
    title: "The view stays. The noise leaves.",
    text: "Pinch your fingers together to return outside.",
  },
];

function distance(a: Landmark, b: Landmark) {
  return Math.hypot(
    a.x - b.x,
    a.y - b.y,
    (a.z ?? 0) - (b.z ?? 0),
  );
}

function clamp(value: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

function cameraErrorMessage(error: unknown) {
  const name =
    typeof error === "object" && error && "name" in error
      ? String((error as { name: string }).name)
      : "";
  if (name === "NotAllowedError") {
    return "Camera permission was blocked. Allow it in browser settings, or use screen controls.";
  }
  if (name === "NotFoundError") {
    return "No camera was found. The full villa still works with screen controls.";
  }
  if (name === "NotReadableError") {
    return "Your camera is busy in another app. Close it there, then try again.";
  }
  if (name === "OverconstrainedError") {
    return "This camera cannot provide the requested view. Try another device or use screen controls.";
  }
  if (name === "SecurityError") {
    return "Camera access needs a secure HTTPS connection.";
  }
  return "Hand control could not start. Screen, touch and keyboard controls are still ready.";
}

export function GestureVillaExperience() {
  const stage = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const depthSlider = useRef<HTMLInputElement>(null);
  const introPrimary = useRef<HTMLButtonElement>(null);
  const target = useRef(0);
  const landmarker = useRef<HandLandmarkerAdapter | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const inferenceFrame = useRef(0);
  const session = useRef(0);
  const statusRef = useRef<TrackingStatus>("idle");
  const lastInferenceAt = useRef(0);
  const lastSeenAt = useRef(0);
  const lastDistance = useRef<number | null>(null);
  const smoothedDistance = useRef(0.5);
  const stableFrames = useRef(0);
  const lastUiUpdate = useRef(0);
  const dragStart = useRef<{ x: number; target: number } | null>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinchStart = useRef<{ distance: number; target: number } | null>(null);
  const [status, setStatus] = useState<TrackingStatus>("idle");
  const [statusMessage, setStatusMessage] = useState("Camera is off.");
  const [introOpen, setIntroOpen] = useState(true);
  const [tourUi, setTourUi] = useState(0);
  const reducedMotion = useReducedMotion();

  const setTrackingStatus = useCallback(
    (next: TrackingStatus, message: string) => {
      statusRef.current = next;
      setStatus(next);
      setStatusMessage(message);
    },
    [],
  );

  const setTour = useCallback((value: number) => {
    const next = clamp(value);
    target.current = next;
    setTourUi(next);
  }, []);

  const focusDepthControl = useCallback(() => {
    requestAnimationFrame(() => depthSlider.current?.focus());
  }, []);

  const chooseScreenControls = useCallback(() => {
    setIntroOpen(false);
    setTrackingStatus(
      "idle",
      "Camera is off. Drag, pinch the screen, use the slider or arrow keys.",
    );
    focusDepthControl();
  }, [focusDepthControl, setTrackingStatus]);

  const stopHandControl = useCallback(
    (message = "Hand control stopped. Screen controls remain available.") => {
      session.current += 1;
      cancelAnimationFrame(inferenceFrame.current);
      inferenceFrame.current = 0;
      try {
        landmarker.current?.close();
      } catch {
        // MediaPipe may already be closed after page lifecycle cleanup.
      }
      landmarker.current = null;
      stream.current?.getTracks().forEach((track) => track.stop());
      stream.current = null;
      if (video.current) {
        video.current.pause();
        video.current.srcObject = null;
      }
      lastDistance.current = null;
      stableFrames.current = 0;
      setTrackingStatus("stopped", message);
    },
    [setTrackingStatus],
  );

  const runInference = useCallback(() => {
    const token = session.current;
    const tick = (now: number) => {
      if (token !== session.current || !landmarker.current || !video.current) {
        return;
      }
      inferenceFrame.current = requestAnimationFrame(tick);
      if (document.hidden || now - lastInferenceAt.current < 50) return;
      if (video.current.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return;
      lastInferenceAt.current = now;

      try {
        const result = landmarker.current.detectForVideo(video.current, now);
        const hand = result.landmarks?.[0];
        if (hand && hand[4] && hand[8] && hand[5] && hand[17]) {
          const rawDistance =
            distance(hand[4], hand[8]) /
            Math.max(distance(hand[5], hand[17]), 0.001);
          const dt = Math.max(0.016, Math.min((now - lastSeenAt.current) / 1000, 0.1));
          const smoothing = 1 - Math.exp(-14 * dt);
          smoothedDistance.current +=
            (clamp(rawDistance, 0.22, 1.05) - smoothedDistance.current) *
            smoothing;
          stableFrames.current += 1;
          lastSeenAt.current = now;

          if (
            stableFrames.current >= 3 &&
            statusRef.current !== "tracking"
          ) {
            setTrackingStatus(
              "tracking",
              "Hand found. Spread thumb and index to enter; pinch to move outside.",
            );
          }

          if (lastDistance.current !== null && stableFrames.current >= 3) {
            const delta = clamp(
              smoothedDistance.current - lastDistance.current,
              -0.06,
              0.06,
            );
            if (Math.abs(delta) >= 0.008) {
              target.current = clamp(target.current + delta * 2);
            }
          }
          lastDistance.current = smoothedDistance.current;

          if (now - lastUiUpdate.current > 140) {
            setTourUi(target.current);
            lastUiUpdate.current = now;
          }
        } else if (now - lastSeenAt.current > 300) {
          lastDistance.current = null;
          stableFrames.current = 0;
          if (statusRef.current !== "lost") {
            setTrackingStatus(
              "lost",
              "Hand not visible. Hold one hand in view; the villa will stay in place.",
            );
          }
        }
      } catch {
        setTrackingStatus(
          "error",
          "Tracking paused unexpectedly. Stop and retry, or keep using screen controls.",
        );
      }
    };
    inferenceFrame.current = requestAnimationFrame(tick);
  }, [setTrackingStatus]);

  const enableHandControl = useCallback(async () => {
    if (!window.isSecureContext && window.location.hostname !== "localhost") {
      setTrackingStatus(
        "error",
        "Hand control needs HTTPS. Screen controls are ready instead.",
      );
      setIntroOpen(false);
      focusDepthControl();
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setTrackingStatus(
        "error",
        "This browser has no camera access. Screen controls are ready instead.",
      );
      setIntroOpen(false);
      focusDepthControl();
      return;
    }

    stopHandControl("Preparing hand control.");
    const token = session.current;
    setTrackingStatus(
      "loading",
      "Loading private, on-device hand tracking…",
    );
    setIntroOpen(false);
    focusDepthControl();

    let acquiredStream: MediaStream | null = null;
    let tracker: HandLandmarkerAdapter | null = null;
    try {
      const [mediaStream, vision] = await Promise.all([
        navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            facingMode: "user",
            width: { ideal: 640 },
            height: { ideal: 480 },
          },
        }),
        import("@mediapipe/tasks-vision"),
      ]);
      acquiredStream = mediaStream;
      if (token !== session.current) {
        acquiredStream.getTracks().forEach((track) => track.stop());
        return;
      }
      if (!video.current) throw new Error("Video element unavailable");
      video.current.srcObject = acquiredStream;
      video.current.muted = true;
      video.current.playsInline = true;
      await video.current.play();

      const fileset = await vision.FilesetResolver.forVisionTasks(
        "/mediapipe/wasm",
      );
      const options = {
        baseOptions: {
          modelAssetPath: "/models/hand_landmarker.task",
          delegate: "GPU" as const,
        },
        runningMode: "VIDEO" as const,
        numHands: 1,
        minHandDetectionConfidence: 0.65,
        minHandPresenceConfidence: 0.6,
        minTrackingConfidence: 0.6,
      };
      try {
        tracker = await vision.HandLandmarker.createFromOptions(fileset, options);
      } catch {
        tracker = await vision.HandLandmarker.createFromOptions(fileset, {
          ...options,
          baseOptions: {
            modelAssetPath: "/models/hand_landmarker.task",
            delegate: "CPU",
          },
        });
      }
      if (token !== session.current) {
        tracker.close();
        acquiredStream.getTracks().forEach((track) => track.stop());
        return;
      }
      stream.current = acquiredStream;
      landmarker.current = tracker;
      lastSeenAt.current = performance.now();
      setTrackingStatus(
        "calibrating",
        "Show one hand, then slowly spread thumb and index.",
      );
      runInference();
    } catch (error) {
      tracker?.close();
      acquiredStream?.getTracks().forEach((track) => track.stop());
      if (video.current) video.current.srcObject = null;
      setTrackingStatus("error", cameraErrorMessage(error));
    }
  }, [
    focusDepthControl,
    runInference,
    setTrackingStatus,
    stopHandControl,
  ]);

  useEffect(() => {
    if (!introOpen) return undefined;
    const header = document.querySelector<HTMLElement>("header");
    header?.setAttribute("inert", "");
    const frame = requestAnimationFrame(() => introPrimary.current?.focus());
    return () => {
      cancelAnimationFrame(frame);
      header?.removeAttribute("inert");
    };
  }, [introOpen]);

  useEffect(() => {
    const stopForPage = () => {
      if (stream.current) {
        stopHandControl("Hand control stopped because the page became hidden.");
      }
    };
    const visibility = () => {
      if (document.hidden) stopForPage();
    };
    window.addEventListener("pagehide", stopForPage);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      window.removeEventListener("pagehide", stopForPage);
      document.removeEventListener("visibilitychange", visibility);
      stopHandControl("Hand control stopped.");
    };
  }, [stopHandControl]);

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (
      introOpen ||
      (event.target as HTMLElement).closest(
        ".gesture-gate, button, input, a",
      )
    ) {
      return;
    }
    stage.current?.setPointerCapture(event.pointerId);
    pointers.current.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    });
    if (pointers.current.size === 1) {
      dragStart.current = { x: event.clientX, target: target.current };
    } else if (pointers.current.size === 2) {
      const [first, second] = [...pointers.current.values()];
      pinchStart.current = {
        distance: Math.hypot(first.x - second.x, first.y - second.y),
        target: target.current,
      };
      dragStart.current = null;
    }
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (introOpen || !pointers.current.has(event.pointerId)) return;
    pointers.current.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    });
    if (pointers.current.size === 2 && pinchStart.current && stage.current) {
      const [first, second] = [...pointers.current.values()];
      const currentDistance = Math.hypot(
        first.x - second.x,
        first.y - second.y,
      );
      setTour(
        pinchStart.current.target +
          ((currentDistance - pinchStart.current.distance) /
            stage.current.clientWidth) *
            1.6,
      );
    } else if (dragStart.current && stage.current) {
      setTour(
        dragStart.current.target +
          (event.clientX - dragStart.current.x) /
            Math.max(stage.current.clientWidth * 0.72, 1),
      );
    }
  };

  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    pointers.current.delete(event.pointerId);
    if (pointers.current.size < 2) pinchStart.current = null;
    if (pointers.current.size === 0) dragStart.current = null;
  };

  const onIntroKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      chooseScreenControls();
      return;
    }
    if (event.key !== "Tab") return;
    const controls = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>("button"),
    );
    const first = controls[0];
    const last = controls.at(-1);
    if (!first || !last) return;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const chapterIndex = chapters.reduce(
    (current, chapter, index) => (tourUi >= chapter.at ? index : current),
    0,
  );
  const activeChapter = chapters[chapterIndex];
  const cameraActive = ["loading", "calibrating", "tracking", "lost"].includes(
    status,
  );
  const exteriorPhotoOpacity = clamp(1 - tourUi / 0.78) * 0.92;
  const interiorPhotoOpacity = clamp((tourUi - 0.22) / 0.78) * 0.94;

  return (
    <section className="gesture-experience" aria-label="Gesture-controlled villa">
      <div
        className="gesture-stage"
        ref={stage}
        data-intro={introOpen}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div
          className="gesture-world"
          aria-hidden={introOpen}
          inert={introOpen ? true : undefined}
        >
        <ArchitecturePoster
          palette={["#d7cbb7", "#78978f", "#111613"]}
          label="Interactive Aster House backdrop"
        />
        <CanvasBoundary
          fallback={
            <ArchitecturePoster
              palette={["#d7cbb7", "#78978f", "#111613"]}
              label="Aster House exterior fallback"
            />
          }
        >
          <Suspense fallback={null}>
            <GestureVillaCanvas
              target={target}
              reducedMotion={reducedMotion}
            />
          </Suspense>
        </CanvasBoundary>
        <div
          className="gesture-photo-layer gesture-photo-exterior"
          style={{
            opacity: exteriorPhotoOpacity,
            transform: `scale(${1.015 + tourUi * 0.085}) translate3d(${tourUi * -1.8}%, ${tourUi * -0.7}%, 0)`,
          }}
          aria-hidden="true"
        >
          <ArchitecturePoster
            palette={["#d7cbb7", "#78978f", "#111613"]}
            imageSrc="/properties/aster-house.webp"
            eager
          />
        </div>
        <div
          className="gesture-photo-layer gesture-photo-interior"
          style={{
            opacity: interiorPhotoOpacity,
            transform: `scale(${1.1 - tourUi * 0.085}) translate3d(${(1 - tourUi) * 1.4}%, 0, 0)`,
          }}
          aria-hidden="true"
        >
          <ArchitecturePoster
            palette={["#c8af91", "#9eb3ac", "#111613"]}
            imageSrc="/properties/villa-interior.webp"
            eager
          />
        </div>
        <div className="gesture-stage-vignette" aria-hidden="true" />

        <Link className="villa-back" href="/">
          <ArrowLeft size={17} /> Leave experience
        </Link>

        <div className={`gesture-copy chapter-${chapterIndex}`}>
          <p className="eyebrow">{activeChapter.kicker}</p>
          <h1>{activeChapter.title}</h1>
          <p>{activeChapter.text}</p>
        </div>

        <div className="gesture-depth-rail">
          <span>OUT</span>
          <div>
            <i style={{ transform: `scaleX(${tourUi})` }} />
            <b style={{ left: `${tourUi * 100}%` }} />
          </div>
          <span>IN</span>
        </div>

        <div className="screen-controls" aria-label="Villa screen controls">
          <button
            type="button"
            onClick={() => setTour(0)}
            aria-label="Move outside the villa"
          >
            <ChevronLeft size={19} /> Outside
          </button>
          <label>
            <span className="sr-only">Villa depth</span>
            <input
              ref={depthSlider}
              type="range"
              min="0"
              max="100"
              value={Math.round(tourUi * 100)}
              onChange={(event) => setTour(Number(event.target.value) / 100)}
            />
          </label>
          <button
            type="button"
            onClick={() => setTour(1)}
            aria-label="Move inside the villa"
          >
            Inside <ChevronRight size={19} />
          </button>
        </div>

        {!introOpen ? (
          <div className={`tracking-status status-${status}`}>
            <span className="status-dot" aria-hidden="true" />
            <div>
              <strong>
                {status === "tracking"
                  ? "Hand control active"
                  : status === "loading"
                    ? "Loading hand control"
                    : status === "calibrating"
                      ? "Calibrating"
                      : status === "lost"
                        ? "Hand not visible"
                        : status === "error"
                          ? "Screen control mode"
                          : "Screen control mode"}
              </strong>
              <p>{statusMessage}</p>
            </div>
            {cameraActive ? (
              <button type="button" onClick={() => stopHandControl()}>
                <CameraOff size={16} /> Stop camera
              </button>
            ) : (
              <button type="button" onClick={enableHandControl}>
                <Camera size={16} /> Enable hand
              </button>
            )}
          </div>
        ) : null}
        </div>

        {introOpen ? (
          <div
            className="gesture-gate"
            role="dialog"
            aria-modal="true"
            aria-labelledby="gesture-dialog-title"
            onKeyDown={onIntroKeyDown}
          >
            <div className="gesture-gate-icon" aria-hidden="true">
              <Hand size={34} strokeWidth={1.25} />
              <span />
            </div>
            <p className="eyebrow">Aster House · Touchless threshold</p>
            <h2 id="gesture-dialog-title">
              Open two fingers. Enter the villa.
            </h2>
            <p className="gate-intro">
              Hold up one hand. Spread your thumb and index finger to move
              inside; pinch them together to move outside.
            </p>
            <div className="privacy-row">
              <span>
                <LockKeyhole size={17} /> Camera starts only after your click
              </span>
              <span>
                <ShieldCheck size={17} /> Frames stay on this device
              </span>
              <span>
                <ScanLine size={17} /> Nothing is recorded
              </span>
            </div>
            <div className="gate-actions">
              <button
                ref={introPrimary}
                className="button primary"
                type="button"
                onClick={enableHandControl}
              >
                <Camera size={18} /> Enable hand control
              </button>
              <button
                className="button ghost dark-ghost"
                type="button"
                onClick={chooseScreenControls}
              >
                <MousePointer2 size={18} /> Use screen controls
              </button>
            </div>
            <p className="gate-footnote">
              Camera is off now. You can stop it instantly at any time.
            </p>
          </div>
        ) : null}

        <video className="tracking-video" ref={video} aria-hidden="true" />
        <p className="sr-only" aria-live="polite">
          {statusMessage}
        </p>
      </div>
    </section>
  );
}
