import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy & accessibility",
  description:
    "How the Insight concept handles camera access, form data, motion preferences and accessible alternatives.",
};

const sections = [
  {
    label: "Camera & hand control",
    title: "Permission stays in your hands.",
    body: [
      "The gesture villa never starts your camera automatically. It asks only after you select “Enable hand control,” and your browser shows its own permission prompt.",
      "Hand landmarks are calculated on your device. Camera frames are not uploaded, recorded or stored by this site. Stop Camera, leaving the page or hiding the tab ends the stream.",
    ],
  },
  {
    label: "Forms & personal data",
    title: "There is no site database.",
    body: [
      "Insight is a front-end concept with no backend. The enquiry form prepares a message in your own email app; the website itself does not receive or store what you type.",
      "All listings, prices, addresses, phone numbers and contact details shown here are fictional demonstration content and are not monitored.",
    ],
  },
  {
    label: "Accessibility",
    title: "The experience has another door.",
    body: [
      "Every gesture has visible screen, touch and keyboard controls. The villa can be explored without a camera, and motion is removed when your device requests reduced motion.",
      "The site includes semantic headings, labelled controls, focus states, skip navigation and responsive layouts. If WebGL is unavailable, architectural poster art keeps the content readable.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <div className="inner-page policy-page">
      <header
        className="policy-hero section-shell depth-section"
        data-depth-section
      >
        <p className="eyebrow">Privacy &amp; accessibility · Plain language</p>
        <h1>
          Your view.
          <br />
          Your choice.
        </h1>
        <p>
          Insight is designed to feel immersive without hiding what the
          technology does.
        </p>
      </header>

      <section
        className="policy-grid section-shell depth-section"
        aria-label="Policy details"
        data-depth-section
      >
        {sections.map((section, index) => (
          <article key={section.label}>
            <p className="eyebrow">
              0{index + 1} · {section.label}
            </p>
            <h2>{section.title}</h2>
            {section.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </article>
        ))}
      </section>

      <section
        className="policy-actions section-shell depth-section"
        data-depth-section
      >
        <Link className="button primary dark" href="/villa">
          See the consent screen <ArrowUpRight size={18} aria-hidden="true" />
        </Link>
        <Link className="text-link" href="/residences">
          Explore without camera <ArrowUpRight size={18} aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
