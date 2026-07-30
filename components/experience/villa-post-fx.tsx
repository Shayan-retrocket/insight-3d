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
  const interiorFocus = activeChapter === 4 ? 0.045 : 0;
  const bloomIntensity =
    activeChapter === 6 ? (compact ? 0.17 : 0.32) : compact ? 0.035 : 0.06;

  return (
    <EffectComposer
      multisampling={0}
      enableNormalPass={false}
      resolutionScale={compact ? 0.72 : 1}
    >
      <SMAA />
      <Bloom
        mipmapBlur
        intensity={bloomIntensity}
        luminanceThreshold={0.9}
        luminanceSmoothing={0.18}
      />
      {!compact ? (
        <DepthOfField
          focusDistance={0.012}
          focalLength={0.008}
          bokehScale={interiorFocus}
          resolutionScale={0.72}
        />
      ) : (
        <></>
      )}
      <Noise
        premultiply
        blendFunction={BlendFunction.SOFT_LIGHT}
        opacity={compact ? 0.018 : 0.028}
      />
      <Vignette
        eskil={false}
        offset={0.14}
        darkness={compact ? 0.34 : 0.46}
      />
    </EffectComposer>
  );
}
