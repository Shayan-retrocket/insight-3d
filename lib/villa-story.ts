export type Vec3 = readonly [x: number, y: number, z: number];

export type VillaChapterId =
  | "arrival"
  | "courtyard"
  | "water"
  | "threshold"
  | "interior"
  | "gesture"
  | "dusk-return"
  | "road"
  | "studio";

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

export type ChapterDetail = Readonly<{
  label: string;
  value: string;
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
  details: readonly ChapterDetail[];
  desktop: CameraPose;
  mobile: CameraPose;
  action?: ChapterAction;
}>;

/**
 * One continuous route through a single villa, its landscape and the studio
 * that selected it. The final road and office chapters keep the world intact.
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
    range: { start: 0, end: 0.0625 },
    details: [
      { label: "Interior", value: "520 m²" },
      { label: "Plot", value: "1,240 m²" },
      { label: "Suites", value: "04" },
    ],
    desktop: {
      position: [15.8, 4.85, 20.8],
      target: [0.15, 2.15, 0.7],
    },
    mobile: {
      position: [10.6, 4.9, 21.8],
      target: [0.45, 2.2, 0.65],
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
    title: "The courtyard slows the day.",
    description:
      "Follow the olive tree around the west side, where the entry sits in deep shade.",
    alignment: "right",
    range: { start: 0.0625, end: 0.1875 },
    details: [
      { label: "Orientation", value: "West court" },
      { label: "Canopy", value: "4.2 m" },
      { label: "Landscape", value: "Olive + sage" },
    ],
    desktop: {
      position: [-11.8, 3.2, 10.2],
      target: [-2.7, 1.55, 0.75],
    },
    mobile: {
      position: [-9.7, 3.4, 10.9],
      target: [-2.75, 1.65, 0.7],
    },
  },
  {
    id: "water",
    number: "03",
    label: "Water",
    eyebrow: "Pool and sea terrace",
    title: "Water opens the horizon.",
    description:
      "From the east side, the pool, glass rooms and upper terrace meet the sea.",
    alignment: "left",
    range: { start: 0.1875, end: 0.3125 },
    details: [
      { label: "Pool", value: "14.8 m" },
      { label: "Edge", value: "Infinity" },
      { label: "View", value: "Mediterranean" },
    ],
    desktop: {
      position: [15.4, 2.8, 14.2],
      target: [0.65, 1.4, 3.45],
    },
    mobile: {
      position: [15.5, 3.15, 16.2],
      target: [0.45, 1.55, 3.35],
    },
  },
  {
    id: "threshold",
    number: "04",
    label: "Threshold",
    eyebrow: "Oak entry · 1.35 m",
    title: "The door opens inward.",
    description:
      "Approach the oak pivot entrance as it opens. The route crosses the doorway—never the glass.",
    alignment: "right",
    range: { start: 0.3125, end: 0.4375 },
    details: [
      { label: "Pivot leaf", value: "1.35 m" },
      { label: "Finish", value: "Smoked oak" },
      { label: "Hardware", value: "Bronzed steel" },
    ],
    desktop: {
      position: [-3.4, 1.64, 6.4],
      target: [-3.4, 1.45, 1.7],
    },
    mobile: {
      position: [-3.4, 1.72, 7.1],
      target: [-3.4, 1.48, 1.7],
    },
  },
  {
    id: "interior",
    number: "05",
    label: "Interior",
    eyebrow: "Inside the entry",
    title: "Outside becomes inside.",
    description:
      "Pass through the oak doorway. Warm stone and soft light lead into the living room.",
    alignment: "left",
    range: { start: 0.4375, end: 0.5625 },
    details: [
      { label: "Floor", value: "Vein-cut stone" },
      { label: "Joinery", value: "Natural oak" },
      { label: "Lighting", value: "2700 K" },
    ],
    desktop: {
      position: [-3.28, 1.58, 0.82],
      target: [-1.35, 1.05, -1.45],
    },
    mobile: {
      position: [-3.24, 1.68, 1.02],
      target: [-1.25, 1.2, -1.35],
    },
  },
  {
    id: "gesture",
    number: "06",
    label: "Gesture",
    eyebrow: "Living and dining",
    title: "Explore it your way.",
    description:
      "Move from the sofa to the dining table. Open the private gesture villa when you want control.",
    alignment: "right",
    range: { start: 0.5625, end: 0.6875 },
    details: [
      { label: "Living", value: "Sea-facing" },
      { label: "Dining", value: "08 seats" },
      { label: "Kitchen", value: "Stone island" },
    ],
    desktop: {
      position: [2.95, 1.58, 0.72],
      target: [0.15, 1.05, -0.85],
    },
    mobile: {
      position: [2.6, 1.72, 1.05],
      target: [0.15, 1.25, -0.85],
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
    title: "The house returns in a new light.",
    description:
      "Step outside at dusk, when every room becomes a warm line above the sea.",
    alignment: "left",
    range: { start: 0.6875, end: 0.8125 },
    details: [
      { label: "Sunset", value: "18:42" },
      { label: "Glazing", value: "Low-iron" },
      { label: "Availability", value: "Private study" },
    ],
    desktop: {
      position: [-15.8, 5.2, 20.8],
      target: [0.15, 2.05, 0.85],
    },
    mobile: {
      position: [-11.5, 4.8, 21.2],
      target: [0.35, 2.15, 0.85],
    },
    action: {
      label: "Request the private study",
      href: "/contact",
    },
  },
  {
    id: "road",
    number: "08",
    label: "The road",
    eyebrow: "Villa to studio · 320 m",
    title: "The view pulls back.",
    description:
      "A car leaves the villa and follows the ridge toward the place where every Insight journey begins.",
    alignment: "right",
    range: { start: 0.8125, end: 0.9375 },
    details: [
      { label: "Drive", value: "320 m" },
      { label: "Vehicle", value: "Electric" },
      { label: "Destination", value: "Insight studio" },
    ],
    desktop: {
      position: [-5.5, 5.8, 15.5],
      target: [-22, 0.6, -3.8],
    },
    mobile: {
      position: [-2.2, 7.8, 20.4],
      target: [-21.2, 0.8, -3.5],
    },
  },
  {
    id: "studio",
    number: "09",
    label: "Insight studio",
    eyebrow: "About us · Five disciplines",
    title: "Meet the people behind the plan.",
    description:
      "The journey ends inside our office, where five specialists and one visiting client gather around the same villa.",
    alignment: "left",
    range: { start: 0.9375, end: 1 },
    details: [
      { label: "Team", value: "05" },
      { label: "People in room", value: "06" },
      { label: "Study model", value: "1:50" },
    ],
    desktop: {
      position: [-35.4, 2.45, -11.5],
      target: [-33, 1.55, -15.25],
    },
    mobile: {
      position: [-35.2, 2.75, -11.25],
      target: [-32, 1.6, -15.25],
    },
    action: {
      label: "Meet the studio",
      href: "/studio",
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

/**
 * A hidden doorway knot sits between Threshold and Interior. The camera first
 * crosses the oak opening on a straight line, then turns into the living room.
 */
export const CAMERA_STOP_PROGRESS = [
  0,
  1 / 8,
  2 / 8,
  3 / 8,
  0.4425,
  4 / 8,
  5 / 8,
  6 / 8,
  0.805,
  7 / 8,
  0.935,
  0.968,
  0.986,
  1,
] as const;

export const CAMERA_CHAPTER_STOP_INDEXES = [
  0, 1, 2, 3, 5, 6, 7, 9, 13,
] as const;

export const DESKTOP_CAMERA_STOPS: ReadonlyArray<Vec3> = [
  VILLA_STORY_CHAPTERS[0].desktop.position,
  VILLA_STORY_CHAPTERS[1].desktop.position,
  VILLA_STORY_CHAPTERS[2].desktop.position,
  VILLA_STORY_CHAPTERS[3].desktop.position,
  [-3.34, 1.6, 1.05],
  [0.1, 1.62, 1.45],
  VILLA_STORY_CHAPTERS[5].desktop.position,
  VILLA_STORY_CHAPTERS[6].desktop.position,
  [20, 17.5, 32],
  VILLA_STORY_CHAPTERS[7].desktop.position,
  [-19.5, 4.7, 1.8],
  [-32, 1.85, -8.25],
  [-32, 1.9, -11.25],
  VILLA_STORY_CHAPTERS[8].desktop.position,
];

export const DESKTOP_TARGET_STOPS: ReadonlyArray<Vec3> = [
  VILLA_STORY_CHAPTERS[0].desktop.target,
  VILLA_STORY_CHAPTERS[1].desktop.target,
  VILLA_STORY_CHAPTERS[2].desktop.target,
  VILLA_STORY_CHAPTERS[3].desktop.target,
  [-2.2, 1.28, -0.45],
  [-0.35, 1.08, -1.35],
  VILLA_STORY_CHAPTERS[5].desktop.target,
  VILLA_STORY_CHAPTERS[6].desktop.target,
  [-15.5, 0.8, -6],
  VILLA_STORY_CHAPTERS[7].desktop.target,
  [-32, 1.9, -14.8],
  [-32, 1.4, -13.8],
  [-32, 1.55, -15.25],
  VILLA_STORY_CHAPTERS[8].desktop.target,
];

export const MOBILE_CAMERA_STOPS: ReadonlyArray<Vec3> = [
  VILLA_STORY_CHAPTERS[0].mobile.position,
  VILLA_STORY_CHAPTERS[1].mobile.position,
  VILLA_STORY_CHAPTERS[2].mobile.position,
  VILLA_STORY_CHAPTERS[3].mobile.position,
  [-3.34, 1.7, 1.18],
  [-0.2, 1.72, 1.4],
  VILLA_STORY_CHAPTERS[5].mobile.position,
  VILLA_STORY_CHAPTERS[6].mobile.position,
  [17.5, 19.5, 10.5],
  VILLA_STORY_CHAPTERS[7].mobile.position,
  [-16.5, 6.2, 4.8],
  [-32, 2.1, -7.7],
  [-32, 2.15, -11.05],
  VILLA_STORY_CHAPTERS[8].mobile.position,
];

export const MOBILE_TARGET_STOPS: ReadonlyArray<Vec3> = [
  VILLA_STORY_CHAPTERS[0].mobile.target,
  VILLA_STORY_CHAPTERS[1].mobile.target,
  VILLA_STORY_CHAPTERS[2].mobile.target,
  VILLA_STORY_CHAPTERS[3].mobile.target,
  [-2.15, 1.35, -0.4],
  [-0.35, 1.2, -1.3],
  VILLA_STORY_CHAPTERS[5].mobile.target,
  VILLA_STORY_CHAPTERS[6].mobile.target,
  [-15.5, 0.8, -5.8],
  VILLA_STORY_CHAPTERS[7].mobile.target,
  [-32, 2, -14.6],
  [-32, 1.5, -13.8],
  [-32, 1.6, -15.25],
  VILLA_STORY_CHAPTERS[8].mobile.target,
];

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
 * Camera knots are evenly distributed across the physical story track.
 * This keeps each authored pose aligned with its equally spaced DOM chapter
 * while still easing continuously between rooms.
 */
export function interpolateStops(
  progress: number,
  stops: readonly Vec3[],
  stopProgress?: readonly number[],
): Vec3 {
  if (stops.length === 0) return [0, 0, 0];
  if (stops.length === 1) return stops[0];

  if (stopProgress?.length === stops.length) {
    const value = clamp01(progress);
    const index = Math.max(
      0,
      stopProgress.findIndex(
        (stop, stopIndex) =>
          value <= stop || stopIndex === stopProgress.length - 1,
      ) - 1,
    );
    const nextIndex = Math.min(index + 1, stops.length - 1);
    if (index === nextIndex) return stops[index];

    const start = stopProgress[index];
    const end = stopProgress[nextIndex];
    const amount = (value - start) / Math.max(end - start, Number.EPSILON);
    return lerpVec3(stops[index], stops[nextIndex], smoothstep01(amount));
  }

  const scaled = clamp01(progress) * (stops.length - 1);
  const index = Math.min(Math.floor(scaled), stops.length - 1);
  const nextIndex = Math.min(index + 1, stops.length - 1);

  if (index === nextIndex) return stops[index];

  return lerpVec3(stops[index], stops[nextIndex], smoothstep01(scaled - index));
}
