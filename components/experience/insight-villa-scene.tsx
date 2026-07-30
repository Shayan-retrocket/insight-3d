"use client";

import { useGLTF } from "@react-three/drei";
import type { ThreeElements } from "@react-three/fiber";
import { useMemo } from "react";

const VILLA_MODEL_URL = "/models/insight-villa.glb";

export function InsightVillaScene(props: ThreeElements["group"]) {
  const { scene } = useGLTF(VILLA_MODEL_URL);
  const instance = useMemo(() => scene.clone(true), [scene]);

  return <primitive object={instance} {...props} />;
}
