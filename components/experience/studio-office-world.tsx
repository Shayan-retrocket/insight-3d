"use client";

import {
  Instance,
  Instances,
  RoundedBox,
  useTexture,
} from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import type { MutableRefObject } from "react";
import {
  Suspense,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
} from "react";
import {
  Group,
  Material,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  PointLight,
  Texture,
} from "three";
import { InsightConceptCarModel } from "./insight-concept-car-model";
import { InsightVillaScene } from "./insight-villa-scene";
import {
  DetailedMeetingChairs,
  StudioRoomDetails,
  StudioTabletopDetails,
} from "./studio-office-details";
import { StudioTeamCutouts } from "./studio-team-cutouts";
import { VILLA_CAR_ROUTE } from "./villa-site-boundary";

type StudioOfficeWorldProps = {
  progress: MutableRefObject<number>;
  activeChapter: number;
  reducedMotion: boolean;
  paused: boolean;
  compact: boolean;
};

type Vec3 = [number, number, number];

type OfficeSurfaceMaps = Readonly<{
  concrete: Texture;
  marble: Texture;
  wood: Texture;
}>;

const OFFICE_POSITION: Vec3 = [-32, 0, -15];

const CAR_START = VILLA_CAR_ROUTE.startInside;
const CAR_CONTROL_A = VILLA_CAR_ROUTE.gate;
const CAR_CONTROL_B = VILLA_CAR_ROUTE.roadControl;
const CAR_END = VILLA_CAR_ROUTE.officeApron;

const FRONT_GLASS_PANELS: ReadonlyArray<Vec3> = [
  [-5.35, 2.55, 4.88],
  [-3.68, 2.55, 4.88],
  [3.68, 2.55, 4.88],
  [5.35, 2.55, 4.88],
] as const;

const FRONT_MULLIONS: ReadonlyArray<Vec3> = [
  [-6.25, 2.55, 4.79],
  [-4.5, 2.55, 4.79],
  [-2.82, 2.55, 4.79],
  [2.82, 2.55, 4.79],
  [4.5, 2.55, 4.79],
  [6.25, 2.55, 4.79],
] as const;

const CEILING_LIGHTS: ReadonlyArray<Vec3> = [
  [-4.8, 4.68, -2.8],
  [-2.4, 4.68, -2.8],
  [0, 4.68, -2.8],
  [2.4, 4.68, -2.8],
  [4.8, 4.68, -2.8],
  [-4.8, 4.68, 2.2],
  [-2.4, 4.68, 2.2],
  [0, 4.68, 2.2],
  [2.4, 4.68, 2.2],
  [4.8, 4.68, 2.2],
] as const;

function useOfficeSurfaceMaps(): OfficeSurfaceMaps {
  const textures = useTexture([
    "/materials/concrete/albedo-1k.webp",
    "/materials/marble/albedo-1k.webp",
    "/materials/wood-floor/albedo-1k.webp",
  ]) as Texture[];

  return useMemo(
    () => ({
      concrete: textures[0],
      marble: textures[1],
      wood: textures[2],
    }),
    [textures],
  );
}

function stagedProgress(value: number, start: number, end: number) {
  const normalized = MathUtils.clamp(
    (value - start) / Math.max(end - start, 0.0001),
    0,
    1,
  );
  return normalized * normalized * (3 - 2 * normalized);
}

function cubicPoint(
  start: number,
  controlA: number,
  controlB: number,
  end: number,
  t: number,
) {
  const inverse = 1 - t;
  return (
    inverse * inverse * inverse * start +
    3 * inverse * inverse * t * controlA +
    3 * inverse * t * t * controlB +
    t * t * t * end
  );
}

function cubicTangent(
  start: number,
  controlA: number,
  controlB: number,
  end: number,
  t: number,
) {
  const inverse = 1 - t;
  return (
    3 * inverse * inverse * (controlA - start) +
    6 * inverse * t * (controlB - controlA) +
    3 * t * t * (end - controlB)
  );
}

function ArchitecturalCar({
  carRef,
  activeChapter,
}: {
  carRef: MutableRefObject<Group | null>;
  activeChapter: number;
}) {
  const modelUrl = "/models/insight-concept-car-lite.glb";

  return (
    <group
      ref={carRef}
      position={CAR_START}
      rotation={[0, -1.89, 0]}
      visible={activeChapter >= 6}
    >
      <mesh
        position={[0, 0.018, 0.08]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[1.35, 2.55, 1]}
        renderOrder={-1}
      >
        <circleGeometry args={[1, 48]} />
        <meshBasicMaterial
          color="#080b0a"
          transparent
          opacity={0.34}
          depthWrite={false}
        />
      </mesh>

      <Suspense fallback={null}>
        <group scale={0.96}>
          <InsightConceptCarModel
            modelUrl={modelUrl}
            compact
          />
        </group>
      </Suspense>
    </group>
  );
}

function TableVillaModel({
  compact,
  activeChapter,
}: {
  compact: boolean;
  activeChapter: number;
}) {
  const miniature = useRef<Group>(null);

  useLayoutEffect(() => {
    const materialCopies = new Map<Material, Material>();
    miniature.current?.traverse((object) => {
      if (!(object instanceof Mesh)) return;

      object.castShadow = false;
      object.receiveShadow = false;
      const materials = Array.isArray(object.material)
        ? object.material
        : [object.material];
      const lightweightMaterials = materials.map((material) => {
        const cached = materialCopies.get(material);
        if (cached) return cached;
        if (!(material instanceof MeshStandardMaterial)) return material;

        const lightweight = new MeshStandardMaterial({
          name: material.name,
          color: material.color,
          map: material.map,
          normalMap: material.normalMap,
          normalScale: material.normalScale,
          roughnessMap: material.roughnessMap,
          roughness: material.roughness,
          metalnessMap: material.metalnessMap,
          metalness: material.metalness,
          emissive: material.emissive,
          emissiveMap: material.emissiveMap,
          emissiveIntensity: material.emissiveIntensity,
          transparent: material.transparent,
          opacity: material.opacity,
          alphaTest: material.alphaTest,
          side: material.side,
          depthWrite: material.depthWrite,
          depthTest: material.depthTest,
          envMapIntensity: material.envMapIntensity,
        });
        materialCopies.set(material, lightweight);
        return lightweight;
      });
      object.material = Array.isArray(object.material)
        ? lightweightMaterials
        : lightweightMaterials[0];
    });

    return () => {
      materialCopies.forEach((material) => material.dispose());
    };
  }, []);

  return (
    <group
      ref={miniature}
      position={[0, compact ? 1.42 : 1.429, -0.12]}
      scale={compact ? 0.112 : 0.13}
      visible={activeChapter >= 8}
    >
      <InsightVillaScene modelUrl="/models/insight-villa-miniature.glb" />
    </group>
  );
}

function MeetingTable({
  compact,
  activeChapter,
  surfaceMaps,
}: {
  compact: boolean;
  activeChapter: number;
  surfaceMaps: OfficeSurfaceMaps;
}) {
  return (
    <group position={[0, 0, -0.25]}>
      <RoundedBox
        args={[7.25, 0.18, 2.55]}
        radius={0.12}
        smoothness={5}
        position={[0, 1.27, 0]}
        castShadow={!compact}
        receiveShadow
      >
        <meshStandardMaterial
          color="#9a7655"
          map={surfaceMaps.wood}
          roughness={0.46}
          metalness={0.02}
        />
      </RoundedBox>

      <Instances limit={2} castShadow={!compact}>
        <boxGeometry args={[0.28, 1.2, 1.78]} />
        <meshStandardMaterial
          color="#2f302f"
          roughness={0.58}
          metalness={0.46}
        />
        <Instance position={[-2.62, 0.64, 0]} />
        <Instance position={[2.62, 0.64, 0]} />
      </Instances>

      <Instances limit={3}>
        <boxGeometry args={[0.75, 0.024, 0.48]} />
        <meshStandardMaterial color="#d7d1c7" roughness={0.72} />
        <Instance
          position={[-2.12, 1.375, 0.52]}
          rotation={[0, 0.18, 0]}
        />
        <Instance
          position={[2.14, 1.375, -0.5]}
          rotation={[0, -0.28, 0]}
        />
        <Instance
          position={[2.28, 1.375, 0.52]}
          rotation={[0, 0.12, 0]}
        />
      </Instances>

      <TableVillaModel compact={compact} activeChapter={activeChapter} />
    </group>
  );
}

function TeamMeeting({
  compact,
  activeChapter,
}: {
  compact: boolean;
  activeChapter: number;
}) {
  return (
    <group visible={activeChapter >= 8}>
      <StudioTeamCutouts
        compact={compact}
        visible
      />
      <DetailedMeetingChairs
        compact={compact}
        castShadow
        visible
      />
    </group>
  );
}

function StudioInterior({
  compact,
  activeChapter,
  surfaceMaps,
}: {
  compact: boolean;
  activeChapter: number;
  surfaceMaps: OfficeSurfaceMaps;
}) {
  return (
    <group visible={activeChapter >= 8}>
      <MeetingTable
        compact={compact}
        activeChapter={activeChapter}
        surfaceMaps={surfaceMaps}
      />
      <StudioTabletopDetails
        compact={compact}
        castShadow
        visible={activeChapter >= 7}
      />
      <TeamMeeting compact={compact} activeChapter={activeChapter} />
      <StudioRoomDetails
        compact={compact}
        castShadow
        visible={activeChapter >= 7}
      />
    </group>
  );
}

function OfficeShell({
  compact,
  activeChapter,
  surfaceMaps,
}: {
  compact: boolean;
  activeChapter: number;
  surfaceMaps: OfficeSurfaceMaps;
}) {
  return (
    <group visible={activeChapter >= 7}>
      <RoundedBox
        args={[14.6, 0.26, 10.7]}
        radius={0.08}
        smoothness={4}
        position={[0, 0.08, 0]}
        receiveShadow
      >
        <meshStandardMaterial
          color="#c4bdb1"
          map={surfaceMaps.marble}
          roughness={0.58}
          metalness={0.02}
        />
      </RoundedBox>

      <RoundedBox
        args={[14.8, 0.38, 10.9]}
        radius={0.12}
        smoothness={5}
        position={[0, 5.03, 0]}
        castShadow={!compact}
        receiveShadow
      >
        <meshStandardMaterial
          color="#a79f92"
          map={surfaceMaps.concrete}
          roughness={0.88}
        />
      </RoundedBox>

      <RoundedBox
        args={[14.45, 4.75, 0.42]}
        radius={0.06}
        smoothness={4}
        position={[0, 2.52, -5.08]}
        castShadow={!compact}
        receiveShadow
      >
        <meshStandardMaterial
          color="#aaa194"
          map={surfaceMaps.concrete}
          roughness={0.9}
        />
      </RoundedBox>

      <RoundedBox
        args={[0.55, 4.75, 10.1]}
        radius={0.07}
        smoothness={4}
        position={[-7.05, 2.52, 0]}
        castShadow={!compact}
        receiveShadow
      >
        <meshStandardMaterial
          color="#b1a89b"
          map={surfaceMaps.concrete}
          roughness={0.9}
        />
      </RoundedBox>
      <RoundedBox
        args={[0.55, 4.75, 10.1]}
        radius={0.07}
        smoothness={4}
        position={[7.05, 2.52, 0]}
        castShadow={!compact}
        receiveShadow
      >
        <meshStandardMaterial
          color="#b1a89b"
          map={surfaceMaps.concrete}
          roughness={0.9}
        />
      </RoundedBox>

      <Instances limit={FRONT_GLASS_PANELS.length} receiveShadow>
        <boxGeometry args={[1.58, 4.42, 0.055]} />
        <meshStandardMaterial
          color="#6d7979"
          roughness={0.1}
          metalness={0.04}
          transparent
          opacity={0.36}
          depthWrite={false}
        />
        {FRONT_GLASS_PANELS.map((position, index) => (
          <Instance
            key={index}
            position={position}
          />
        ))}
      </Instances>

      <Instances limit={FRONT_MULLIONS.length} castShadow={!compact}>
        <boxGeometry args={[0.095, 4.58, 0.14]} />
        <meshStandardMaterial
          color="#252827"
          roughness={0.42}
          metalness={0.58}
        />
        {FRONT_MULLIONS.map((position, index) => (
          <Instance
            key={index}
            position={position}
          />
        ))}
      </Instances>

      <mesh position={[0, 4.76, 4.82]}>
        <boxGeometry args={[14.2, 0.14, 0.16]} />
        <meshStandardMaterial
          color="#282a29"
          roughness={0.46}
          metalness={0.48}
        />
      </mesh>

      <RoundedBox
        args={[3.15, 0.12, 5.4]}
        radius={0.04}
        smoothness={3}
        position={[0, 0.25, 7.48]}
        receiveShadow
      >
        <meshStandardMaterial
          color="#b99570"
          map={surfaceMaps.wood}
          roughness={0.58}
        />
      </RoundedBox>

      <Instances limit={CEILING_LIGHTS.length}>
        <boxGeometry args={[0.66, 0.045, 0.08]} />
        <meshStandardMaterial
          color="#ffe4b0"
          emissive="#ffc874"
          emissiveIntensity={2.4}
          toneMapped={false}
        />
        {CEILING_LIGHTS.map((position, index) => (
          <Instance
            key={index}
            position={position}
          />
        ))}
      </Instances>

      {!compact && (
        <Instances limit={18} receiveShadow>
          <boxGeometry args={[0.12, 3.8, 0.16]} />
          <meshStandardMaterial color="#765b42" roughness={0.72} />
          {Array.from({ length: 18 }, (_, index) => (
            <Instance
              key={index}
              position={[-6.62 + index * 0.34, 2.2, -4.79]}
            />
          ))}
        </Instances>
      )}

      <StudioInterior
        compact={compact}
        activeChapter={activeChapter}
        surfaceMaps={surfaceMaps}
      />
    </group>
  );
}

function ExteriorPlanters({ compact }: { compact: boolean }) {
  if (compact) return null;

  return (
    <group>
      <Instances limit={2} receiveShadow castShadow>
        <boxGeometry args={[3.2, 0.72, 1.05]} />
        <meshStandardMaterial color="#81796e" roughness={0.95} />
        <Instance position={[-5.4, 0.36, 6.18]} />
        <Instance position={[5.4, 0.36, 6.18]} />
      </Instances>
      <Instances limit={8} castShadow>
        <cylinderGeometry args={[0.028, 0.052, 1.15, 10]} />
        <meshStandardMaterial color="#5a4939" roughness={0.94} />
        {[-6.45, -5.78, -5.08, -4.42, 4.42, 5.08, 5.78, 6.45].map(
          (x, index) => (
            <Instance
              key={x}
              position={[x, 1.16, 6.18]}
              rotation={[
                (index % 3 - 1) * 0.06,
                index * 0.42,
                (index % 2 ? 1 : -1) * 0.08,
              ]}
              scale={[1, 0.9 + (index % 3) * 0.08, 1]}
            />
          ),
        )}
      </Instances>
      <Instances limit={8} castShadow>
        <sphereGeometry args={[1, 18, 12]} />
        <meshStandardMaterial color="#566453" roughness={0.94} />
        {[-6.45, -5.78, -5.08, -4.42, 4.42, 5.08, 5.78, 6.45].map(
          (x, index) => (
            <Instance
              key={x}
              position={[x, 1.36 + (index % 2) * 0.12, 6.18]}
              scale={[
                0.58 + (index % 3) * 0.06,
                0.38 + (index % 2) * 0.08,
                0.48 + (index % 3) * 0.04,
              ]}
              color={index % 2 ? "#66725e" : "#566453"}
            />
          ),
        )}
      </Instances>
      <Instances limit={16} castShadow>
        <sphereGeometry args={[1, 14, 9]} />
        <meshStandardMaterial color="#73806b" roughness={0.95} />
        {[-6.45, -5.78, -5.08, -4.42, 4.42, 5.08, 5.78, 6.45].flatMap(
          (x, index) =>
            [-1, 1].map((side) => (
              <Instance
                key={`${x}-${side}`}
                position={[
                  x + side * (0.24 + (index % 2) * 0.04),
                  1.58 + (index % 3) * 0.05,
                  6.18 + side * 0.08,
                ]}
                rotation={[
                  side * 0.18,
                  index * 0.72,
                  side * 0.32,
                ]}
                scale={[
                  0.32 + (index % 2) * 0.04,
                  0.16,
                  0.24,
                ]}
                color={side > 0 ? "#73806b" : "#64705d"}
              />
            )),
        )}
      </Instances>
    </group>
  );
}

export function StudioOfficeWorld({
  progress,
  activeChapter,
  reducedMotion,
  paused,
  compact,
}: StudioOfficeWorldProps) {
  const car = useRef<Group>(null);
  const warmLightA = useRef<PointLight>(null);
  const warmLightB = useRef<PointLight>(null);
  const lastProgress = useRef(-1);
  const settleBudget = useRef(0);
  const surfaceMaps = useOfficeSurfaceMaps();
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    if (!reducedMotion) return;

    const carNode = car.current;
    const travel = activeChapter < 7 ? 0 : activeChapter === 7 ? 0.68 : 1;
    if (carNode) {
      carNode.visible = activeChapter >= 7;
      carNode.position.set(
        cubicPoint(
          CAR_START[0],
          CAR_CONTROL_A[0],
          CAR_CONTROL_B[0],
          CAR_END[0],
          travel,
        ),
        CAR_START[1],
        cubicPoint(
          CAR_START[2],
          CAR_CONTROL_A[2],
          CAR_CONTROL_B[2],
          CAR_END[2],
          travel,
        ),
      );
      carNode.rotation.y = Math.atan2(
        cubicTangent(
          CAR_START[0],
          CAR_CONTROL_A[0],
          CAR_CONTROL_B[0],
          CAR_END[0],
          travel,
        ),
        cubicTangent(
          CAR_START[2],
          CAR_CONTROL_A[2],
          CAR_CONTROL_B[2],
          CAR_END[2],
          travel,
        ),
      );
    }

    const stableIntensity =
      activeChapter === 8 ? (compact ? 4.2 : 6.6) : 0;
    if (warmLightA.current) {
      warmLightA.current.intensity = stableIntensity;
    }
    if (warmLightB.current) {
      warmLightB.current.intensity = stableIntensity * 0.82;
    }
    invalidate();
  }, [activeChapter, compact, invalidate, reducedMotion]);

  useFrame((state, delta) => {
    if (paused || reducedMotion) return;

    const currentProgress = progress.current;
    if (Math.abs(currentProgress - lastProgress.current) > 0.00005) {
      lastProgress.current = currentProgress;
      settleBudget.current = 10;
    }
    const travel = stagedProgress(currentProgress, 0.74, 0.96);
    const carNode = car.current;
    let settling = false;

    if (carNode) {
      const nextX = cubicPoint(
        CAR_START[0],
        CAR_CONTROL_A[0],
        CAR_CONTROL_B[0],
        CAR_END[0],
        travel,
      );
      const nextZ = cubicPoint(
        CAR_START[2],
        CAR_CONTROL_A[2],
        CAR_CONTROL_B[2],
        CAR_END[2],
        travel,
      );
      const tangentX = cubicTangent(
        CAR_START[0],
        CAR_CONTROL_A[0],
        CAR_CONTROL_B[0],
        CAR_END[0],
        travel,
      );
      const tangentZ = cubicTangent(
        CAR_START[2],
        CAR_CONTROL_A[2],
        CAR_CONTROL_B[2],
        CAR_END[2],
        travel,
      );

      carNode.visible = currentProgress > 0.705;
      carNode.position.x = MathUtils.damp(
        carNode.position.x,
        nextX,
        7.4,
        delta,
      );
      carNode.position.z = MathUtils.damp(
        carNode.position.z,
        nextZ,
        7.4,
        delta,
      );
      carNode.position.y = CAR_START[1];
      carNode.rotation.y = MathUtils.damp(
        carNode.rotation.y,
        Math.atan2(tangentX, tangentZ),
        8,
        delta,
      );
      settling ||=
        Math.abs(carNode.position.x - nextX) > 0.001 ||
        Math.abs(carNode.position.z - nextZ) > 0.001;
    }

    const officeReveal = stagedProgress(currentProgress, 0.82, 0.94);
    const targetIntensity = compact
      ? 4.2 * officeReveal
      : 6.6 * officeReveal;
    if (warmLightA.current) {
      warmLightA.current.intensity = MathUtils.damp(
        warmLightA.current.intensity,
        targetIntensity,
        4.5,
        delta,
      );
      settling ||=
        Math.abs(warmLightA.current.intensity - targetIntensity) > 0.01;
    }
    if (warmLightB.current) {
      warmLightB.current.intensity = MathUtils.damp(
        warmLightB.current.intensity,
        targetIntensity * 0.82,
        4.5,
        delta,
      );
      settling ||=
        Math.abs(warmLightB.current.intensity - targetIntensity * 0.82) >
        0.01;
    }

    if (settling && settleBudget.current > 0) {
      settleBudget.current -= 1;
      state.invalidate();
    }
  });

  return (
    <group visible={activeChapter >= 6}>
      <ArchitecturalCar
        carRef={car}
        activeChapter={activeChapter}
      />

      <group position={OFFICE_POSITION} visible={activeChapter >= 7}>
        <OfficeShell
          compact={compact}
          activeChapter={activeChapter}
          surfaceMaps={surfaceMaps}
        />
        <ExteriorPlanters compact={compact} />

        <pointLight
          ref={warmLightA}
          position={[-3.5, 3.55, 1.2]}
          color="#ffd29a"
          intensity={0}
          distance={11}
          decay={2}
        />
        <pointLight
          ref={warmLightB}
          position={[3.7, 3.45, -1.7]}
          color="#ffc483"
          intensity={0}
          distance={10}
          decay={2}
        />
        <rectAreaLight
          position={[0, 4.62, 0.4]}
          rotation={[-Math.PI / 2, 0, 0]}
          width={10.5}
          height={6.4}
          color="#fff0dc"
          intensity={compact ? 1.8 : 2.8}
        />
        <rectAreaLight
          position={[0, 2.6, 4.45]}
          width={11.5}
          height={3.6}
          color="#c9e3ee"
          intensity={compact ? 1.2 : 2}
        />
      </group>
    </group>
  );
}
