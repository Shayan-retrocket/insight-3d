export type Vec3 = readonly [x: number, y: number, z: number];

export type VillaChapterId =
  | "arrival"
  | "courtyard"
  | "water"
  | "threshold"
  | "interior"
  | "gesture"
  | "dusk-return";

export type ChapterAlignment = "left" | "right";

export type ChapterRange = Readonly<{
  start: number;
  end: number;
}>;

export type CameraPose = Readonly<{
  position: Vec3;
  target: Vec3;
}>;

export type ChapterAction = Readonly<{
  label: string;
  href: string;
}>;

export type VillaStoryChapter = Readonly<{
  id: VillaChapterId;
  number: string;
  label: string;
  eyebrow: string;
  title: string;
  description: string;
  alignment: ChapterAlignment;
  range: ChapterRange;
  desktop: CameraPose;
  mobile: CameraPose;
  action?: ChapterAction;
}>;

/**
 * One continuous route through a single villa and landscape.
 * Camera stops move from the ridge, through the house, then back outside.
 */
export const VILLA_STORY_CHAPTERS = [
  {
    id: "arrival",
    number: "01",
    label: "Arrival",
    eyebrow: "Esentepe ridge · Cyprus",
    title: "A quieter way home.",
    description:
      "Begin above the sea, where limestone, olive trees and open sky frame the villa.",
    alignment: "left",
    range: { start: 0, end: 0.12 },
    desktop: {
      position: [13.8, 7.1, 19.4],
      target: [0, 1.7, 0.3],
    },
    mobile: {
      position: [8.2, 5.7, 19.2],
      target: [0.5, 1.9, 0.4],
    },
    action: {
      label: "Begin the journey",
      href: "#courtyard",
    },
  },
  {
    id: "courtyard",
    number: "02",
    label: "Courtyard",
    eyebrow: "Shade and stone",
    title: "Arrival becomes a pause.",
    description:
      "A sheltered court slows the pace before the house opens toward the coast.",
    alignment: "right",
    range: { start: 0.12, end: 0.27 },
    desktop: {
      position: [8.6, 3.9, 13.2],
      target: [-0.5, 1.3, 1],
    },
    mobile: {
      position: [5.5, 3.5, 13.4],
      target: [-0.2, 1.5, 0.7],
    },
  },
  {
    id: "water",
    number: "03",
    label: "Water",
    eyebrow: "Pool edge · Sea line",
    title: "Follow the water.",
    description:
      "The pool draws one clear line from the living room to the horizon.",
    alignment: "left",
    range: { start: 0.27, end: 0.42 },
    desktop: {
      position: [5.4, 2.15, 10.2],
      target: [0, 1.05, 1.1],
    },
    mobile: {
      position: [3.7, 2.25, 10.5],
      target: [0.15, 1.1, 0.85],
    },
  },
  {
    id: "threshold",
    number: "04",
    label: "Threshold",
    eyebrow: "Glass and limestone",
    title: "Outside becomes inside.",
    description:
      "Stone gives way to glass. The coast stays in view as you cross the frame.",
    alignment: "right",
    range: { start: 0.42, end: 0.56 },
    desktop: {
      position: [2.8, 1.8, 5.7],
      target: [1.3, 1.25, -1.4],
    },
    mobile: {
      position: [2.05, 1.95, 6.4],
      target: [1.05, 1.35, -1.15],
    },
  },
  {
    id: "interior",
    number: "05",
    label: "Interior",
    eyebrow: "Oak and daylight",
    title: "Light shapes every room.",
    description:
      "Warm oak, soft stone and open rooms create an easy rhythm from morning to night.",
    alignment: "left",
    range: { start: 0.56, end: 0.72 },
    desktop: {
      position: [2.3, 1.65, 1.2],
      target: [0.7, 1.15, -1.9],
    },
    mobile: {
      position: [1.85, 1.85, 1.7],
      target: [0.75, 1.35, -1.75],
    },
  },
  {
    id: "gesture",
    number: "06",
    label: "Gesture",
    eyebrow: "Your point of view",
    title: "Explore it your way.",
    description:
      "Use two fingers to move closer or step back. Hand control starts only when you choose it.",
    alignment: "right",
    range: { start: 0.72, end: 0.86 },
    desktop: {
      position: [7.6, 6.8, 8],
      target: [0, 1.4, -0.2],
    },
    mobile: {
      position: [4.9, 6.3, 8.8],
      target: [0.3, 1.7, -0.2],
    },
    action: {
      label: "Open gesture villa",
      href: "/villa",
    },
  },
  {
    id: "dusk-return",
    number: "07",
    label: "Dusk return",
    eyebrow: "Esentepe ridge · 18:42",
    title: "Come back when the lights are on.",
    description:
      "Return at dusk, when the villa becomes a warm line above the sea.",
    alignment: "left",
    range: { start: 0.86, end: 1 },
    desktop: {
      position: [13.2, 6.8, 18.2],
      target: [0, 1.6, 0.1],
    },
    mobile: {
      position: [8.1, 5.4, 18.2],
      target: [0.45, 1.85, 0.15],
    },
    action: {
      label: "Request the private study",
      href: "/contact",
    },
  },
] as const satisfies readonly VillaStoryChapter[];

export const CHAPTER_RANGES: ReadonlyArray<
  Readonly<{ id: VillaChapterId; start: number; end: number }>
> = VILLA_STORY_CHAPTERS.map(
  ({ id, range }) => ({
    id,
    start: range.start,
    end: range.end,
  }),
);

export const DESKTOP_CAMERA_STOPS: ReadonlyArray<Vec3> =
  VILLA_STORY_CHAPTERS.map(
    ({ desktop }) => desktop.position,
  );

export const DESKTOP_TARGET_STOPS: ReadonlyArray<Vec3> =
  VILLA_STORY_CHAPTERS.map(
    ({ desktop }) => desktop.target,
  );

export const MOBILE_CAMERA_STOPS: ReadonlyArray<Vec3> =
  VILLA_STORY_CHAPTERS.map(
    ({ mobile }) => mobile.position,
  );

export const MOBILE_TARGET_STOPS: ReadonlyArray<Vec3> =
  VILLA_STORY_CHAPTERS.map(
    ({ mobile }) => mobile.target,
  );

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function clamp01(value: number) {
  return clamp(value, 0, 1);
}

export function smoothstep01(value: number) {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
}

export function lerp(start: number, end: number, amount: number) {
  return start + (end - start) * clamp01(amount);
}

export function lerpVec3(from: Vec3, to: Vec3, amount: number): Vec3 {
  const t = clamp01(amount);
  return [
    lerp(from[0], to[0], t),
    lerp(from[1], to[1], t),
    lerp(from[2], to[2], t),
  ];
}

export function chapterIndexAt(progress: number) {
  const value = clamp01(progress);
  const index = CHAPTER_RANGES.findIndex(
    ({ end }, rangeIndex) =>
      value < end || rangeIndex === CHAPTER_RANGES.length - 1,
  );

  return Math.max(0, index);
}

export function chapterProgressAt(
  progress: number,
  chapterIndex = chapterIndexAt(progress),
) {
  const safeIndex = Math.floor(
    clamp(chapterIndex, 0, CHAPTER_RANGES.length - 1),
  );
  const range = CHAPTER_RANGES[safeIndex];
  const length = Math.max(range.end - range.start, Number.EPSILON);

  return clamp01((clamp01(progress) - range.start) / length);
}

/**
 * Interpolates chapter stops with a smooth ease. The final chapter is a hold,
 * which gives the closing call to action a stable frame.
 */
export function interpolateStops(
  progress: number,
  stops: readonly Vec3[],
): Vec3 {
  if (stops.length === 0) return [0, 0, 0];
  if (stops.length === 1) return stops[0];

  const index = Math.min(chapterIndexAt(progress), stops.length - 1);
  const nextIndex = Math.min(index + 1, stops.length - 1);

  if (index === nextIndex) return stops[index];

  return lerpVec3(
    stops[index],
    stops[nextIndex],
    smoothstep01(chapterProgressAt(progress, index)),
  );
}
