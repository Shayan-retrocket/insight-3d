import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";
import { ArrowUpRight, Clock3, MapPin, Phone } from "lucide-react";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Start a private, no-pressure conversation with the fictional Insight property studio.",
};

export default function ContactPage() {
  return (
    <div className="inner-page contact-page">
      <header
        className="contact-hero section-shell depth-section"
        data-depth-section
      >
        <div>
          <p className="eyebrow">Private enquiries</p>
          <h1>
            Start with
            <br />
            how you want to live.
          </h1>
        </div>
        <p>
          Tell us what has not appeared in the search filters: the pace, the
          light, the people and the ordinary day you are choosing for.
        </p>
      </header>

      <section
        className="contact-body section-shell depth-section"
        data-depth-section
      >
        <ContactForm />
        <aside className="contact-aside">
          <div className="contact-floorplan" aria-hidden="true">
            <span className="plan-room room-a" />
            <span className="plan-room room-b" />
            <span className="plan-room room-c" />
            <span className="plan-court" />
            <i>I/</i>
          </div>
          <div className="contact-details">
            <div>
              <MapPin size={18} />
              <p>
                18 Seafront Lane
                <br />
                Limassol 3042
                <br />
                Cyprus · concept address
              </p>
            </div>
            <div>
              <Phone size={18} />
              <p>
                <a href="tel:+35725555018">+357 25 555 018</a>
                <br />
                <a href="mailto:hello@insight.estate">
                  hello@insight.estate
                </a>
              </p>
            </div>
            <div>
              <Clock3 size={18} />
              <p>
                Private appointments
                <br />
                Monday—Saturday
              </p>
            </div>
          </div>
          <a
            className="text-link"
            href="https://maps.google.com/?q=Limassol%20Cyprus"
            target="_blank"
            rel="noreferrer"
          >
            Open Limassol map <ArrowUpRight size={18} />
          </a>
        </aside>
      </section>
    </div>
  );
}
