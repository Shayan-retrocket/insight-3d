"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import type { MutableRefObject } from "react";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import {
  ACESFilmicToneMapping,
  Color,
  DataTexture,
  DirectionalLight,
  EquirectangularReflectionMapping,
  ExtrudeGeometry,
  Group,
  InstancedMesh,
  LinearFilter,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  RepeatWrapping,
  RGBAFormat,
  Shape,
  SRGBColorSpace,
  UnsignedByteType,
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

const mullionMaterial = {
  color: "#282b29",
  metalness: 0.62,
  roughness: 0.27,
} as const;

function useLimestoneTextures() {
  const textures = useMemo(() => {
    const size = 128;
    const colorData = new Uint8Array(size * size * 4);
    const reliefData = new Uint8Array(size * size * 4);

    for (let y = 0; y < size; y += 1) {
      for (let x = 0; x < size; x += 1) {
        const index = (y * size + x) * 4;
        const seed = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
        const fine = (seed - Math.floor(seed) - 0.5) * 7;
        const broadSeed =
          Math.sin(Math.floor(x / 9) * 19.197 + Math.floor(y / 7) * 41.713) *
          24634.6345;
        const broad = (broadSeed - Math.floor(broadSeed) - 0.5) * 4;
        const poreSeed = Math.sin(x * 63.7264 + y * 10.873) * 27514.292;
        const pore = poreSeed - Math.floor(poreSeed) > 0.989 ? -16 : 0;
        const base = fine + broad + Math.sin(y * 0.78) * 0.85 + pore;

        colorData[index] = MathUtils.clamp(191 + base, 0, 255);
        colorData[index + 1] = MathUtils.clamp(181 + base * 0.92, 0, 255);
        colorData[index + 2] = MathUtils.clamp(164 + base * 0.78, 0, 255);
        colorData[index + 3] = 255;

        const relief = MathUtils.clamp(128 + fine * 1.15 + broad + pore, 0, 255);
        reliefData[index] = relief;
        reliefData[index + 1] = relief;
        reliefData[index + 2] = relief;
        reliefData[index + 3] = 255;
      }
    }

    const color = new DataTexture(
      colorData,
      size,
      size,
      RGBAFormat,
      UnsignedByteType,
    );
    const relief = new DataTexture(
      reliefData,
      size,
      size,
      RGBAFormat,
      UnsignedByteType,
    );

    color.colorSpace = SRGBColorSpace;
    for (const texture of [color, relief]) {
      texture.wrapS = RepeatWrapping;
      texture.wrapT = RepeatWrapping;
      texture.repeat.set(2.8, 2.2);
      texture.magFilter = LinearFilter;
      texture.minFilter = LinearFilter;
      texture.needsUpdate = true;
    }

    return { color, relief };
  }, []);

  useEffect(
    () => () => {
      textures.color.dispose();
      textures.relief.dispose();
    },
    [textures],
  );

  return textures;
}

function MaterialEnvironment() {
  const { scene } = useThree();
  const sceneRef = useRef(scene);
  const environment = useMemo(() => {
    const width = 64;
    const height = 32;
    const data = new Uint8Array(width * height * 4);

    for (let y = 0; y < height; y += 1) {
      const vertical = y / (height - 1);
      for (let x = 0; x < width; x += 1) {
        const index = (y * width + x) * 4;
        const horizon = Math.exp(-Math.pow((vertical - 0.53) * 5.2, 2));
        const sunDistance = Math.hypot(x / width - 0.72, vertical - 0.46);
        const sun = Math.exp(-Math.pow(sunDistance * 22, 2));
        data[index] = MathUtils.clamp(118 + horizon * 82 + sun * 54, 0, 255);
        data[index + 1] = MathUtils.clamp(
          137 + horizon * 65 + sun * 44,
          0,
          255,
        );
        data[index + 2] = MathUtils.clamp(
          137 + horizon * 44 + sun * 25,
          0,
          255,
        );
        data[index + 3] = 255;
      }
    }

    const texture = new DataTexture(
      data,
      width,
      height,
      RGBAFormat,
      UnsignedByteType,
    );
    texture.mapping = EquirectangularReflectionMapping;
    texture.colorSpace = SRGBColorSpace;
    texture.magFilter = LinearFilter;
    texture.minFilter = LinearFilter;
    texture.needsUpdate = true;
    return texture;
  }, []);

  useEffect(() => {
    const activeScene = sceneRef.current;
    const previousEnvironment = activeScene.environment;
    const previousIntensity = activeScene.environmentIntensity;

    activeScene.environment = environment;
    activeScene.environmentIntensity = 0.42;

    return () => {
      activeScene.environment = previousEnvironment;
      activeScene.environmentIntensity = previousIntensity;
      environment.dispose();
    };
  }, [environment]);

  return null;
}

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

function SlidingGlassPanel({ x }: { x: number }) {
  return (
    <group position={[x, 1.3, 2.035]}>
      <mesh receiveShadow>
        <boxGeometry args={[3.34, 2.36, 0.045]} />
        <meshPhysicalMaterial
          color="#b9d2d0"
          transparent
          opacity={0.34}
          transmission={0.72}
          thickness={0.08}
          ior={1.45}
          roughness={0.055}
          metalness={0}
          clearcoat={0.34}
          clearcoatRoughness={0.08}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, 1.18, 0.012]} castShadow>
        <boxGeometry args={[3.48, 0.065, 0.085]} />
        <meshStandardMaterial {...mullionMaterial} />
      </mesh>
      <mesh position={[0, -1.18, 0.012]} castShadow>
        <boxGeometry args={[3.48, 0.065, 0.085]} />
        <meshStandardMaterial {...mullionMaterial} />
      </mesh>
      <mesh position={[-1.69, 0, 0.012]} castShadow>
        <boxGeometry args={[0.065, 2.42, 0.085]} />
        <meshStandardMaterial {...mullionMaterial} />
      </mesh>
      <mesh position={[1.69, 0, 0.012]} castShadow>
        <boxGeometry args={[0.065, 2.42, 0.085]} />
        <meshStandardMaterial {...mullionMaterial} />
      </mesh>
      <mesh position={[0, 0, 0.012]}>
        <boxGeometry args={[0.045, 2.35, 0.07]} />
        <meshStandardMaterial {...mullionMaterial} />
      </mesh>
      <mesh position={[1.46, 0.02, 0.09]}>
        <boxGeometry args={[0.045, 0.72, 0.045]} />
        <meshStandardMaterial color="#a99873" metalness={0.82} roughness={0.22} />
      </mesh>
    </group>
  );
}

function RoundedCushion({
  color,
  position,
  rotation = [0, 0, 0],
  size,
}: {
  color: string;
  position: [number, number, number];
  rotation?: [number, number, number];
  size: [number, number, number];
}) {
  const geometry = useMemo(() => {
    const [width, height, depth] = size;
    const radius = Math.min(width, height) * 0.18;
    const shape = new Shape();
    shape.moveTo(-width / 2 + radius, -height / 2);
    shape.lineTo(width / 2 - radius, -height / 2);
    shape.quadraticCurveTo(
      width / 2,
      -height / 2,
      width / 2,
      -height / 2 + radius,
    );
    shape.lineTo(width / 2, height / 2 - radius);
    shape.quadraticCurveTo(
      width / 2,
      height / 2,
      width / 2 - radius,
      height / 2,
    );
    shape.lineTo(-width / 2 + radius, height / 2);
    shape.quadraticCurveTo(
      -width / 2,
      height / 2,
      -width / 2,
      height / 2 - radius,
    );
    shape.lineTo(-width / 2, -height / 2 + radius);
    shape.quadraticCurveTo(
      -width / 2,
      -height / 2,
      -width / 2 + radius,
      -height / 2,
    );

    const result = new ExtrudeGeometry(shape, {
      depth,
      steps: 1,
      curveSegments: 8,
      bevelEnabled: true,
      bevelSegments: 3,
      bevelSize: radius * 0.42,
      bevelThickness: radius * 0.42,
    });
    result.translate(0, 0, -depth / 2);
    result.computeVertexNormals();
    return result;
  }, [size]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh
      geometry={geometry}
      position={position}
      rotation={rotation}
      castShadow
      receiveShadow
    >
      <meshStandardMaterial color={color} roughness={0.96} />
    </mesh>
  );
}

function InteriorFurniture() {
  return (
    <group position={[0.15, 0.04, 0]}>
      <mesh position={[-0.08, 0.022, -1.62]} receiveShadow>
        <boxGeometry args={[3.35, 0.025, 1.82]} />
        <meshStandardMaterial color="#8d887f" roughness={0.99} />
      </mesh>

      <group
        position={[-1.28, 0.22, -2.34]}
        rotation={[0, 0.1, 0]}
        scale={0.62}
      >
        <mesh position={[0, 0.02, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.72, 0.2, 0.7]} />
          <meshStandardMaterial color="#706b63" roughness={0.91} />
        </mesh>
        {[-0.42, 0.42].map((x) => (
          <RoundedCushion
            key={`seat-${x}`}
            color="#a9a39a"
            position={[x, 0.19, 0.02]}
            size={[0.78, 0.17, 0.54]}
          />
        ))}
        {[-0.42, 0.42].map((x) => (
          <RoundedCushion
            key={`back-${x}`}
            color="#9b958c"
            position={[x, 0.5, -0.25]}
            rotation={[-0.12, 0, 0]}
            size={[0.78, 0.46, 0.16]}
          />
        ))}
        {[-0.7, 0.7].flatMap((x) =>
          [-0.23, 0.23].map((z) => (
            <mesh key={`sofa-leg-${x}-${z}`} position={[x, -0.15, z]} castShadow>
              <cylinderGeometry args={[0.025, 0.025, 0.18, 10]} />
              <meshStandardMaterial color="#342f2a" metalness={0.5} roughness={0.34} />
            </mesh>
          )),
        )}
      </group>

      <group position={[1.62, 0.04, -2.52]} scale={0.72}>
        <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.05, 0.055, 0.32]} />
          <meshPhysicalMaterial color="#b5aa9a" roughness={0.5} clearcoat={0.08} />
        </mesh>
        {[-0.43, 0.43].flatMap((x) =>
          [-0.11, 0.11].map((z) => (
            <mesh key={`console-leg-${x}-${z}`} position={[x, 0.35, z]} castShadow>
              <cylinderGeometry args={[0.022, 0.022, 0.7, 10]} />
              <meshStandardMaterial color="#4c443b" metalness={0.62} roughness={0.28} />
            </mesh>
          )),
        )}
        <mesh position={[0.28, 0.86, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.07, 0.24, 24]} />
          <meshPhysicalMaterial color="#8d7964" roughness={0.42} clearcoat={0.1} />
        </mesh>
      </group>

      <group position={[0.72, 0, -2.55]}>
        <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.68, 0.12, 0.28]} />
          <meshStandardMaterial color="#6e6961" roughness={0.92} />
        </mesh>
        <RoundedCushion
          color="#aaa49b"
          position={[0, 0.27, 0]}
          size={[0.64, 0.1, 0.27]}
        />
        {[-0.25, 0.25].map((x) => (
          <mesh key={`bench-leg-${x}`} position={[x, 0.05, 0]} castShadow>
            <cylinderGeometry args={[0.02, 0.02, 0.12, 10]} />
            <meshStandardMaterial color="#39332e" metalness={0.48} roughness={0.34} />
          </mesh>
        ))}
      </group>

      <mesh position={[0.18, 2.3, -2.12]} castShadow>
        <torusGeometry args={[0.24, 0.018, 10, 48]} />
        <meshStandardMaterial
          color="#c2a371"
          emissive="#f4bd72"
          emissiveIntensity={1.15}
          metalness={0.58}
          roughness={0.26}
        />
      </mesh>
    </group>
  );
}

function LandscapePlanter() {
  const groundcover = useRef<InstancedMesh>(null);
  const plants = useMemo(
    () =>
      Array.from({ length: 40 }, (_, index) => {
        const band = index % 20;
        const row = Math.floor(index / 20);
        return {
          x: -0.2 + row * 0.4 + Math.sin(index * 1.93) * 0.07,
          z: -1.82 + band * 0.19 + Math.cos(index * 1.37) * 0.06,
          scaleX: 0.18 + ((index * 7) % 11) / 85,
          scaleY: 0.12 + ((index * 5) % 7) / 75,
          scaleZ: 0.21 + ((index * 3) % 9) / 70,
          color:
            index % 4 === 0
              ? "#96a18d"
              : index % 3 === 0
                ? "#73816d"
                : "#819079",
        };
      }),
    [],
  );

  useLayoutEffect(() => {
    if (!groundcover.current) return;
    const dummy = new Object3D();
    const plantColor = new Color();

    plants.forEach((plant, index) => {
      dummy.position.set(plant.x, 0.33 + plant.scaleY * 0.45, plant.z);
      dummy.rotation.set(0, index * 0.61, 0);
      dummy.scale.set(plant.scaleX, plant.scaleY, plant.scaleZ);
      dummy.updateMatrix();
      groundcover.current?.setMatrixAt(index, dummy.matrix);
      groundcover.current?.setColorAt(index, plantColor.set(plant.color));
    });
    groundcover.current.instanceMatrix.needsUpdate = true;
    if (groundcover.current.instanceColor) {
      groundcover.current.instanceColor.needsUpdate = true;
    }
  }, [plants]);

  return (
    <group position={[4.78, 0.1, -2.6]}>
      <mesh position={[0, 0.12, 0]} receiveShadow>
        <boxGeometry args={[0.82, 0.28, 4.2]} />
        <meshPhysicalMaterial color="#69645b" roughness={0.76} clearcoat={0.06} />
      </mesh>
      <mesh position={[0, 0.275, 0]} receiveShadow>
        <boxGeometry args={[0.68, 0.05, 3.95]} />
        <meshStandardMaterial color="#342f29" roughness={1} />
      </mesh>
      <instancedMesh
        ref={groundcover}
        args={[undefined, undefined, plants.length]}
      >
        <sphereGeometry args={[1, 14, 9]} />
        <meshStandardMaterial
          color="#ffffff"
          vertexColors
          emissive="#53624f"
          emissiveIntensity={0.48}
          roughness={0.96}
          metalness={0}
        />
      </instancedMesh>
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
  const interior = useRef<MeshStandardMaterial>(null);
  const pool = useRef<Mesh>(null);
  const sun = useRef<DirectionalLight>(null);
  const current = useRef(0);
  const cameraPosition = useMemo(() => outsidePosition.clone(), []);
  const desiredPosition = useMemo(() => outsidePosition.clone(), []);
  const cameraTarget = useMemo(() => outsideTarget.clone(), []);
  const desiredTarget = useMemo(() => outsideTarget.clone(), []);
  const day = useMemo(() => new Color("#fff2d4"), []);
  const evening = useMemo(() => new Color("#ffc28f"), []);
  const limestone = useLimestoneTextures();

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
      leftDoor.current.rotation.y = MathUtils.lerp(0, -0.045, opening);
    }
    if (rightDoor.current) {
      rightDoor.current.position.x = MathUtils.lerp(0, 2.58, opening);
      rightDoor.current.rotation.y = MathUtils.lerp(0, 0.045, opening);
    }
    if (interior.current) {
      interior.current.emissiveIntensity = MathUtils.lerp(
        0.18,
        1.65,
        interiorReveal,
      );
    }
    if (pool.current && !reducedMotion) {
      pool.current.position.y =
        -0.035 + Math.sin(state.clock.elapsedTime * 0.72) * 0.0035;
      pool.current.rotation.z =
        Math.sin(state.clock.elapsedTime * 0.18) * 0.0012;
    }
    if (sun.current) {
      sun.current.color.lerpColors(day, evening, p);
      sun.current.position.x = MathUtils.lerp(-5.5, 4.5, p);
      sun.current.intensity = MathUtils.lerp(3.25, 2.05, p);
    }
  });

  return (
    <group ref={villa}>
      <mesh position={[0, -0.25, -0.42]} receiveShadow>
        <boxGeometry args={[10.7, 0.34, 8.2]} />
        <meshStandardMaterial color="#a99f90" roughness={0.86} />
      </mesh>

      <mesh position={[0, -0.04, 1.2]} receiveShadow>
        <boxGeometry args={[10.35, 0.085, 2.0]} />
        <meshStandardMaterial color="#c9c0b1" roughness={0.74} />
      </mesh>
      {[-4.1, -2.05, 0, 2.05, 4.1].map((x) => (
        <mesh key={`joint-${x}`} position={[x, 0.008, 1.25]} receiveShadow>
          <boxGeometry args={[0.018, 0.012, 1.9]} />
          <meshStandardMaterial color="#787167" roughness={0.88} />
        </mesh>
      ))}

      <mesh position={[-3.83, 1.32, -0.72]} castShadow receiveShadow>
        <boxGeometry args={[1.34, 2.78, 5.32]} />
        <meshStandardMaterial
          color="#eee7dc"
          map={limestone.color}
          bumpMap={limestone.relief}
          bumpScale={0.009}
          roughness={0.84}
        />
      </mesh>
      <mesh position={[3.83, 1.32, -0.72]} castShadow receiveShadow>
        <boxGeometry args={[1.34, 2.78, 5.32]} />
        <meshStandardMaterial
          color="#e4ddd2"
          map={limestone.color}
          bumpMap={limestone.relief}
          bumpScale={0.009}
          roughness={0.86}
        />
      </mesh>
      {[-4.5, -3.83, -3.16, 3.16, 3.83, 4.5].map((x) => (
        <mesh key={`limestone-reveal-${x}`} position={[x, 1.32, 1.95]}>
          <boxGeometry args={[0.018, 2.66, 0.012]} />
          <meshStandardMaterial color="#7d766b" roughness={0.98} />
        </mesh>
      ))}

      <mesh position={[0, 2.76, -0.62]} castShadow receiveShadow>
        <boxGeometry args={[9.05, 0.24, 6.08]} />
        <meshStandardMaterial
          color="#f0eae1"
          map={limestone.color}
          bumpMap={limestone.relief}
          bumpScale={0.006}
          roughness={0.78}
        />
      </mesh>
      <mesh position={[0, 2.62, 1.92]} receiveShadow>
        <boxGeometry args={[7.55, 0.08, 0.18]} />
        <meshStandardMaterial color="#393936" metalness={0.24} roughness={0.42} />
      </mesh>

      <mesh position={[0.64, 4.84, -1.08]} castShadow receiveShadow>
        <boxGeometry args={[6.96, 0.25, 4.52]} />
        <meshStandardMaterial
          color="#e8e1d6"
          map={limestone.color}
          bumpMap={limestone.relief}
          bumpScale={0.007}
          roughness={0.82}
        />
      </mesh>
      <mesh position={[-2.21, 3.78, -1.04]} castShadow receiveShadow>
        <boxGeometry args={[0.52, 2.12, 4.04]} />
        <meshStandardMaterial
          color="#ede6db"
          map={limestone.color}
          bumpMap={limestone.relief}
          bumpScale={0.009}
          roughness={0.84}
        />
      </mesh>
      <mesh position={[3.07, 3.78, -1.04]} castShadow receiveShadow>
        <boxGeometry args={[0.52, 2.12, 4.04]} />
        <meshStandardMaterial
          color="#ddd5c9"
          map={limestone.color}
          bumpMap={limestone.relief}
          bumpScale={0.009}
          roughness={0.86}
        />
      </mesh>
      <mesh position={[0.43, 3.74, 0.96]} receiveShadow>
        <boxGeometry args={[4.76, 1.74, 0.045]} />
        <meshPhysicalMaterial
          color="#b7cfcc"
          transparent
          opacity={0.31}
          transmission={0.72}
          thickness={0.08}
          ior={1.45}
          roughness={0.06}
          metalness={0}
          clearcoat={0.28}
          depthWrite={false}
        />
      </mesh>
      {[-1.92, -0.74, 0.44, 1.62, 2.8].map((x) => (
        <mesh key={`upper-mullion-${x}`} position={[x, 3.74, 0.99]} castShadow>
          <boxGeometry args={[0.045, 1.8, 0.075]} />
          <meshStandardMaterial {...mullionMaterial} />
        </mesh>
      ))}
      <mesh position={[0.43, 4.62, 0.99]} castShadow>
        <boxGeometry args={[4.82, 0.055, 0.075]} />
        <meshStandardMaterial {...mullionMaterial} />
      </mesh>
      <mesh position={[0.43, 2.86, 0.99]} castShadow>
        <boxGeometry args={[4.82, 0.055, 0.075]} />
        <meshStandardMaterial {...mullionMaterial} />
      </mesh>

      <group position={[0, 2.84, 0.25]}>
        {Array.from({ length: 13 }, (_, index) => (
          <mesh
            key={`louver-${index}`}
            position={[-2.55 + index * 0.425, 0, 0]}
            castShadow
          >
            <boxGeometry args={[0.12, 0.09, 3.45]} />
            <meshStandardMaterial color="#68645c" metalness={0.38} roughness={0.41} />
          </mesh>
        ))}
      </group>

      <group ref={leftDoor}>
        <SlidingGlassPanel x={-1.76} />
      </group>
      <group ref={rightDoor}>
        <SlidingGlassPanel x={1.76} />
      </group>

      <mesh position={[-2.26, 1.48, -2.87]}>
        <boxGeometry args={[1.5, 2.18, 0.085]} />
        <meshStandardMaterial
          ref={interior}
          color="#897b68"
          emissive="#c39566"
          emissiveIntensity={0.18}
          roughness={0.84}
        />
      </mesh>
      <mesh position={[2.26, 1.48, -2.87]}>
        <boxGeometry args={[1.5, 2.18, 0.085]} />
        <meshStandardMaterial
          color="#807360"
          emissive="#bd8f5f"
          emissiveIntensity={0.48}
          roughness={0.85}
        />
      </mesh>
      <mesh position={[0, 1.48, -2.95]}>
        <boxGeometry args={[3.02, 2.18, 0.035]} />
        <meshPhysicalMaterial
          color="#9db8b3"
          transparent
          opacity={0.24}
          transmission={0.7}
          roughness={0.07}
          thickness={0.08}
          ior={1.45}
          clearcoat={0.22}
          depthWrite={false}
        />
      </mesh>
      {[-1.5, 0, 1.5].map((x) => (
        <mesh key={`rear-mullion-${x}`} position={[x, 1.48, -2.9]} castShadow>
          <boxGeometry args={[0.045, 2.24, 0.07]} />
          <meshStandardMaterial {...mullionMaterial} />
        </mesh>
      ))}
      <mesh position={[0, 2.59, -2.9]} castShadow>
        <boxGeometry args={[3.05, 0.045, 0.07]} />
        <meshStandardMaterial {...mullionMaterial} />
      </mesh>
      <mesh position={[0, 0.37, -2.9]} castShadow>
        <boxGeometry args={[3.05, 0.045, 0.07]} />
        <meshStandardMaterial {...mullionMaterial} />
      </mesh>
      <mesh position={[-1.18, 1.48, -2.82]}>
        <planeGeometry args={[0.58, 2.08]} />
        <meshPhysicalMaterial
          color="#d7d0c3"
          transparent
          opacity={0.14}
          transmission={0.38}
          roughness={0.78}
          depthWrite={false}
        />
      </mesh>

      <InteriorFurniture />
      <mesh position={[0, -0.2, 4.25]} receiveShadow>
        <boxGeometry args={[9.15, 0.34, 3.8]} />
        <meshStandardMaterial color="#454d49" roughness={0.72} />
      </mesh>
      <mesh
        ref={pool}
        position={[0, -0.035, 4.25]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[8.9, 3.55, 16, 8]} />
        <meshPhysicalMaterial
          color="#4d8583"
          transparent
          opacity={0.83}
          transmission={0.38}
          thickness={0.42}
          ior={1.333}
          roughness={0.075}
          metalness={0}
          clearcoat={0.72}
          clearcoatRoughness={0.045}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[-4.62, -0.005, 4.25]} receiveShadow>
        <boxGeometry args={[0.24, 0.1, 3.82]} />
        <meshStandardMaterial color="#d0c7b8" roughness={0.76} />
      </mesh>
      <mesh position={[4.62, -0.005, 4.25]} receiveShadow>
        <boxGeometry args={[0.24, 0.1, 3.82]} />
        <meshStandardMaterial color="#d0c7b8" roughness={0.76} />
      </mesh>
      <mesh position={[0, -0.005, 6.16]} receiveShadow>
        <boxGeometry args={[9.46, 0.1, 0.2]} />
        <meshStandardMaterial color="#d0c7b8" roughness={0.76} />
      </mesh>

      <LandscapePlanter />

      <pointLight
        position={[-1.8, 2.15, -1.8]}
        color="#ffc181"
        intensity={8.5}
        distance={7}
        decay={2}
      />
      <pointLight
        position={[2.1, 2.05, -1.75]}
        color="#ffd4a0"
        intensity={7.2}
        distance={6}
        decay={2}
      />
      <directionalLight
        ref={sun}
        position={[-5.5, 9, 6]}
        intensity={3.25}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={0.5}
        shadow-camera-far={32}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-bias={-0.0003}
      />
    </group>
  );
}

export default function GestureVillaCanvas(props: GestureVillaCanvasProps) {
  return (
    <Canvas
      className="gesture-villa-canvas"
      aria-label="Interactive photorealistic 3D villa responding to the depth control"
      camera={{ position: outsidePosition.toArray(), fov: 38, near: 0.1, far: 80 }}
      dpr={[1, 1.5]}
      shadows="basic"
      gl={{ antialias: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.toneMapping = ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.08;
        gl.outputColorSpace = SRGBColorSpace;
      }}
    >
      <color attach="background" args={["#8a9991"]} />
      <fog attach="fog" args={["#8a9991", 18, 46]} />
      <hemisphereLight args={["#e9eee5", "#4a443c", 1.55]} />
      <ambientLight color="#e5e3d7" intensity={0.22} />
      <MaterialEnvironment />
      <GestureVilla {...props} />
      <mesh position={[0, -0.47, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[80, 80]} />
        <meshStandardMaterial color="#66705f" roughness={0.98} />
      </mesh>
      <mesh position={[9.2, -0.455, 1.2]} rotation={[-Math.PI / 2, 0, -0.22]} receiveShadow>
        <planeGeometry args={[8, 24]} />
        <meshStandardMaterial color="#aaa395" roughness={0.91} />
      </mesh>
    </Canvas>
  );
}
