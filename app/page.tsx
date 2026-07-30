import { HomeExperience } from "@/components/experience/home-experience";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "A villa journey in motion",
  description:
    "Move from landscape to living room, then follow the road into the Insight studio in one continuous 3D journey.",
};

export default function Home() {
  return <HomeExperience />;
}
