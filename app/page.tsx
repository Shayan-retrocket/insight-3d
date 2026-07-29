import { HomeJourney } from "@/components/home-journey";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Architecture you can enter",
  description:
    "Scroll from landscape to living room in a continuous spatial journey through Aster House.",
};

export default function Home() {
  return <HomeJourney />;
}
