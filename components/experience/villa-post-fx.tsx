"use client";

import {
  Bloom,
  EffectComposer,
} from "@react-three/postprocessing";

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

  const bloomIntensity =
    activeChapter === 6 ? 0.28 : activeChapter >= 7 ? 0.16 : 0.032;

  return (
    <EffectComposer
      multisampling={0}
      enableNormalPass={false}
      resolutionScale={0.72}
    >
      <Bloom
        mipmapBlur
        intensity={bloomIntensity}
        luminanceThreshold={0.86}
        luminanceSmoothing={0.14}
      />
    </EffectComposer>
  );
}
