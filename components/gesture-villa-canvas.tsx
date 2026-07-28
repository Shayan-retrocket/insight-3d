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

type GestureVillaCanvasProps = {
  target: MutableRefObject<number>;
  reducedMotion: boolean;
};

const outsidePosition = new Vector3(8.6, 5.1, 13.4);
const approachPosition = new Vector3(4.5, 3.8, 8.4);
const thresholdPosition = new Vector3(0.15, 2.65, 5.1);
const insidePosition = new Vector3(0.05, 1.55, 0.65);
const outsideTarget = new Vector3(0, 1.75, -0.35);
const insideTarget = new Vector3(0.45, 0.76, -2.3);

function getCameraPosition(progress: number, output: Vector3) {
  if (progress < 0.34) {
    output.lerpVectors(
      outsidePosition,
      approachPosition,
      MathUtils.smoothstep(progress, 0, 0.34),
    );
  } else if (progress < 0.66) {
    output.lerpVectors(
      approachPosition,
      thresholdPosition,
      MathUtils.smoothstep(progress, 0.34, 0.66),
    );
  } else {
    output.lerpVectors(
      thresholdPosition,
      insidePosition,
      MathUtils.smoothstep(progress, 0.66, 1),
    );
  }
}

function CourtyardTree() {
  return (
    <group position={[-2.35, 0, -2.7]}>
      <mesh position={[0, 1.25, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.2, 2.5, 8]} />
        <meshStandardMaterial color="#5d4937" roughness={1} />
      </mesh>
      <mesh position={[0, 2.6, 0]} castShadow>
        <icosahedronGeometry args={[1.05, 1]} />
        <meshStandardMaterial color="#536044" roughness={0.98} />
      </mesh>
    </group>
  );
}

function GestureVilla({
  target,
  reducedMotion,
}: GestureVillaCanvasProps) {
  const villa = useRef<Group>(null);
  const leftDoor = useRef<Group>(null);
  const rightDoor = useRef<Group>(null);
  const roof = useRef<Group>(null);
  const interior = useRef<MeshStandardMaterial>(null);
  const pool = useRef<Mesh>(null);
  const sun = useRef<DirectionalLight>(null);
  const current = useRef(0);
  const cameraPosition = useMemo(() => outsidePosition.clone(), []);
  const desiredPosition = useMemo(() => outsidePosition.clone(), []);
  const cameraTarget = useMemo(() => outsideTarget.clone(), []);
  const desiredTarget = useMemo(() => outsideTarget.clone(), []);
  const day = useMemo(() => new Color("#fff0c7"), []);
  const evening = useMemo(() => new Color("#ffb073"), []);

  useFrame((state, delta) => {
    const rawTarget = target.current;
    const desiredProgress = reducedMotion
      ? rawTarget < 0.5
        ? 0.06
        : 0.88
      : rawTarget;
    current.current = reducedMotion
      ? desiredProgress
      : MathUtils.damp(
          current.current,
          desiredProgress,
          6.4,
          Math.min(delta, 0.05),
        );
    const p = current.current;
    const opening = MathUtils.smoothstep(p, 0.4, 0.68);
    const interiorReveal = MathUtils.smoothstep(p, 0.62, 0.92);

    getCameraPosition(p, desiredPosition);
    desiredTarget.lerpVectors(
      outsideTarget,
      insideTarget,
      MathUtils.smoothstep(p, 0.48, 1),
    );
    if (reducedMotion) {
      cameraPosition.copy(desiredPosition);
      cameraTarget.copy(desiredTarget);
    } else {
      cameraPosition.lerp(
        desiredPosition,
        1 - Math.exp(-6 * Math.min(delta, 0.05)),
      );
      cameraTarget.lerp(
        desiredTarget,
        1 - Math.exp(-7 * Math.min(delta, 0.05)),
      );
    }
    state.camera.position.copy(cameraPosition);
    state.camera.lookAt(cameraTarget);

    if (villa.current) {
      villa.current.rotation.y = MathUtils.lerp(
        -0.13,
        0,
        MathUtils.smoothstep(p, 0, 0.42),
      );
    }
    if (leftDoor.current) {
      leftDoor.current.position.x = MathUtils.lerp(0, -2.58, opening);
      leftDoor.current.rotation.y = MathUtils.lerp(0, -0.12, opening);
    }
    if (rightDoor.current) {
      rightDoor.current.position.x = MathUtils.lerp(0, 2.58, opening);
      rightDoor.current.rotation.y = MathUtils.lerp(0, 0.12, opening);
    }
    if (roof.current) {
      roof.current.position.y = Math.sin(opening * Math.PI) * 0.34;
    }
    if (interior.current) {
      interior.current.emissiveIntensity = MathUtils.lerp(
        0.25,
        2.4,
        interiorReveal,
      );
    }
    if (pool.current && !reducedMotion) {
      pool.current.position.y =
        -0.075 + Math.sin(state.clock.elapsedTime * 0.8) * 0.012;
    }
    if (sun.current) {
      sun.current.color.lerpColors(day, evening, p);
      sun.current.position.x = MathUtils.lerp(-5.5, 4.5, p);
      sun.current.intensity = MathUtils.lerp(3.4, 2.25, p);
    }
  });

  return (
    <group ref={villa}>
      <mesh position={[0, -0.22, -0.4]} receiveShadow>
        <boxGeometry args={[10.4, 0.4, 8]} />
        <meshStandardMaterial color="#bcb3a2" roughness={0.95} />
      </mesh>
      <mesh position={[-3.78, 1.28, -0.75]} castShadow receiveShadow>
        <boxGeometry args={[1.3, 2.7, 5.25]} />
        <meshStandardMaterial color="#c4baa9" roughness={0.98} />
      </mesh>
      <mesh position={[3.78, 1.28, -0.75]} castShadow receiveShadow>
        <boxGeometry args={[1.3, 2.7, 5.25]} />
        <meshStandardMaterial color="#b7a998" roughness={0.98} />
      </mesh>

      <group ref={roof}>
        <mesh position={[0, 2.7, -0.7]} castShadow receiveShadow>
          <boxGeometry args={[8.9, 0.25, 5.9]} />
          <meshStandardMaterial color="#ded3c1" roughness={0.82} />
        </mesh>
        <mesh position={[0.65, 4.82, -1.1]} castShadow>
          <boxGeometry args={[6.8, 0.24, 4.4]} />
          <meshStandardMaterial color="#c9b8a3" roughness={0.82} />
        </mesh>
        <mesh position={[-2.2, 3.75, -1.05]} castShadow>
          <boxGeometry args={[0.5, 2.0, 3.9]} />
          <meshStandardMaterial color="#c9bba8" roughness={0.95} />
        </mesh>
        <mesh position={[3.05, 3.75, -1.05]} castShadow>
          <boxGeometry args={[0.5, 2.0, 3.9]} />
          <meshStandardMaterial color="#b6a791" roughness={0.95} />
        </mesh>
        <mesh position={[0.42, 3.72, 0.93]}>
          <boxGeometry args={[4.75, 1.7, 0.055]} />
          <meshStandardMaterial
            color="#6f8885"
            transparent
            opacity={0.64}
            roughness={0.12}
            metalness={0.08}
          />
        </mesh>
      </group>

      <group ref={leftDoor}>
        <mesh position={[-1.76, 1.3, 2.01]}>
          <boxGeometry args={[3.35, 2.35, 0.06]} />
          <meshStandardMaterial
            color="#67827f"
            transparent
            opacity={0.66}
            roughness={0.1}
            metalness={0.08}
          />
        </mesh>
      </group>
      <group ref={rightDoor}>
        <mesh position={[1.76, 1.3, 2.01]}>
          <boxGeometry args={[3.35, 2.35, 0.06]} />
          <meshStandardMaterial
            color="#67827f"
            transparent
            opacity={0.66}
            roughness={0.1}
            metalness={0.08}
          />
        </mesh>
      </group>

      <mesh position={[-2.25, 1.45, -2.85]}>
        <boxGeometry args={[1.48, 2.15, 0.07]} />
        <meshStandardMaterial
          ref={interior}
          color="#806649"
          emissive="#d59c59"
          emissiveIntensity={0.25}
          roughness={0.78}
        />
      </mesh>
      <mesh position={[2.25, 1.45, -2.85]}>
        <boxGeometry args={[1.48, 2.15, 0.07]} />
        <meshStandardMaterial
          color="#806649"
          emissive="#d59c59"
          emissiveIntensity={0.8}
          roughness={0.78}
        />
      </mesh>
      <mesh position={[0, 2.32, -2.85]}>
        <boxGeometry args={[3.05, 0.4, 0.07]} />
        <meshStandardMaterial color="#9a7753" roughness={0.82} />
      </mesh>
      <mesh position={[0, 1.32, -2.9]}>
        <boxGeometry args={[2.94, 1.55, 0.035]} />
        <meshStandardMaterial
          color="#6c9592"
          transparent
          opacity={0.56}
          metalness={0.08}
          roughness={0.1}
        />
      </mesh>
      <mesh position={[0.2, 2.34, -0.85]} castShadow>
        <cylinderGeometry args={[0.28, 0.42, 0.24, 28]} />
        <meshStandardMaterial
          color="#d9b879"
          emissive="#e8b563"
          emissiveIntensity={1.3}
        />
      </mesh>
      <group position={[0.55, 0.16, -0.92]}>
        <mesh position={[-1.08, 0.55, 0]} castShadow>
          <boxGeometry args={[1.9, 0.48, 0.92]} />
          <meshStandardMaterial color="#887464" roughness={0.96} />
        </mesh>
        <mesh position={[1.02, 0.55, 0]} castShadow>
          <boxGeometry args={[1.9, 0.48, 0.92]} />
          <meshStandardMaterial color="#887464" roughness={0.96} />
        </mesh>
        <mesh position={[0, 0.27, 1.22]} castShadow>
          <cylinderGeometry args={[0.95, 0.95, 0.14, 32]} />
          <meshStandardMaterial color="#715d49" roughness={0.84} />
        </mesh>
      </group>
      <CourtyardTree />

      <mesh
        ref={pool}
        position={[0, -0.075, 4.25]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[8.9, 3.55]} />
        <meshStandardMaterial
          color="#4c807c"
          transparent
          opacity={0.88}
          metalness={0.12}
          roughness={0.14}
        />
      </mesh>
      <directionalLight
        ref={sun}
        position={[-5.5, 9, 6]}
        intensity={3.4}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={0.5}
        shadow-camera-far={32}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
      />
    </group>
  );
}

export default function GestureVillaCanvas(props: GestureVillaCanvasProps) {
  return (
    <Canvas
      className="gesture-villa-canvas"
      aria-label="Interactive 3D villa responding to the depth control"
      camera={{ position: outsidePosition.toArray(), fov: 38, near: 0.1, far: 80 }}
      dpr={[1, 1.5]}
      shadows="basic"
      gl={{ antialias: true, powerPreference: "high-performance" }}
    >
      <color attach="background" args={["#78978f"]} />
      <fog attach="fog" args={["#78978f", 16, 42]} />
      <hemisphereLight args={["#e8f0e6", "#51483d", 2.1]} />
      <GestureVilla {...props} />
      <mesh position={[0, -0.46, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[80, 80]} />
        <meshStandardMaterial color="#66705a" roughness={1} />
      </mesh>
    </Canvas>
  );
}
