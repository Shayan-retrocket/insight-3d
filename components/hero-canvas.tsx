"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import type { MutableRefObject } from "react";
import { useMemo, useRef } from "react";
import {
  Color,
  DirectionalLight,
  Group,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  Vector3,
} from "three";

type HeroCanvasProps = {
  progress: MutableRefObject<number>;
  paused: boolean;
  active: boolean;
};

const cameraStops = [
  new Vector3(11, 7, 15),
  new Vector3(6.4, 4.5, 10.2),
  new Vector3(1.1, 2.9, 6.3),
  new Vector3(0.15, 1.62, 1.25),
];

const targetStops = [
  new Vector3(0, 1.8, 0),
  new Vector3(0, 1.9, 0),
  new Vector3(0, 1.9, -0.4),
  new Vector3(0.2, 0.78, -2.8),
];

function segmentValue(progress: number, start: number, end: number) {
  return MathUtils.smoothstep(progress, start, end);
}

function interpolateStops(
  progress: number,
  stops: Vector3[],
  output: Vector3,
) {
  const scaled = Math.min(progress, 0.9999) * (stops.length - 1);
  const index = Math.floor(scaled);
  const local = scaled - index;
  output.lerpVectors(stops[index], stops[Math.min(index + 1, stops.length - 1)], local);
}

function OliveTree({
  position,
  scale = 1,
}: {
  position: [number, number, number];
  scale?: number;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.75, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.16, 1.5, 7]} />
        <meshStandardMaterial color="#5a4938" roughness={1} />
      </mesh>
      <mesh position={[0, 1.7, 0]} castShadow>
        <dodecahedronGeometry args={[0.72, 0]} />
        <meshStandardMaterial color="#556148" roughness={0.95} />
      </mesh>
    </group>
  );
}

function Villa({
  progress,
  paused,
}: {
  progress: MutableRefObject<number>;
  paused: boolean;
}) {
  const root = useRef<Group>(null);
  const upper = useRef<Group>(null);
  const leftFacade = useRef<Group>(null);
  const rightFacade = useRef<Group>(null);
  const livingLight = useRef<MeshStandardMaterial>(null);
  const water = useRef<Mesh>(null);
  const current = useRef(0);

  useFrame((state, delta) => {
    current.current = MathUtils.damp(
      current.current,
      progress.current,
      6.5,
      Math.min(delta, 0.05),
    );
    const p = current.current;
    const reveal = segmentValue(p, 0.42, 0.68);
    const settle = segmentValue(p, 0.72, 0.96);

    if (root.current) {
      root.current.rotation.y = MathUtils.lerp(-0.16, 0, segmentValue(p, 0, 0.45));
      root.current.position.y = MathUtils.lerp(-0.28, 0, segmentValue(p, 0, 0.22));
    }
    if (upper.current) {
      upper.current.position.y = Math.sin(reveal * Math.PI) * 0.56;
      upper.current.position.x = Math.sin(reveal * Math.PI) * -0.12;
    }
    if (leftFacade.current) {
      leftFacade.current.position.x = MathUtils.lerp(0, -2.4, reveal);
      leftFacade.current.rotation.y = MathUtils.lerp(0, -0.16, reveal);
    }
    if (rightFacade.current) {
      rightFacade.current.position.x = MathUtils.lerp(0, 2.4, reveal);
      rightFacade.current.rotation.y = MathUtils.lerp(0, 0.16, reveal);
    }
    if (livingLight.current) {
      livingLight.current.emissiveIntensity = MathUtils.lerp(0.3, 2.1, settle);
    }
    if (water.current && !paused) {
      water.current.position.y = -0.09 + Math.sin(state.clock.elapsedTime * 0.75) * 0.012;
    }
  });

  return (
    <group ref={root}>
      <mesh position={[0, -0.22, 0]} receiveShadow>
        <boxGeometry args={[9.6, 0.38, 6.8]} />
        <meshStandardMaterial color="#bdb5a6" roughness={0.92} />
      </mesh>
      <mesh position={[0, 0.08, 1.25]} receiveShadow>
        <boxGeometry args={[9.2, 0.2, 3.9]} />
        <meshStandardMaterial color="#ded6c7" roughness={0.88} />
      </mesh>

      <group ref={upper}>
        <mesh position={[0.15, 2.26, -0.45]} castShadow receiveShadow>
          <boxGeometry args={[8.7, 0.24, 5.1]} />
          <meshStandardMaterial color="#d8d0c2" roughness={0.78} />
        </mesh>
        <mesh position={[-3.35, 1.18, -0.55]} castShadow receiveShadow>
          <boxGeometry args={[1.05, 2.05, 4.58]} />
          <meshStandardMaterial color="#c5bcad" roughness={0.96} />
        </mesh>
        <mesh position={[3.38, 1.18, -0.55]} castShadow receiveShadow>
          <boxGeometry args={[0.74, 2.05, 4.58]} />
          <meshStandardMaterial color="#b9ad9e" roughness={0.96} />
        </mesh>
        <mesh position={[0.05, 4.2, -0.72]} castShadow receiveShadow>
          <boxGeometry args={[7.45, 0.23, 4.45]} />
          <meshStandardMaterial color="#cfbeaa" roughness={0.76} />
        </mesh>
        <mesh position={[-2.88, 3.18, -0.72]} castShadow>
          <boxGeometry args={[0.52, 1.86, 4.05]} />
          <meshStandardMaterial color="#c4b39f" roughness={0.94} />
        </mesh>
        <mesh position={[2.88, 3.18, -0.72]} castShadow>
          <boxGeometry args={[0.52, 1.86, 4.05]} />
          <meshStandardMaterial color="#b7a590" roughness={0.94} />
        </mesh>
        <mesh position={[0, 3.2, -2.7]}>
          <boxGeometry args={[5.4, 1.72, 0.08]} />
          <meshPhysicalMaterial
            color="#7e9694"
            transmission={0.38}
            transparent
            opacity={0.76}
            roughness={0.16}
            metalness={0.05}
          />
        </mesh>
      </group>

      <group ref={leftFacade} position={[0, 0, 0]}>
        <mesh position={[-1.62, 1.17, 1.74]}>
          <boxGeometry args={[3.05, 1.9, 0.06]} />
          <meshPhysicalMaterial
            color="#66817f"
            transmission={0.42}
            transparent
            opacity={0.7}
            roughness={0.12}
          />
        </mesh>
        <mesh position={[-3.13, 1.17, 1.79]}>
          <boxGeometry args={[0.055, 1.95, 0.09]} />
          <meshStandardMaterial color="#272c2a" metalness={0.55} />
        </mesh>
      </group>
      <group ref={rightFacade} position={[0, 0, 0]}>
        <mesh position={[1.62, 1.17, 1.74]}>
          <boxGeometry args={[3.05, 1.9, 0.06]} />
          <meshPhysicalMaterial
            color="#66817f"
            transmission={0.42}
            transparent
            opacity={0.7}
            roughness={0.12}
          />
        </mesh>
        <mesh position={[3.13, 1.17, 1.79]}>
          <boxGeometry args={[0.055, 1.95, 0.09]} />
          <meshStandardMaterial color="#272c2a" metalness={0.55} />
        </mesh>
      </group>

      <group position={[0.3, 0.1, -0.75]}>
        <mesh position={[-0.85, 0.46, 0]} castShadow>
          <boxGeometry args={[1.5, 0.38, 0.78]} />
          <meshStandardMaterial color="#8f7966" roughness={0.96} />
        </mesh>
        <mesh position={[0.84, 0.46, 0]} castShadow>
          <boxGeometry args={[1.5, 0.38, 0.78]} />
          <meshStandardMaterial color="#8f7966" roughness={0.96} />
        </mesh>
        <mesh position={[0, 0.27, 1.05]} castShadow>
          <boxGeometry args={[1.75, 0.12, 0.72]} />
          <meshStandardMaterial color="#6f5d4a" roughness={0.82} />
        </mesh>
        <mesh position={[-1.34, 1.66, -1.3]}>
          <boxGeometry args={[0.72, 1.55, 0.04]} />
          <meshStandardMaterial
            ref={livingLight}
            color="#8c7150"
            emissive="#d8a45e"
            emissiveIntensity={0.3}
          />
        </mesh>
        <mesh position={[1.34, 1.66, -1.3]}>
          <boxGeometry args={[0.72, 1.55, 0.04]} />
          <meshStandardMaterial
            color="#8c7150"
            emissive="#d8a45e"
            emissiveIntensity={0.8}
          />
        </mesh>
        <mesh position={[0, 1.56, -1.34]}>
          <boxGeometry args={[1.85, 1.18, 0.035]} />
          <meshStandardMaterial
            color="#70938f"
            transparent
            opacity={0.58}
            metalness={0.08}
            roughness={0.1}
          />
        </mesh>
      </group>

      <mesh ref={water} position={[0, -0.08, 4.15]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[8.1, 3.75, 1, 1]} />
        <meshStandardMaterial
          color="#4f817e"
          metalness={0.12}
          roughness={0.18}
          transparent
          opacity={0.86}
        />
      </mesh>
      <OliveTree position={[-5.2, 0, -1.7]} scale={1.35} />
      <OliveTree position={[5.3, 0, -2.2]} scale={0.9} />
      <OliveTree position={[-5.7, 0, 3.1]} scale={0.66} />
    </group>
  );
}

function Scene({
  progress,
  paused,
}: {
  progress: MutableRefObject<number>;
  paused: boolean;
}) {
  const cameraPosition = useMemo(() => new Vector3(), []);
  const cameraTarget = useMemo(() => new Vector3(), []);
  const currentPosition = useRef(cameraStops[0].clone());
  const currentTarget = useRef(targetStops[0].clone());
  const sun = useRef<DirectionalLight>(null);
  const skyMorning = useMemo(() => new Color("#9bb9b1"), []);
  const skyDusk = useMemo(() => new Color("#a17c64"), []);
  const lightMorning = useMemo(() => new Color("#fff4d0"), []);
  const lightDusk = useMemo(() => new Color("#ffb56f"), []);
  const colorScratch = useMemo(() => new Color(), []);

  useFrame((state, delta) => {
    const p = progress.current;
    interpolateStops(p, cameraStops, cameraPosition);
    interpolateStops(p, targetStops, cameraTarget);
    currentPosition.current.lerp(
      cameraPosition,
      1 - Math.exp(-5.5 * Math.min(delta, 0.05)),
    );
    currentTarget.current.lerp(
      cameraTarget,
      1 - Math.exp(-6.5 * Math.min(delta, 0.05)),
    );
    state.camera.position.copy(currentPosition.current);
    state.camera.lookAt(currentTarget.current);
    colorScratch.lerpColors(skyMorning, skyDusk, MathUtils.smoothstep(p, 0.56, 1));
    state.scene.fog?.color.copy(colorScratch);
    if (sun.current) {
      sun.current.color.lerpColors(
        lightMorning,
        lightDusk,
        MathUtils.smoothstep(p, 0.48, 1),
      );
      sun.current.position.x = MathUtils.lerp(-6, 5, p);
      sun.current.position.y = MathUtils.lerp(11, 5, p);
    }
  });

  return (
    <>
      <fog attach="fog" args={["#9bb9b1", 18, 46]} />
      <hemisphereLight args={["#dbe5df", "#51483d", 2.15]} />
      <directionalLight
        ref={sun}
        position={[-6, 11, 7]}
        intensity={3.4}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={0.5}
        shadow-camera-far={34}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
      />
      <Villa progress={progress} paused={paused} />
      <mesh position={[0, -0.45, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[80, 80]} />
        <meshStandardMaterial color="#6d755e" roughness={1} />
      </mesh>
    </>
  );
}

export default function HeroCanvas({
  progress,
  paused,
  active,
}: HeroCanvasProps) {
  return (
    <Canvas
      className="hero-canvas"
      aria-hidden="true"
      camera={{ position: cameraStops[0].toArray(), fov: 38, near: 0.1, far: 100 }}
      dpr={[1, 1.55]}
      frameloop={active ? "always" : "demand"}
      shadows="basic"
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      }}
    >
      <Scene progress={progress} paused={paused} />
    </Canvas>
  );
}
