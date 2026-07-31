"use client";

import { useGLTF } from "@react-three/drei";
import type { ThreeElements } from "@react-three/fiber";
import { useMemo } from "react";

const VILLA_MODEL_URL = "/models/insight-villa-static.glb";

type InsightVillaSceneProps = ThreeElements["group"] & {
  modelUrl?: string;
};

export function InsightVillaScene({
  modelUrl = VILLA_MODEL_URL,
  ...props
}: InsightVillaSceneProps) {
  const { scene } = useGLTF(modelUrl);
  const instance = useMemo(() => scene.clone(true), [scene]);

  return <primitive object={instance} {...props} />;
}
