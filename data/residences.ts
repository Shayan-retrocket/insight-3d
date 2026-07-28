export type Residence = {
  slug: string;
  name: string;
  image: string;
  location: string;
  region: string;
  type: "Villa" | "Apartment" | "Penthouse";
  price: string;
  beds: number;
  baths: number;
  area: string;
  plot?: string;
  availability: string;
  summary: string;
  statement: string;
  palette: [string, string, string];
  features: string[];
};

export const residences: Residence[] = [
  {
    slug: "aster-house",
    name: "Aster House",
    image: "/properties/aster-house.webp",
    location: "Esentepe Ridge",
    region: "North Coast",
    type: "Villa",
    price: "€2.85M",
    beds: 4,
    baths: 5,
    area: "468 m²",
    plot: "1,240 m²",
    availability: "Completion Q3 2027",
    summary: "White stone, shaded courts, one uninterrupted sea line.",
    statement:
      "A quiet ridge house designed around a single long horizon, with every room opening to salt air and warm limestone.",
    palette: ["#d9cfbd", "#789b94", "#131917"],
    features: [
      "18 m horizon pool",
      "Sunken olive court",
      "Private arrival gallery",
      "Passive cross ventilation",
    ],
  },
  {
    slug: "solace-penthouse",
    name: "Solace Penthouse",
    image: "/properties/solace-penthouse.webp",
    location: "Limassol Marina",
    region: "South Coast",
    type: "Penthouse",
    price: "€1.95M",
    beds: 3,
    baths: 4,
    area: "286 m²",
    availability: "Ready to move",
    summary: "A sunset room suspended above the harbour.",
    statement:
      "A top-floor residence shaped by evening light, with retractable glass and a planted terrace running its full length.",
    palette: ["#c8a879", "#6e7d87", "#181614"],
    features: [
      "Private lift lobby",
      "Wraparound terrace",
      "Marina berth option",
      "Custom walnut kitchen",
    ],
  },
  {
    slug: "courtyard-seven",
    name: "Courtyard N°7",
    image: "/properties/courtyard-seven.webp",
    location: "Old Nicosia",
    region: "Capital",
    type: "Villa",
    price: "€890K",
    beds: 3,
    baths: 3,
    area: "242 m²",
    plot: "410 m²",
    availability: "Restoration complete",
    summary: "An old stone shell with a new garden room.",
    statement:
      "Historic walls hold a contemporary sequence of courtyards, screened light and cool rooms for long summer afternoons.",
    palette: ["#b8906e", "#8d9d7b", "#201915"],
    features: [
      "Restored sandstone",
      "Citrus courtyard",
      "Garden studio",
      "Walkable old quarter",
    ],
  },
  {
    slug: "tidal-house",
    name: "Tidal House",
    image: "/properties/tidal-house.webp",
    location: "Paphos Cliffs",
    region: "West Coast",
    type: "Villa",
    price: "€3.40M",
    beds: 5,
    baths: 6,
    area: "615 m²",
    plot: "1,780 m²",
    availability: "Private release",
    summary: "A gallery stair descends through a salt garden.",
    statement:
      "Carved into coastal rock, Tidal House reveals itself slowly—from a discreet stone line to a luminous sea-facing pavilion.",
    palette: ["#b8b8ae", "#688f9b", "#141719"],
    features: [
      "Cliff-edge pavilion",
      "Salt garden",
      "Wellness floor",
      "Guest courtyard",
    ],
  },
  {
    slug: "vale-residences",
    name: "Vale Residences",
    image: "/properties/vale-residences.webp",
    location: "Larnaca Salt Lake",
    region: "East Coast",
    type: "Apartment",
    price: "From €620K",
    beds: 2,
    baths: 2,
    area: "138 m²",
    availability: "7 of 12 available",
    summary: "Twelve quiet apartments facing the migration path.",
    statement:
      "Deep balconies, pale brick and softly filtered rooms frame the changing light over the salt lake.",
    palette: ["#d7c9ad", "#9a9885", "#171713"],
    features: [
      "Lake-facing loggia",
      "Shared herb garden",
      "Resident workshop",
      "Low-energy envelope",
    ],
  },
  {
    slug: "olive-line",
    name: "Olive Line",
    image: "/properties/olive-line.webp",
    location: "Kyrenia Foothills",
    region: "North Ridge",
    type: "Villa",
    price: "€1.25M",
    beds: 3,
    baths: 4,
    area: "326 m²",
    plot: "980 m²",
    availability: "Completion Q1 2027",
    summary: "One long roof, one old olive court.",
    statement:
      "A low-slung family home that follows the contour of the hill and keeps a century-old olive tree at its centre.",
    palette: ["#c8bea2", "#6d7556", "#191a14"],
    features: [
      "Ancient olive court",
      "Mountain library",
      "Natural swimming pond",
      "Solar canopy",
    ],
  },
];

export const featuredResidence = residences[0];

export function getResidence(slug: string) {
  return residences.find((residence) => residence.slug === slug);
}
