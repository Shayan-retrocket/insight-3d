"use client";

import {
  CHAPTER_RANGES,
  DESKTOP_CAMERA_STOPS,
  DESKTOP_TARGET_STOPS,
  MOBILE_CAMERA_STOPS,
  MOBILE_TARGET_STOPS,
  clamp01,
  interpolateStops,
  smoothstep01,
} from "@/lib/villa-story";
import { Line } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import type { MutableRefObject } from "react";
import { useEffect, useMemo, useRef } from "react";
import {
  Color,
  DirectionalLight,
  Group,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  Vector3,
} from "three";
import { InsightVillaModel } from "./insight-villa-model";

type VillaWorldProps = {
  progress: MutableRefObject<number>;
  activeChapter: number;
  reducedMotion: boolean;
  paused: boolean;
  onReady: () => void;
};

type Vec3 = [number, number, number];

type AnimatedNodes = {
  roof?: Object3D;
  upper?: Object3D;
  leftDoor?: Object3D;
  rightDoor?: Object3D;
  entryDoor?: Object3D;
  water?: Object3D;
  lowerCeiling?: Object3D;
  arrivalResident?: Object3D;
  livingResident?: Object3D;
  terraceResident?: Object3D;
  warmMaterials: MeshStandardMaterial[];
  roofY: number;
  upperY: number;
  leftDoorX: number;
  rightDoorX: number;
  entryRotation: number;
  waterY: number;
  arrivalX: number;
  arrivalZ: number;
};

const OLIVE_TREES: ReadonlyArray<{
  position: Vec3;
  scale: number;
  rotation: number;
}> = [
  { position: [-8.8, -0.15, 6.6], scale: 1.18, rotation: -0.4 },
  { position: [-10.2, -0.15, 0.6], scale: 0.92, rotation: 0.7 },
  { position: [-8.4, -0.15, -6.7], scale: 1.12, rotation: 0.2 },
  { position: [9.2, -0.15, 5.7], scale: 1.04, rotation: -0.8 },
  { position: [10.5, -0.15, -0.4], scale: 1.2, rotation: 0.1 },
  { position: [8.7, -0.15, -7.4], scale: 0.9, rotation: 0.62 },
  { position: [-4.9, -0.15, 10.9], scale: 0.75, rotation: -0.2 },
  { position: [5.5, -0.15, 11.6], scale: 0.82, rotation: 0.48 },
] as const;

const STONES: ReadonlyArray<{ position: Vec3; scale: Vec3; rotation: number }> = [
  {
    position: [-7.4, -0.32, 3.1],
    scale: [1.2, 0.45, 0.7],
    rotation: 0.42,
  },
  {
    position: [7.6, -0.31, 7.2],
    scale: [0.82, 0.38, 0.58],
    rotation: -0.66,
  },
  {
    position: [-9.1, -0.31, -3.7],
    scale: [0.68, 0.32, 0.55],
    rotation: 0.2,
  },
] as const;

function rangeValue(progress: number, start: number, end: number) {
  return smoothstep01((progress - start) / Math.max(end - start, 0.0001));
}

function namedObject(root: Object3D, names: readonly string[]) {
  for (const name of names) {
    const match = root.getObjectByName(name);
    if (match) return match;
  }
  return undefined;
}

function OliveTree({
  position,
  scale,
  rotation,
}: {
  position: Vec3;
  scale: number;
  rotation: number;
}) {
  return (
    <group
      position={position}
      rotation={[0, rotation, 0]}
      scale={scale}
    >
      <mesh position={[0, 1.12, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.16, 0.28, 2.35, 9]} />
        <meshStandardMaterial color="#625342" roughness={0.98} />
      </mesh>
      <mesh
        position={[-0.16, 2.12, 0]}
        rotation={[0, 0, -0.34]}
        castShadow
      >
        <cylinderGeometry args={[0.09, 0.16, 1.55, 8]} />
        <meshStandardMaterial color="#625342" roughness={1} />
      </mesh>
      <mesh
        position={[0.22, 2.05, 0.02]}
        rotation={[0.12, 0, 0.48]}
        castShadow
      >
        <cylinderGeometry args={[0.08, 0.15, 1.35, 8]} />
        <meshStandardMaterial color="#594c3e" roughness={1} />
      </mesh>
      {[
        [-0.52, 2.75, 0.03, 0.86],
        [0.5, 2.7, 0.08, 0.92],
        [0.04, 3.05, -0.14, 1.04],
        [-0.08, 2.5, 0.42, 0.72],
      ].map(([x, y, z, foliageScale], index) => (
        <mesh
          key={index}
          position={[x, y, z]}
          scale={[foliageScale * 1.35, foliageScale * 0.72, foliageScale]}
          castShadow
          receiveShadow
        >
          <dodecahedronGeometry args={[0.92, 1]} />
          <meshStandardMaterial
            color={index % 2 === 0 ? "#66705a" : "#79806a"}
            roughness={0.94}
            metalness={0}
          />
        </mesh>
      ))}
    </group>
  );
}

function Landscape() {
  return (
    <group>
      <mesh
        position={[0, -0.49, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[90, 90]} />
        <meshStandardMaterial color="#7b806f" roughness={1} />
      </mesh>

      <mesh position={[0, -0.3, 0]} receiveShadow>
        <boxGeometry args={[22.8, 0.38, 23]} />
        <meshStandardMaterial color="#b5ad9e" roughness={0.93} />
      </mesh>

      <mesh position={[0, -0.07, 8.35]} receiveShadow>
        <boxGeometry args={[7.1, 0.12, 7.2]} />
        <meshStandardMaterial color="#cec6b8" roughness={0.89} />
      </mesh>

      {[-2.7, -1.35, 0, 1.35, 2.7].map((x) => (
        <mesh
          key={x}
          position={[x, 0.01, 8.4]}
          rotation={[-Math.PI / 2, 0, 0]}
          receiveShadow
        >
          <planeGeometry args={[1.08, 6.8]} />
          <meshStandardMaterial color="#d8d1c4" roughness={0.9} />
        </mesh>
      ))}

      <mesh position={[-7.85, 0.55, -0.2]} castShadow receiveShadow>
        <boxGeometry args={[0.42, 1.9, 15.8]} />
        <meshStandardMaterial color="#aaa18f" roughness={0.98} />
      </mesh>
      <mesh position={[7.85, 0.42, -1.25]} castShadow receiveShadow>
        <boxGeometry args={[0.38, 1.6, 13.5]} />
        <meshStandardMaterial color="#aaa18f" roughness={0.98} />
      </mesh>

      {OLIVE_TREES.map((tree, index) => (
        <OliveTree key={index} {...tree} />
      ))}

      {STONES.map((stone, index) => (
        <mesh
          key={index}
          position={stone.position}
          rotation={[0, stone.rotation, 0.08]}
          scale={stone.scale}
          castShadow
          receiveShadow
        >
          <dodecahedronGeometry args={[1, 1]} />
          <meshStandardMaterial color="#9c9588" roughness={1} />
        </mesh>
      ))}

      <group position={[0, -0.28, 18]}>
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          receiveShadow
        >
          <planeGeometry args={[90, 28, 1, 1]} />
          <meshPhysicalMaterial
            color="#688987"
            roughness={0.18}
            metalness={0.05}
            clearcoat={0.72}
            clearcoatRoughness={0.13}
          />
        </mesh>
      </group>

      <mesh position={[0, -0.12, -11.3]} castShadow receiveShadow>
        <boxGeometry args={[22.8, 0.62, 0.65]} />
        <meshStandardMaterial color="#8f8777" roughness={0.98} />
      </mesh>
    </group>
  );
}

function SurveyLines({ progress }: { progress: MutableRefObject<number> }) {
  const root = useRef<Group>(null);

  useFrame((_, delta) => {
    if (!root.current) return;
    const reveal = rangeValue(progress.current, 0.08, 0.28);
    const release = rangeValue(progress.current, 0.34, 0.47);
    const visible = reveal * (1 - release);
    root.current.visible = visible > 0.01;
    root.current.position.y = MathUtils.damp(
      root.current.position.y,
      0.09 + visible * 0.46,
      5,
      delta,
    );
    root.current.scale.setScalar(0.97 + visible * 0.03);
  });

  const lineColor = "#e1f060";

  return (
    <group ref={root}>
      <Line
        points={[
          [-6.2, 0, 5.9],
          [6.2, 0, 5.9],
          [6.2, 0, -4.6],
          [-6.2, 0, -4.6],
          [-6.2, 0, 5.9],
        ]}
        color={lineColor}
        lineWidth={0.72}
        transparent
        opacity={0.48}
      />
      {[-4, 0, 4].map((x) => (
        <Line
          key={x}
          points={[
            [x, 0, 5.9],
            [x, 0, -4.6],
          ]}
          color={lineColor}
          lineWidth={0.42}
          transparent
          opacity={0.22}
        />
      ))}
      {[-2.6, 1.6].map((z) => (
        <Line
          key={z}
          points={[
            [-6.2, 0, z],
            [6.2, 0, z],
          ]}
          color={lineColor}
          lineWidth={0.42}
          transparent
          opacity={0.22}
        />
      ))}
    </group>
  );
}

function VillaAsset({
  progress,
  paused,
  onReady,
}: {
  progress: MutableRefObject<number>;
  paused: boolean;
  onReady: () => void;
}) {
  const root = useRef<Group>(null);
  const nodes = useRef<AnimatedNodes>({
    warmMaterials: [],
    roofY: 0,
    upperY: 0,
    leftDoorX: 0,
    rightDoorX: 0,
    entryRotation: 0,
    waterY: 0,
    arrivalX: 0,
    arrivalZ: 0,
  });

  useEffect(() => {
    const model = root.current;
    if (!model) return;

    const roof = namedObject(model, [
      "RoofCanopy",
      "Roof",
      "RoofAssembly",
      "UpperRoof",
    ]);
    const upper = namedObject(model, ["UpperFloor", "UpperStorey"]);
    const leftDoor = namedObject(model, [
      "Door_Sliding_Left",
      "DoorLeft",
      "EntryDoorLeft",
    ]);
    const rightDoor = namedObject(model, [
      "Door_Sliding_Right",
      "DoorRight",
      "EntryDoorRight",
    ]);
    const entryDoor = namedObject(model, ["Door_Entry_Pivot", "EntryDoor"]);
    const water = namedObject(model, ["WaterSurface", "PoolWater"]);
    const lowerCeiling = namedObject(model, ["LowerFloor_Ceiling"]);
    const arrivalResident = namedObject(model, ["Resident_Arrival"]);
    const livingResident = namedObject(model, ["Resident_Living"]);
    const terraceResident = namedObject(model, ["Resident_Terrace"]);
    const warmMaterials: MeshStandardMaterial[] = [];

    model.traverse((object) => {
      if (!(object instanceof Mesh)) return;
      const materials = Array.isArray(object.material)
        ? object.material
        : [object.material];
      for (const material of materials) {
        if (
          material instanceof MeshStandardMaterial &&
          /warm|light|emissive/i.test(material.name)
        ) {
          warmMaterials.push(material);
        }
      }
    });

    nodes.current = {
      roof,
      upper,
      leftDoor,
      rightDoor,
      entryDoor,
      water,
      lowerCeiling,
      arrivalResident,
      livingResident,
      terraceResident,
      warmMaterials,
      roofY: roof?.position.y ?? 0,
      upperY: upper?.position.y ?? 0,
      leftDoorX: leftDoor?.position.x ?? 0,
      rightDoorX: rightDoor?.position.x ?? 0,
      entryRotation: entryDoor?.rotation.y ?? 0,
      waterY: water?.position.y ?? 0,
      arrivalX: arrivalResident?.position.x ?? 0,
      arrivalZ: arrivalResident?.position.z ?? 0,
    };
    onReady();
  }, [onReady]);

  useFrame((state, delta) => {
    const p = progress.current;
    const doorOpen =
      rangeValue(p, 0.34, 0.47) * (1 - rangeValue(p, 0.84, 0.96));
    const cutaway =
      rangeValue(p, 0.48, 0.62) * (1 - rangeValue(p, 0.75, 0.9));
    const dusk = rangeValue(p, 0.79, 0.98);
    const stateNodes = nodes.current;

    if (stateNodes.leftDoor) {
      stateNodes.leftDoor.position.x = MathUtils.damp(
        stateNodes.leftDoor.position.x,
        stateNodes.leftDoorX - doorOpen * 2.05,
        8,
        delta,
      );
    }
    if (stateNodes.rightDoor) {
      stateNodes.rightDoor.position.x = MathUtils.damp(
        stateNodes.rightDoor.position.x,
        stateNodes.rightDoorX + doorOpen * 2.05,
        8,
        delta,
      );
    }
    if (stateNodes.entryDoor) {
      stateNodes.entryDoor.rotation.y = MathUtils.damp(
        stateNodes.entryDoor.rotation.y,
        stateNodes.entryRotation - doorOpen * 1.05,
        8,
        delta,
      );
    }
    if (stateNodes.roof) {
      stateNodes.roof.position.y = MathUtils.damp(
        stateNodes.roof.position.y,
        stateNodes.roofY + cutaway * 4.1,
        6,
        delta,
      );
      stateNodes.roof.rotation.z = MathUtils.damp(
        stateNodes.roof.rotation.z,
        cutaway * -0.035,
        6,
        delta,
      );
    }
    if (stateNodes.upper) {
      stateNodes.upper.position.y = MathUtils.damp(
        stateNodes.upper.position.y,
        stateNodes.upperY + cutaway * 3.25,
        6,
        delta,
      );
    }
    if (stateNodes.lowerCeiling) {
      stateNodes.lowerCeiling.visible = cutaway < 0.42;
    }
    if (stateNodes.water && !paused) {
      stateNodes.water.position.y =
        stateNodes.waterY + Math.sin(state.clock.elapsedTime * 0.55) * 0.008;
    }
    for (const material of stateNodes.warmMaterials) {
      // Three.js materials are intentionally updated inside the render loop.
      // eslint-disable-next-line react-hooks/immutability
      material.emissiveIntensity = MathUtils.lerp(0.055, 1.6, dusk);
    }

    if (stateNodes.arrivalResident) {
      const walk = smoothstep01(clamp01(p / 0.38));
      stateNodes.arrivalResident.visible = p < 0.49;
      stateNodes.arrivalResident.position.x = MathUtils.lerp(
        stateNodes.arrivalX,
        -2.35,
        walk,
      );
      stateNodes.arrivalResident.position.z = MathUtils.lerp(
        stateNodes.arrivalZ,
        2.8,
        walk,
      );
    }
    if (stateNodes.livingResident) {
      stateNodes.livingResident.visible = false;
    }
    if (stateNodes.terraceResident) {
      stateNodes.terraceResident.visible = p > 0.86;
    }
  });

  return (
    <group ref={root}>
      <InsightVillaModel />
    </group>
  );
}

export function VillaWorld({
  progress,
  activeChapter,
  reducedMotion,
  paused,
  onReady,
}: VillaWorldProps) {
  const { camera, pointer, scene, size } = useThree();
  const currentPosition = useRef(new Vector3());
  const currentTarget = useRef(new Vector3());
  const desiredPosition = useRef(new Vector3());
  const desiredTarget = useRef(new Vector3());
  const morningSky = useMemo(() => new Color("#aebbb5"), []);
  const afternoonSky = useMemo(() => new Color("#b8aa94"), []);
  const duskSky = useMemo(() => new Color("#555b58"), []);
  const colorScratch = useMemo(() => new Color(), []);
  const sun = useRef<DirectionalLight>(null);
  const isCompact = size.width < 760;

  useEffect(() => {
    const cameraStops = isCompact
      ? MOBILE_CAMERA_STOPS
      : DESKTOP_CAMERA_STOPS;
    const targetStops = isCompact
      ? MOBILE_TARGET_STOPS
      : DESKTOP_TARGET_STOPS;
    const firstPosition = cameraStops[0];
    const firstTarget = targetStops[0];
    currentPosition.current.set(...firstPosition);
    currentTarget.current.set(...firstTarget);
    camera.position.copy(currentPosition.current);
    camera.lookAt(currentTarget.current);
  }, [camera, isCompact]);

  useFrame((_, delta) => {
    const sourceProgress = progress.current;
    const chapterRange = CHAPTER_RANGES[activeChapter];
    const p =
      reducedMotion && chapterRange
        ? (chapterRange.start + chapterRange.end) * 0.5
        : sourceProgress;
    const cameraStops = isCompact
      ? MOBILE_CAMERA_STOPS
      : DESKTOP_CAMERA_STOPS;
    const targetStops = isCompact
      ? MOBILE_TARGET_STOPS
      : DESKTOP_TARGET_STOPS;
    const cameraPoint = interpolateStops(p, cameraStops);
    const targetPoint = interpolateStops(p, targetStops);

    const nextPosition = desiredPosition.current;
    const nextTarget = desiredTarget.current;
    nextPosition.set(...cameraPoint);
    nextTarget.set(...targetPoint);

    if (!reducedMotion && !isCompact) {
      nextPosition.x += pointer.x * 0.22;
      nextPosition.y += pointer.y * 0.11;
      nextTarget.x += pointer.x * 0.08;
      nextTarget.y += pointer.y * 0.04;
    }

    const cameraDamping = reducedMotion ? 12 : 5.4;
    currentPosition.current.lerp(
      nextPosition,
      1 - Math.exp(-cameraDamping * Math.min(delta, 0.05)),
    );
    currentTarget.current.lerp(
      nextTarget,
      1 - Math.exp(-(cameraDamping + 0.8) * Math.min(delta, 0.05)),
    );
    camera.position.copy(currentPosition.current);
    camera.lookAt(currentTarget.current);

    const dusk = rangeValue(p, 0.72, 1);
    const afternoon = rangeValue(p, 0.22, 0.54);
    colorScratch.copy(morningSky).lerp(afternoonSky, afternoon * 0.48);
    colorScratch.lerp(duskSky, dusk);
    if (scene.background instanceof Color) {
      scene.background.copy(colorScratch);
    }
    scene.fog?.color.copy(colorScratch);

    if (sun.current) {
      sun.current.position.x = MathUtils.lerp(-8, 7, p);
      sun.current.position.y = MathUtils.lerp(13, 5.8, dusk);
      sun.current.intensity = MathUtils.lerp(4.3, 2.25, dusk);
      sun.current.color.setRGB(
        MathUtils.lerp(1, 1, dusk),
        MathUtils.lerp(0.96, 0.67, dusk),
        MathUtils.lerp(0.84, 0.43, dusk),
      );
    }
  });

  return (
    <>
      <color attach="background" args={["#aebbb5"]} />
      <fog attach="fog" args={["#aebbb5", 23, 74]} />
      <hemisphereLight args={["#eef3ec", "#544a3d", 1.55]} />
      <ambientLight color="#c9d0c8" intensity={0.32} />
      <directionalLight
        ref={sun}
        position={[-8, 13, 8]}
        intensity={4.3}
        castShadow
        shadow-bias={-0.00016}
        shadow-normalBias={0.028}
        shadow-mapSize={isCompact ? [1024, 1024] : [1536, 1536]}
        shadow-camera-near={0.5}
        shadow-camera-far={46}
        shadow-camera-left={-16}
        shadow-camera-right={16}
        shadow-camera-top={16}
        shadow-camera-bottom={-16}
      />
      <pointLight
        position={[-2.3, 1.7, -1.8]}
        color="#ffb86b"
        intensity={11}
        distance={5.5}
        decay={2}
      />
      <pointLight
        position={[2.3, 2.15, -2.2]}
        color="#ffd09a"
        intensity={8}
        distance={5}
        decay={2}
      />

      <Landscape />
      <VillaAsset
        progress={progress}
        paused={paused}
        onReady={onReady}
      />
      <SurveyLines progress={progress} />
    </>
  );
}
