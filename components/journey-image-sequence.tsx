"use client";

import { useEffect, useMemo, useRef } from "react";
import type { MutableRefObject } from "react";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import {
  ClampToEdgeWrapping,
  LinearFilter,
  NoToneMapping,
  ShaderMaterial,
  SRGBColorSpace,
  TextureLoader,
  Vector2,
} from "three";

const FRAME_URLS = [
  "/properties/aster-house.webp",
  "/properties/aster-house-approach-v2.webp",
  "/properties/aster-house-threshold-v2.webp",
  "/properties/villa-interior.webp",
];

const IMAGE_SIZE = new Vector2(1672, 941);

const vertexShader = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  precision highp float;

  uniform sampler2D uFrame0;
  uniform sampler2D uFrame1;
  uniform sampler2D uFrame2;
  uniform sampler2D uFrame3;
  uniform vec2 uViewport;
  uniform vec2 uImageSize;
  uniform float uProgress;
  uniform float uMotionScale;

  varying vec2 vUv;

  vec2 coverUv(vec2 uv) {
    float viewportAspect = uViewport.x / max(uViewport.y, 1.0);
    float imageAspect = uImageSize.x / max(uImageSize.y, 1.0);
    vec2 scale = vec2(1.0);

    if (viewportAspect > imageAspect) {
      scale.y = imageAspect / viewportAspect;
    } else {
      scale.x = viewportAspect / imageAspect;
    }

    return (uv - 0.5) * scale + 0.5;
  }

  vec4 sampleFrame(float index, vec2 uv) {
    vec2 safeUv = clamp(uv, vec2(0.001), vec2(0.999));

    if (index < 0.5) {
      return texture2D(uFrame0, safeUv);
    }
    if (index < 1.5) {
      return texture2D(uFrame1, safeUv);
    }
    if (index < 2.5) {
      return texture2D(uFrame2, safeUv);
    }
    return texture2D(uFrame3, safeUv);
  }

  float frameLuma(vec3 color) {
    return dot(color, vec3(0.2126, 0.7152, 0.0722));
  }

  void main() {
    float progress = clamp(uProgress, 0.0, 1.0);
    float frameIndex = 0.0;
    float nextFrameIndex = 1.0;
    float transition = smoothstep(0.055, 0.145, progress);

    if (progress >= 0.36 && progress < 0.68) {
      frameIndex = 1.0;
      nextFrameIndex = 2.0;
      transition = smoothstep(0.365, 0.46, progress);
    } else if (progress >= 0.68) {
      frameIndex = 2.0;
      nextFrameIndex = 3.0;
      transition = smoothstep(0.69, 0.79, progress);
    }

    vec2 uv = coverUv(vUv);
    vec2 centerVector = uv - 0.5;

    // A subtle lens push supports the forward architectural journey without
    // changing the photographic character of the source frames.
    float zoom = 1.0 + progress * 0.045 * uMotionScale;
    uv = 0.5 + centerVector / zoom;

    vec4 currentBase = sampleFrame(frameIndex, uv);
    vec4 nextBase = sampleFrame(nextFrameIndex, uv);
    float depth =
      mix(frameLuma(currentBase.rgb), frameLuma(nextBase.rgb), transition) - 0.5;

    // Luminance acts as a restrained depth proxy. The displacement stays
    // radial and sub-pixel at ordinary DPRs, avoiding synthetic warping.
    vec2 depthOffset =
      (uv - 0.5) * depth * 0.018 * uMotionScale;
    vec2 travel = vec2(-0.0045, 0.0025) * uMotionScale;
    float currentPush = 1.0 + transition * 0.08 * uMotionScale;
    float nextPush = 1.06 - transition * 0.06 * uMotionScale;
    vec2 currentUv =
      0.5 + (uv - 0.5) / currentPush + depthOffset + travel * transition;
    vec2 nextUv =
      0.5 + (uv - 0.5) / nextPush + depthOffset - travel * (1.0 - transition);

    vec3 currentColor = sampleFrame(frameIndex, currentUv).rgb;
    vec3 nextColor = sampleFrame(nextFrameIndex, nextUv).rgb;
    float wipeAxis =
      clamp(0.82 * (1.0 - uv.x) + 0.18 * uv.y, 0.0, 1.0);
    float wipeFeather = mix(0.001, 0.08, uMotionScale);
    float spatialTransition = smoothstep(
      wipeAxis - wipeFeather,
      wipeAxis + wipeFeather,
      transition
    );
    vec3 color = mix(currentColor, nextColor, spatialTransition);

    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

export type JourneyImageSequenceProps = {
  progressRef: MutableRefObject<number>;
  reducedMotion?: boolean;
};

function SequencePlane({
  progressRef,
  reducedMotion = false,
}: JourneyImageSequenceProps) {
  const materialRef = useRef<ShaderMaterial>(null);
  const loadedTextures = useLoader(TextureLoader, FRAME_URLS);
  const { invalidate, size } = useThree();

  const textures = useMemo(
    () =>
      loadedTextures.map((source) => {
        const texture = source.clone();
        texture.colorSpace = SRGBColorSpace;
        texture.wrapS = ClampToEdgeWrapping;
        texture.wrapT = ClampToEdgeWrapping;
        texture.minFilter = LinearFilter;
        texture.magFilter = LinearFilter;
        texture.needsUpdate = true;
        return texture;
      }),
    [loadedTextures],
  );

  useEffect(
    () => () => {
      for (const texture of textures) {
        texture.dispose();
      }
    },
    [textures],
  );

  useEffect(() => {
    let frame = 0;
    const requestFrame = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        invalidate();
        frame = 0;
      });
    };

    requestFrame();
    window.addEventListener("scroll", requestFrame, { passive: true });
    window.addEventListener("resize", requestFrame);
    return () => {
      window.removeEventListener("scroll", requestFrame);
      window.removeEventListener("resize", requestFrame);
      cancelAnimationFrame(frame);
    };
  }, [invalidate]);

  const uniforms = useMemo(
    () => ({
      uFrame0: { value: textures[0] },
      uFrame1: { value: textures[1] },
      uFrame2: { value: textures[2] },
      uFrame3: { value: textures[3] },
      uViewport: { value: new Vector2(1, 1) },
      uImageSize: { value: IMAGE_SIZE.clone() },
      uProgress: { value: 0 },
      uMotionScale: { value: reducedMotion ? 0 : 1 },
    }),
    [reducedMotion, textures],
  );

  useFrame(() => {
    const material = materialRef.current;
    if (!material) {
      return;
    }

    const normalizedProgress = Math.min(
      1,
      Math.max(0, progressRef.current),
    );
    material.uniforms.uProgress.value = reducedMotion
      ? Math.round(normalizedProgress * 3) / 3
      : normalizedProgress;
    material.uniforms.uMotionScale.value = reducedMotion ? 0 : 1;
    material.uniforms.uViewport.value.set(size.width, size.height);
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={materialRef}
        depthTest={false}
        depthWrite={false}
        fragmentShader={fragmentShader}
        toneMapped={false}
        transparent
        uniforms={uniforms}
        vertexShader={vertexShader}
      />
    </mesh>
  );
}

export function JourneyImageSequence(
  props: JourneyImageSequenceProps,
) {
  return (
    <Canvas
      aria-hidden="true"
      camera={{ position: [0, 0, 1], near: 0.1, far: 2 }}
      dpr={[1, 1.5]}
      frameloop="demand"
      gl={{
        alpha: true,
        antialias: false,
        outputColorSpace: SRGBColorSpace,
        powerPreference: "high-performance",
        premultipliedAlpha: false,
        toneMapping: NoToneMapping,
      }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
      }}
      style={{
        background: "transparent",
        height: "100%",
        inset: 0,
        pointerEvents: "none",
        position: "absolute",
        width: "100%",
      }}
    >
      <SequencePlane {...props} />
    </Canvas>
  );
}

export default JourneyImageSequence;
