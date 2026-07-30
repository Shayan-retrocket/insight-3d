import { HomeExperience } from "@/components/experience/home-experience";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "A villa in motion",
  description:
    "Move from landscape to living room in one continuous 3D journey through Aster House.",
};

export default function Home() {
  return <HomeExperience />;
}
