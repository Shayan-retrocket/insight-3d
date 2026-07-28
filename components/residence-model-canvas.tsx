"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import {
  Color,
  Group,
  MathUtils,
  MeshStandardMaterial,
} from "three";

type ResidenceModelCanvasProps = {
  selectedFloor: number;
  expanded: boolean;
  palette: [string, string, string];
  reducedMotion: boolean;
};

function Floor({
  index,
  selectedFloor,
  expanded,
  stone,
  glass,
  reducedMotion,
}: {
  index: number;
  selectedFloor: number;
  expanded: boolean;
  stone: string;
  glass: string;
  reducedMotion: boolean;
}) {
  const group = useRef<Group>(null);
  const slab = useRef<MeshStandardMaterial>(null);
  const glow = useRef<MeshStandardMaterial>(null);

  useFrame((_, delta) => {
    if (!group.current || !slab.current || !glow.current) return;
    const selected = selectedFloor === index;
    const targetY = index * 0.9 + (expanded ? index * 0.72 : 0);
    const targetX = selected ? 0.28 : 0;
    const targetSlab = selected ? 0.28 : 0;
    const targetGlow = selected ? 1.8 : 0.18;
    group.current.position.y = reducedMotion
      ? targetY
      : MathUtils.damp(group.current.position.y, targetY, 7, delta);
    group.current.position.x = reducedMotion
      ? targetX
      : MathUtils.damp(group.current.position.x, targetX, 7, delta);
    slab.current.emissiveIntensity = reducedMotion
      ? targetSlab
      : MathUtils.damp(
          slab.current.emissiveIntensity,
          targetSlab,
          8,
          delta,
        );
    glow.current.emissiveIntensity = reducedMotion
      ? targetGlow
      : MathUtils.damp(
          glow.current.emissiveIntensity,
          targetGlow,
          8,
          delta,
        );
  });

  return (
    <group ref={group}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[5.8 - index * 0.22, 0.22, 4.1 - index * 0.1]} />
        <meshStandardMaterial
          ref={slab}
          color={stone}
          emissive={stone}
          emissiveIntensity={0}
          roughness={0.8}
        />
      </mesh>
      <mesh position={[-1.95, 0.52, -0.15]} castShadow>
        <boxGeometry args={[0.45, 0.86, 3.25]} />
        <meshStandardMaterial color={stone} roughness={0.95} />
      </mesh>
      <mesh position={[0.45, 0.47, 1.6]}>
        <boxGeometry args={[3.8, 0.72, 0.055]} />
        <meshStandardMaterial
          ref={glow}
          color={glass}
          emissive={glass}
          emissiveIntensity={0.18}
          transparent
          opacity={0.66}
          roughness={0.1}
        />
      </mesh>
      {[0, 1, 2, 3].map((column) => (
        <mesh key={column} position={[-1.28 + column * 0.88, 0.48, 1.63]}>
          <boxGeometry args={[0.035, 0.8, 0.08]} />
          <meshStandardMaterial color="#222724" metalness={0.45} />
        </mesh>
      ))}
    </group>
  );
}

function BuildingModel({
  selectedFloor,
  expanded,
  palette,
  reducedMotion,
}: ResidenceModelCanvasProps) {
  const root = useRef<Group>(null);
  const targetColor = useMemo(() => new Color(palette[0]), [palette]);

  useFrame((state, delta) => {
    if (!root.current) return;
    const targetRotationY = reducedMotion
      ? -0.42
      : -0.42 + state.pointer.x * 0.13;
    const targetRotationX = reducedMotion
      ? -0.08
      : -0.08 + state.pointer.y * 0.05;
    root.current.rotation.y = reducedMotion
      ? targetRotationY
      : MathUtils.damp(root.current.rotation.y, targetRotationY, 5, delta);
    root.current.rotation.x = reducedMotion
      ? targetRotationX
      : MathUtils.damp(root.current.rotation.x, targetRotationX, 5, delta);
    if (state.scene.background instanceof Color) {
      if (reducedMotion) {
        state.scene.background.copy(targetColor);
      } else {
        state.scene.background.lerp(targetColor, Math.min(delta * 2, 1));
      }
    }
  });

  return (
    <group ref={root} position={[0, -1.7, 0]}>
      {[0, 1, 2, 3].map((floor) => (
        <Floor
          key={floor}
          index={floor}
          selectedFloor={selectedFloor}
          expanded={expanded}
          stone={palette[0]}
          glass={palette[1]}
          reducedMotion={reducedMotion}
        />
      ))}
    </group>
  );
}

export default function ResidenceModelCanvas(props: ResidenceModelCanvasProps) {
  return (
    <Canvas
      aria-label="Interactive exploded floor model"
      camera={{ position: [7.8, 5.4, 9.4], fov: 34, near: 0.1, far: 50 }}
      dpr={[1, 1.45]}
      shadows="basic"
      gl={{ antialias: true, powerPreference: "high-performance" }}
    >
      <color attach="background" args={[props.palette[2]]} />
      <hemisphereLight args={["#f8ecd8", "#242c29", 2.4]} />
      <directionalLight
        position={[6, 9, 7]}
        intensity={3.2}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <BuildingModel {...props} />
      <mesh position={[0, -1.87, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial color={props.palette[2]} roughness={1} />
      </mesh>
    </Canvas>
  );
}
