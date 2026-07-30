"use client";

import { useEffect, useRef } from "react";

const INTERACTIVE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[contenteditable='true']",
  "[role='button']",
].join(",");

const MAGNETIC_SELECTOR = [
  ".button",
  ".nav-enquire",
  ".text-link",
  "[data-pointer-magnetic]",
].join(",");

const DEPTH_SELECTOR = [
  ".residence-card",
  ".district-card",
  ".principles-grid article",
  ".approach-grid article",
  ".material-grid article",
  ".policy-grid article",
].join(",");

type Point = {
  x: number;
  y: number;
};

type MagneticState = Point & {
  targetX: number;
  targetY: number;
};

type DepthState = Point & {
  targetX: number;
  targetY: number;
  sheenX: number;
  sheenY: number;
  targetSheenX: number;
  targetSheenY: number;
  active: boolean;
};

const damp = (current: number, target: number, strength: number) =>
  current + (target - current) * strength;

const almostStill = (current: number, target: number) =>
  Math.abs(current - target) < 0.015;

function cursorLabel(target: HTMLElement | null) {
  if (!target) return "";

  const customLabel = target.dataset.pointerLabel;
  if (customLabel) return customLabel.slice(0, 10).toUpperCase();
  if (target.matches("input[type='range']")) return "ADJUST";
  if (
    target.matches(
      "input:not([type='range']), textarea, [contenteditable='true']",
    )
  ) {
    return "TYPE";
  }
  if (target.matches("select")) return "CHOOSE";
  if (target.matches("button")) return "SELECT";
  if (target.getAttribute("href")?.startsWith("mailto:")) return "EMAIL";
  return "OPEN";
}

export function PointerAtmosphere() {
  const rootRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const reticleRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const glow = glowRef.current;
    const reticle = reticleRef.current;
    const dot = dotRef.current;
    const label = labelRef.current;
    if (!root || !glow || !reticle || !dot || !label) return;

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let stopActiveExperience: (() => void) | undefined;

    const start = () => {
      const pointer: Point = {
        x: window.innerWidth / 2,
        y: window.innerHeight / 2,
      };
      const ring: Point = { ...pointer };
      const light: Point = { ...pointer };
      const previousRing: Point = { ...pointer };
      const magneticStates = new Map<HTMLElement, MagneticState>();
      const depthStates = new Map<HTMLElement, DepthState>();
      let activeInteractive: HTMLElement | null = null;
      let activeMagnetic: HTMLElement | null = null;
      let activeDepth: HTMLElement | null = null;
      let frame = 0;
      let visible = false;
      let pressed = false;
      let refreshTargets = false;

      document.documentElement.classList.add("has-spatial-pointer");
      root.dataset.enabled = "true";

      const requestTick = () => {
        if (!frame) frame = requestAnimationFrame(tick);
      };

      const resetMagnetic = (element: HTMLElement | null) => {
        if (!element) return;
        const state = magneticStates.get(element);
        if (!state) return;
        state.targetX = 0;
        state.targetY = 0;
      };

      const resetDepth = (element: HTMLElement | null) => {
        if (!element) return;
        const state = depthStates.get(element);
        if (!state) return;
        state.targetX = 0;
        state.targetY = 0;
        state.targetSheenX = 50;
        state.targetSheenY = 50;
        state.active = false;
        element.dataset.pointerDepthActive = "false";
      };

      const updateTargets = (
        eventTarget: Element | null,
        clientX: number,
        clientY: number,
      ) => {
        const nextInteractive =
          eventTarget?.closest<HTMLElement>(INTERACTIVE_SELECTOR) ?? null;
        const nextMagnetic =
          eventTarget?.closest<HTMLElement>(MAGNETIC_SELECTOR) ?? null;
        const nextDepth =
          eventTarget?.closest<HTMLElement>(DEPTH_SELECTOR) ?? null;

        if (nextInteractive !== activeInteractive) {
          activeInteractive = nextInteractive;
          root.dataset.interactive = String(Boolean(nextInteractive));
          root.dataset.nativeText = String(
            Boolean(
              nextInteractive?.matches(
                "input:not([type='range']), textarea, [contenteditable='true']",
              ),
            ),
          );
          label.textContent = cursorLabel(nextInteractive);
        }

        if (nextMagnetic !== activeMagnetic) {
          resetMagnetic(activeMagnetic);
          activeMagnetic = nextMagnetic;
        }

        if (nextDepth !== activeDepth) {
          resetDepth(activeDepth);
          activeDepth = nextDepth;
        }

        if (activeMagnetic) {
          const bounds = activeMagnetic.getBoundingClientRect();
          const state = magneticStates.get(activeMagnetic) ?? {
            x: 0,
            y: 0,
            targetX: 0,
            targetY: 0,
          };
          const localX = (clientX - bounds.left) / bounds.width - 0.5;
          const localY = (clientY - bounds.top) / bounds.height - 0.5;
          state.targetX = Math.max(-5, Math.min(5, localX * 8));
          state.targetY = Math.max(-4, Math.min(4, localY * 6));
          magneticStates.set(activeMagnetic, state);
        }

        if (activeDepth) {
          const bounds = activeDepth.getBoundingClientRect();
          const state = depthStates.get(activeDepth) ?? {
            x: 0,
            y: 0,
            targetX: 0,
            targetY: 0,
            sheenX: 50,
            sheenY: 50,
            targetSheenX: 50,
            targetSheenY: 50,
            active: true,
          };
          const localX = Math.max(
            0,
            Math.min(1, (clientX - bounds.left) / bounds.width),
          );
          const localY = Math.max(
            0,
            Math.min(1, (clientY - bounds.top) / bounds.height),
          );
          state.targetX = (localY - 0.5) * -1.9;
          state.targetY = (localX - 0.5) * 2.4;
          state.targetSheenX = localX * 100;
          state.targetSheenY = localY * 100;
          state.active = true;
          activeDepth.dataset.pointerDepthActive = "true";
          depthStates.set(activeDepth, state);
        }
      };

      const onPointerMove = (event: PointerEvent) => {
        if (event.pointerType === "touch") return;
        pointer.x = event.clientX;
        pointer.y = event.clientY;
        dot.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0)`;
        if (!visible) {
          visible = true;
          ring.x = pointer.x;
          ring.y = pointer.y;
          light.x = pointer.x;
          light.y = pointer.y;
          root.dataset.visible = "true";
        }
        updateTargets(
          event.target instanceof Element ? event.target : null,
          event.clientX,
          event.clientY,
        );
        requestTick();
      };

      const onViewportMove = () => {
        if (!visible) return;
        refreshTargets = true;
        requestTick();
      };

      const onPointerDown = () => {
        pressed = true;
        root.dataset.pressed = "true";
        requestTick();
      };

      const onPointerUp = () => {
        pressed = false;
        root.dataset.pressed = "false";
        requestTick();
      };

      const onPointerLeave = () => {
        visible = false;
        pressed = false;
        root.dataset.visible = "false";
        root.dataset.pressed = "false";
        root.dataset.interactive = "false";
        root.dataset.nativeText = "false";
        label.textContent = "";
        resetMagnetic(activeMagnetic);
        resetDepth(activeDepth);
        activeInteractive = null;
        activeMagnetic = null;
        activeDepth = null;
        requestTick();
      };

      const onVisibilityChange = () => {
        if (document.hidden) onPointerLeave();
      };

      function tick() {
        frame = 0;
        if (refreshTargets) {
          refreshTargets = false;
          updateTargets(
            document.elementFromPoint(pointer.x, pointer.y),
            pointer.x,
            pointer.y,
          );
        }
        previousRing.x = ring.x;
        previousRing.y = ring.y;
        ring.x = damp(ring.x, pointer.x, pressed ? 0.28 : 0.18);
        ring.y = damp(ring.y, pointer.y, pressed ? 0.28 : 0.18);
        light.x = damp(light.x, pointer.x, 0.075);
        light.y = damp(light.y, pointer.y, 0.075);

        const velocityX = ring.x - previousRing.x;
        const velocityY = ring.y - previousRing.y;
        const velocity = Math.min(1, Math.hypot(velocityX, velocityY) / 34);
        const angle = Math.atan2(velocityY, velocityX);
        const stretchX = pressed ? 0.86 : 1 + velocity * 0.14;
        const stretchY = pressed ? 0.86 : 1 - velocity * 0.07;

        reticle!.style.transform = `translate3d(${ring.x}px, ${ring.y}px, 0) rotate(${angle}rad) scale(${stretchX}, ${stretchY})`;
        glow!.style.transform = `translate3d(${light.x}px, ${light.y}px, 0)`;
        label!.style.rotate = `${-angle}rad`;

        const worldX =
          -((light.x / Math.max(window.innerWidth, 1) - 0.5) * 14);
        const worldY =
          -((light.y / Math.max(window.innerHeight, 1) - 0.5) * 10);
        document.documentElement.style.setProperty(
          "--pointer-world-x",
          `${worldX.toFixed(2)}px`,
        );
        document.documentElement.style.setProperty(
          "--pointer-world-y",
          `${worldY.toFixed(2)}px`,
        );

        let needsMoreFrames =
          !almostStill(ring.x, pointer.x) ||
          !almostStill(ring.y, pointer.y) ||
          !almostStill(light.x, pointer.x) ||
          !almostStill(light.y, pointer.y);

        magneticStates.forEach((state, element) => {
          state.x = damp(state.x, state.targetX, 0.2);
          state.y = damp(state.y, state.targetY, 0.2);
          element.style.setProperty(
            "--pointer-magnet-x",
            `${state.x.toFixed(2)}px`,
          );
          element.style.setProperty(
            "--pointer-magnet-y",
            `${state.y.toFixed(2)}px`,
          );
          const settled =
            almostStill(state.x, state.targetX) &&
            almostStill(state.y, state.targetY);
          needsMoreFrames ||= !settled;
          if (
            element !== activeMagnetic &&
            settled &&
            state.targetX === 0 &&
            state.targetY === 0
          ) {
            element.style.removeProperty("--pointer-magnet-x");
            element.style.removeProperty("--pointer-magnet-y");
            magneticStates.delete(element);
          }
        });

        depthStates.forEach((state, element) => {
          state.x = damp(state.x, state.targetX, 0.14);
          state.y = damp(state.y, state.targetY, 0.14);
          state.sheenX = damp(state.sheenX, state.targetSheenX, 0.14);
          state.sheenY = damp(state.sheenY, state.targetSheenY, 0.14);
          element.style.setProperty(
            "--pointer-tilt-x",
            `${state.x.toFixed(3)}deg`,
          );
          element.style.setProperty(
            "--pointer-tilt-y",
            `${state.y.toFixed(3)}deg`,
          );
          element.style.setProperty(
            "--pointer-sheen-x",
            `${state.sheenX.toFixed(2)}%`,
          );
          element.style.setProperty(
            "--pointer-sheen-y",
            `${state.sheenY.toFixed(2)}%`,
          );
          const settled =
            almostStill(state.x, state.targetX) &&
            almostStill(state.y, state.targetY) &&
            almostStill(state.sheenX, state.targetSheenX) &&
            almostStill(state.sheenY, state.targetSheenY);
          needsMoreFrames ||= !settled;
          if (!state.active && settled) {
            element.style.removeProperty("--pointer-tilt-x");
            element.style.removeProperty("--pointer-tilt-y");
            element.style.removeProperty("--pointer-sheen-x");
            element.style.removeProperty("--pointer-sheen-y");
            element.removeAttribute("data-pointer-depth-active");
            depthStates.delete(element);
          }
        });

        if (needsMoreFrames) requestTick();
      }

      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("pointerdown", onPointerDown, { passive: true });
      window.addEventListener("pointerup", onPointerUp, { passive: true });
      document.addEventListener("scroll", onViewportMove, {
        capture: true,
        passive: true,
      });
      window.addEventListener("resize", onViewportMove, { passive: true });
      document.documentElement.addEventListener(
        "pointerleave",
        onPointerLeave,
      );
      document.addEventListener("visibilitychange", onVisibilityChange);

      return () => {
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("pointerdown", onPointerDown);
        window.removeEventListener("pointerup", onPointerUp);
        document.removeEventListener("scroll", onViewportMove, {
          capture: true,
        });
        window.removeEventListener("resize", onViewportMove);
        document.documentElement.removeEventListener(
          "pointerleave",
          onPointerLeave,
        );
        document.removeEventListener("visibilitychange", onVisibilityChange);
        cancelAnimationFrame(frame);
        magneticStates.forEach((_, element) => {
          element.style.removeProperty("--pointer-magnet-x");
          element.style.removeProperty("--pointer-magnet-y");
        });
        depthStates.forEach((_, element) => {
          element.style.removeProperty("--pointer-tilt-x");
          element.style.removeProperty("--pointer-tilt-y");
          element.style.removeProperty("--pointer-sheen-x");
          element.style.removeProperty("--pointer-sheen-y");
          element.removeAttribute("data-pointer-depth-active");
        });
        document.documentElement.classList.remove("has-spatial-pointer");
        document.documentElement.style.removeProperty("--pointer-world-x");
        document.documentElement.style.removeProperty("--pointer-world-y");
        root.dataset.enabled = "false";
        root.dataset.visible = "false";
        root.dataset.interactive = "false";
        root.dataset.nativeText = "false";
        root.dataset.pressed = "false";
      };
    };

    const syncExperience = () => {
      stopActiveExperience?.();
      stopActiveExperience = undefined;
      if (finePointer.matches && !reducedMotion.matches) {
        stopActiveExperience = start();
      }
    };

    syncExperience();
    finePointer.addEventListener("change", syncExperience);
    reducedMotion.addEventListener("change", syncExperience);

    return () => {
      finePointer.removeEventListener("change", syncExperience);
      reducedMotion.removeEventListener("change", syncExperience);
      stopActiveExperience?.();
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className="pointer-experience"
      data-enabled="false"
      data-visible="false"
      data-interactive="false"
      data-native-text="false"
      data-pressed="false"
      aria-hidden="true"
    >
      <div ref={glowRef} className="pointer-light" />
      <div ref={reticleRef} className="pointer-reticle">
        <span ref={labelRef} className="pointer-label" />
      </div>
      <div ref={dotRef} className="pointer-dot" />
    </div>
  );
}
