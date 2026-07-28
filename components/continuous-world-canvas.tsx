"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import type { MutableRefObject } from "react";
import { useEffect, useMemo, useRef } from "react";
import {
  ACESFilmicToneMapping,
  Color,
  DataTexture,
  EquirectangularReflectionMapping,
  Group,
  MathUtils,
  MeshPhysicalMaterial,
  RGBAFormat,
  SRGBColorSpace,
  UnsignedByteType,
  Vector3,
} from "three";

type ContinuousWorldCanvasProps = {
  active: boolean;
  pathname: string;
  progress: MutableRefObject<number>;
  reducedMotion: boolean;
};

function routeIndex(pathname: string) {
  let total = 0;
  for (let index = 0; index < pathname.length; index += 1) {
    total += pathname.charCodeAt(index);
  }
  return total % 7;
}

function ProceduralEnvironment() {
  const environment = useMemo(() => {
    const width = 64;
    const height = 32;
    const data = new Uint8Array(width * height * 4);

    for (let y = 0; y < height; y += 1) {
      const vertical = y / (height - 1);
      for (let x = 0; x < width; x += 1) {
        const offset = (y * width + x) * 4;
        const sun = Math.max(
          0,
          1 - Math.hypot(x / width - 0.72, vertical - 0.28) * 5.2,
        );
        data[offset] = Math.round(45 + vertical * 54 + sun * 148);
        data[offset + 1] = Math.round(56 + vertical * 45 + sun * 112);
        data[offset + 2] = Math.round(53 + vertical * 37 + sun * 62);
        data[offset + 3] = 255;
      }
    }

    const source = new DataTexture(
      data,
      width,
      height,
      RGBAFormat,
      UnsignedByteType,
    );
    source.mapping = EquirectangularReflectionMapping;
    source.colorSpace = SRGBColorSpace;
    source.needsUpdate = true;
    return source;
  }, []);

  useEffect(() => () => environment.dispose(), [environment]);

  return <primitive attach="environment" object={environment} />;
}

function BronzeKey() {
  return (
    <group rotation={[0.15, -0.28, -0.18]}>
      <mesh castShadow>
        <torusGeometry args={[0.5, 0.095, 18, 64]} />
        <meshPhysicalMaterial
          color="#9a7651"
          metalness={0.96}
          roughness={0.23}
          clearcoat={0.35}
        />
      </mesh>
      <mesh position={[0.86, 0, 0]} castShadow>
        <boxGeometry args={[1.32, 0.13, 0.13]} />
        <meshPhysicalMaterial
          color="#8c6846"
          metalness={0.95}
          roughness={0.26}
        />
      </mesh>
      <mesh position={[1.38, -0.18, 0]} castShadow>
        <boxGeometry args={[0.15, 0.48, 0.13]} />
        <meshPhysicalMaterial
          color="#8c6846"
          metalness={0.95}
          roughness={0.26}
        />
      </mesh>
      <mesh position={[1.08, -0.13, 0]} castShadow>
        <boxGeometry args={[0.13, 0.34, 0.13]} />
        <meshPhysicalMaterial
          color="#8c6846"
          metalness={0.95}
          roughness={0.26}
        />
      </mesh>
    </group>
  );
}

function SuspendedPlan() {
  const wallMaterial = useMemo(
    () =>
      new MeshPhysicalMaterial({
        color: new Color("#d8d1c2"),
        roughness: 0.73,
        metalness: 0.02,
      }),
    [],
  );

  useEffect(() => () => wallMaterial.dispose(), [wallMaterial]);

  const segments = [
    [-1.75, 0, 2.9, 0.08],
    [0.2, 0.7, 0.08, 1.5],
    [1.45, -0.5, 0.08, 1.05],
    [-0.65, -0.72, 2.2, 0.08],
    [-1.15, 0.55, 0.08, 0.88],
  ] as const;

  return (
    <group rotation={[-0.62, 0.08, 0.34]}>
      <mesh receiveShadow>
        <boxGeometry args={[4.3, 2.8, 0.08]} />
        <meshPhysicalMaterial
          color="#65817c"
          transmission={0.7}
          transparent
          opacity={0.72}
          thickness={0.18}
          roughness={0.17}
          metalness={0.04}
          ior={1.46}
        />
      </mesh>
      {segments.map(([x, y, width, height], index) => (
        <mesh
          key={`${x}-${y}`}
          position={[x, y, 0.09 + index * 0.001]}
          material={wallMaterial}
          castShadow
        >
          <boxGeometry args={[width, height, 0.16]} />
        </mesh>
      ))}
      <mesh position={[0.78, 0.58, 0.11]} castShadow>
        <cylinderGeometry args={[0.38, 0.38, 0.13, 48]} />
        <meshPhysicalMaterial
          color="#b08a5f"
          metalness={0.82}
          roughness={0.28}
        />
      </mesh>
    </group>
  );
}

function StoneSection() {
  return (
    <group rotation={[0.1, -0.42, 0.06]}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[3.9, 0.46, 2.15]} />
        <meshPhysicalMaterial
          color="#cfc7b8"
          roughness={0.78}
          metalness={0.01}
        />
      </mesh>
      <mesh position={[0.18, 0.76, -0.2]} castShadow>
        <boxGeometry args={[3.15, 0.12, 1.84]} />
        <meshPhysicalMaterial
          color="#dad4c8"
          roughness={0.66}
          metalness={0.02}
        />
      </mesh>
      <mesh position={[-1.26, 0.37, -0.2]} castShadow>
        <boxGeometry args={[0.15, 0.72, 1.68]} />
        <meshPhysicalMaterial color="#c5bbab" roughness={0.84} />
      </mesh>
      <mesh position={[0.43, 0.38, 0.73]} castShadow>
        <boxGeometry args={[2.56, 0.66, 0.045]} />
        <meshPhysicalMaterial
          color="#66817d"
          transmission={0.78}
          transparent
          opacity={0.75}
          thickness={0.12}
          roughness={0.12}
          metalness={0.08}
          ior={1.45}
        />
      </mesh>
      {[-0.42, 0.42, 1.26].map((x) => (
        <mesh key={x} position={[x, 0.38, 0.76]}>
          <boxGeometry args={[0.028, 0.68, 0.075]} />
          <meshPhysicalMaterial
            color="#1d2422"
            metalness={0.84}
            roughness={0.26}
          />
        </mesh>
      ))}
    </group>
  );
}

function ArchitecturalPortal() {
  return (
    <group position={[0, -0.2, -5.7]} rotation={[0.04, -0.08, 0]}>
      <mesh position={[0, -1.72, 0]} receiveShadow>
        <boxGeometry args={[5.8, 0.18, 2.7]} />
        <meshPhysicalMaterial color="#bdb5a7" roughness={0.82} />
      </mesh>
      <mesh position={[0, 1.72, -0.12]} castShadow>
        <boxGeometry args={[6.4, 0.22, 2.96]} />
        <meshPhysicalMaterial color="#d2cabd" roughness={0.7} />
      </mesh>
      {[-2.55, 2.55].map((x) => (
        <mesh key={x} position={[x, 0, -0.2]} castShadow>
          <boxGeometry args={[0.2, 3.32, 2.45]} />
          <meshPhysicalMaterial color="#c8beaf" roughness={0.82} />
        </mesh>
      ))}
      <mesh position={[0, 0, 1.04]}>
        <boxGeometry args={[4.95, 3.16, 0.045]} />
        <meshPhysicalMaterial
          color="#718d87"
          transmission={0.82}
          transparent
          opacity={0.72}
          thickness={0.14}
          roughness={0.1}
          metalness={0.08}
          ior={1.46}
        />
      </mesh>
      {[-1.65, 0, 1.65].map((x) => (
        <mesh key={x} position={[x, 0, 1.08]}>
          <boxGeometry args={[0.045, 3.18, 0.08]} />
          <meshPhysicalMaterial
            color="#1e2522"
            metalness={0.88}
            roughness={0.26}
          />
        </mesh>
      ))}
      {[-0.55, 0, 0.55].map((z, index) => (
        <mesh
          key={z}
          position={[0, -1.9 - index * 0.08, 1.4 + z]}
          castShadow
        >
          <boxGeometry args={[3.7 - index * 0.24, 0.13, 0.52]} />
          <meshPhysicalMaterial color="#aaa193" roughness={0.86} />
        </mesh>
      ))}
    </group>
  );
}

function TopographicRings() {
  return (
    <group rotation={[1.1, 0.22, -0.3]}>
      {[0.72, 1.02, 1.33, 1.67].map((radius, index) => (
        <mesh key={radius} position={[0, 0, index * -0.09]}>
          <torusGeometry args={[radius, 0.018, 8, 96]} />
          <meshPhysicalMaterial
            color={index % 2 ? "#c6b398" : "#718f88"}
            metalness={0.74}
            roughness={0.31}
          />
        </mesh>
      ))}
    </group>
  );
}

function FloatingFragments() {
  const fragments = [
    [-4.7, -2.8, -2.8, 0.48, 0.18, 1.5],
    [4.5, 2.6, -3.2, 0.8, 0.12, 1.7],
    [-3.9, 3.2, -4.6, 1.2, 0.1, 0.52],
    [3.7, -3.35, -3.6, 0.52, 0.16, 1.1],
  ] as const;

  return (
    <>
      {fragments.map(([x, y, z, width, height, depth], index) => (
        <mesh
          key={`${x}-${y}`}
          position={[x, y, z]}
          rotation={[0.2 * index, -0.18 * index, 0.12 * index]}
          castShadow
        >
          <boxGeometry args={[width, height, depth]} />
          <meshPhysicalMaterial
            color={index % 2 ? "#8a6b4b" : "#c8c0b2"}
            metalness={index % 2 ? 0.72 : 0.02}
            roughness={index % 2 ? 0.3 : 0.8}
          />
        </mesh>
      ))}
    </>
  );
}

function World({
  pathname,
  progress,
  reducedMotion,
}: Omit<ContinuousWorldCanvasProps, "active">) {
  const root = useRef<Group>(null);
  const key = useRef<Group>(null);
  const plan = useRef<Group>(null);
  const section = useRef<Group>(null);
  const contours = useRef<Group>(null);
  const current = useRef(reducedMotion ? 0.35 : progress.current);
  const route = routeIndex(pathname);
  const cameraTarget = useRef(new Vector3(0, 0, 0));

  useFrame((state, delta) => {
    const desired = reducedMotion ? 0.35 : progress.current;
    current.current = reducedMotion
      ? desired
      : MathUtils.damp(current.current, desired, 5.2, Math.min(delta, 0.05));
    const p = current.current;

    if (root.current) {
      root.current.position.y = MathUtils.lerp(1.35, -1.4, p);
      root.current.rotation.y =
        route * 0.035 + MathUtils.lerp(-0.16, 0.24, p);
    }
    if (key.current) {
      key.current.position.set(
        MathUtils.lerp(-4.15, -3.18, p),
        MathUtils.lerp(2.55, -2.7, p),
        MathUtils.lerp(-0.7, -2.3, p),
      );
      key.current.rotation.set(
        MathUtils.lerp(-0.2, 0.42, p),
        MathUtils.lerp(-0.48, 0.55, p),
        MathUtils.lerp(0.15, -0.62, p),
      );
    }
    if (plan.current) {
      plan.current.position.set(
        MathUtils.lerp(3.85, 2.95, p),
        MathUtils.lerp(-2.6, 2.35, p),
        -2.8,
      );
      plan.current.rotation.y = MathUtils.lerp(-0.18, 0.46, p);
    }
    if (section.current) {
      section.current.position.set(
        MathUtils.lerp(2.85, 3.65, p),
        MathUtils.lerp(2.2, -2.25, p),
        -3.8,
      );
      section.current.rotation.z = MathUtils.lerp(0.1, -0.2, p);
    }
    if (contours.current) {
      contours.current.position.set(
        MathUtils.lerp(-3.9, -3.1, p),
        MathUtils.lerp(-2.9, 2.35, p),
        -3.45,
      );
      contours.current.rotation.z = MathUtils.lerp(-0.2, 0.42, p);
    }

    state.camera.position.x = MathUtils.damp(
      state.camera.position.x,
      MathUtils.lerp(-0.22, 0.34, p),
      4,
      delta,
    );
    state.camera.position.y = MathUtils.damp(
      state.camera.position.y,
      MathUtils.lerp(0.18, -0.16, p),
      4,
      delta,
    );
    cameraTarget.current.y = MathUtils.lerp(0.1, -0.18, p);
    state.camera.lookAt(cameraTarget.current);
  });

  return (
    <>
      <ProceduralEnvironment />
      <color attach="background" args={["#121815"]} />
      <fog attach="fog" args={["#121815", 8, 19]} />
      <hemisphereLight args={["#cfd8d2", "#171d19", 1.3]} />
      <directionalLight
        position={[-6, 7, 7]}
        intensity={2.6}
        color="#f4dfbe"
      />
      <pointLight
        position={[4, -2, 3]}
        intensity={28}
        distance={11}
        decay={2}
        color="#769f96"
      />
      <group ref={root}>
        <ArchitecturalPortal />
        <group ref={key} scale={0.78}>
          <BronzeKey />
        </group>
        <group ref={plan} scale={0.72}>
          <SuspendedPlan />
        </group>
        <group ref={section} scale={0.66}>
          <StoneSection />
        </group>
        <group ref={contours} scale={0.78}>
          <TopographicRings />
        </group>
        <FloatingFragments />
      </group>
    </>
  );
}

export default function ContinuousWorldCanvas({
  active,
  pathname,
  progress,
  reducedMotion,
}: ContinuousWorldCanvasProps) {
  return (
    <Canvas
      className="continuous-world-canvas"
      camera={{ position: [0, 0, 8.6], fov: 38, near: 0.1, far: 40 }}
      dpr={[1, 1.25]}
      frameloop={active ? "always" : "demand"}
      shadows="basic"
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
      }}
      onCreated={({ gl }) => {
        gl.toneMapping = ACESFilmicToneMapping;
        gl.toneMappingExposure = 0.9;
        gl.outputColorSpace = SRGBColorSpace;
      }}
    >
      <World
        pathname={pathname}
        progress={progress}
        reducedMotion={reducedMotion}
      />
    </Canvas>
  );
}
