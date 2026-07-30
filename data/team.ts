export type TeamMember = Readonly<{
  name: string;
  initials: string;
  role: string;
  focus: string;
}>;

export const teamMembers = [
  {
    name: "Shayan A.",
    initials: "SA",
    role: "Founder · Property curator",
    focus:
      "Shapes the brief, reads the site and keeps every shortlist personal.",
  },
  {
    name: "Eleni Marinos",
    initials: "EM",
    role: "Design director",
    focus:
      "Translates plans into light, material and the rhythm of an ordinary day.",
  },
  {
    name: "Nadia Demetriou",
    initials: "ND",
    role: "Architectural research",
    focus:
      "Checks context, planning and construction before beauty gets a vote.",
  },
  {
    name: "Maya Haddad",
    initials: "MH",
    role: "Client experience",
    focus:
      "Turns long wish lists into calm decisions and clear private viewings.",
  },
  {
    name: "Theo Constantinou",
    initials: "TC",
    role: "Spatial technology",
    focus:
      "Builds the digital models that let clients enter a home before arrival.",
  },
] as const satisfies readonly TeamMember[];
