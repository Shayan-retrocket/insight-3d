import type { Metadata } from "next";
import { GestureVillaExperience } from "@/components/gesture-villa-experience";

export const metadata: Metadata = {
  title: "Gesture Villa",
  description:
    "Enter a full-screen 3D villa with optional, explicit-consent two-finger hand control and complete screen alternatives.",
};

export default function VillaPage() {
  return <GestureVillaExperience />;
}
