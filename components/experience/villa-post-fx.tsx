"use client";

import {
  Bloom,
  DepthOfField,
  EffectComposer,
  Noise,
  SMAA,
  Vignette,
} from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";

type VillaPostFxProps = {
  activeChapter: number;
  compact: boolean;
};

/**
 * A deliberately quiet grade. Light fixtures bloom, the interior detail frame
 * gains a shallow focus plane, and the edge falloff keeps the eye on the villa.
 */
export function VillaPostFx({
  activeChapter,
  compact,
}: VillaPostFxProps) {
  if (compact) return null;

  const interiorFocus =
    activeChapter === 4 || activeChapter === 5
      ? 0.16
      : activeChapter === 8
        ? 0.06
        : 0;
  const bloomIntensity =
    activeChapter === 6 ? 0.28 : activeChapter >= 7 ? 0.16 : 0.032;

  return (
    <EffectComposer
      multisampling={0}
      enableNormalPass={false}
      resolutionScale={1}
    >
      <SMAA />
      <Bloom
        mipmapBlur
        intensity={bloomIntensity}
        luminanceThreshold={0.86}
        luminanceSmoothing={0.14}
      />
      <DepthOfField
        focusDistance={0.016}
        focalLength={0.012}
        bokehScale={interiorFocus}
        resolutionScale={0.68}
      />
      <Noise
        premultiply
        blendFunction={BlendFunction.SOFT_LIGHT}
        opacity={0.014}
      />
      <Vignette
        eskil={false}
        offset={0.24}
        darkness={0.27}
      />
    </EffectComposer>
  );
}
