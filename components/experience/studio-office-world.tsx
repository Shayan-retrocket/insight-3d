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
  MathUtils,
  Mesh,
  NoColorSpace,
  PointLight,
  RepeatWrapping,
  SRGBColorSpace,
  Texture,
  Vector2,
} from "three";
import { InsightConceptCarModel } from "./insight-concept-car-model";
import { InsightVillaModel } from "./insight-villa-model";
import {
  DetailedMeetingChairs,
  StudioRoomDetails,
  StudioTabletopDetails,
} from "./studio-office-details";
import { StudioTeamCutouts } from "./studio-team-cutouts";

type StudioOfficeWorldProps = {
  progress: MutableRefObject<number>;
  activeChapter: number;
  reducedMotion: boolean;
  paused: boolean;
  compact: boolean;
};

type Vec3 = [number, number, number];

type OfficeMapSet = Readonly<{
  color: Texture;
  normal: Texture;
  roughness: Texture;
}>;

type OfficeSurfaceMaps = Readonly<{
  concrete: OfficeMapSet;
  marble: OfficeMapSet;
  wood: OfficeMapSet;
}>;

const OFFICE_POSITION: Vec3 = [-32, 0, -15];

const CAR_START: Vec3 = [-2.2, 0.12, 8.1];
const CAR_CONTROL_A: Vec3 = [-9.7, 0.12, 3.5];
const CAR_CONTROL_B: Vec3 = [-22.7, 0.12, -4.8];
const CAR_END: Vec3 = [-28.8, 0.12, -8.65];

const ROAD_ANGLE = -2.129;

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
  const gl = useThree((state) => state.gl);
  const sourceTextures = useTexture([
    "/materials/concrete/albedo-1k.jpg",
    "/materials/concrete/normal-gl-1k.jpg",
    "/materials/concrete/roughness-1k.jpg",
    "/materials/marble/albedo-1k.jpg",
    "/materials/marble/normal-gl-1k.jpg",
    "/materials/marble/roughness-1k.jpg",
    "/materials/wood-floor/albedo-1k.jpg",
    "/materials/wood-floor/normal-gl-1k.jpg",
    "/materials/wood-floor/roughness-1k.jpg",
  ]);

  const textures = useMemo(
    () => sourceTextures.map((texture) => texture.clone()),
    [sourceTextures],
  );

  useEffect(() => {
    const maxAnisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());

    textures.forEach((texture, index) => {
      texture.wrapS = RepeatWrapping;
      texture.wrapT = RepeatWrapping;
      texture.anisotropy = maxAnisotropy;
      texture.colorSpace =
        index === 0 || index === 3 || index === 6
          ? SRGBColorSpace
          : NoColorSpace;
      const family = Math.floor(index / 3);
      const repeat = family === 0 ? [5.5, 4] : family === 1 ? [4, 3] : [4, 2];
      texture.repeat.set(repeat[0], repeat[1]);
      texture.needsUpdate = true;
    });

    return () => {
      textures.forEach((texture) => texture.dispose());
    };
  }, [gl, textures]);

  return useMemo(
    () => ({
      concrete: {
        color: textures[0],
        normal: textures[1],
        roughness: textures[2],
      },
      marble: {
        color: textures[3],
        normal: textures[4],
        roughness: textures[5],
      },
      wood: {
        color: textures[6],
        normal: textures[7],
        roughness: textures[8],
      },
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

function ArrivalRoad({
  compact,
  surfaceMaps,
}: {
  compact: boolean;
  surfaceMaps: OfficeSurfaceMaps;
}) {
  return (
    <group>
      <RoundedBox
        args={[4.1, 0.16, 29.5]}
        radius={0.08}
        smoothness={3}
        position={[-14.5, 0.04, 0.2]}
        rotation={[0, ROAD_ANGLE, 0]}
        receiveShadow
      >
        <meshStandardMaterial
          color="#4f5250"
          map={surfaceMaps.concrete.color}
          normalMap={surfaceMaps.concrete.normal}
          normalScale={new Vector2(0.16, 0.16)}
          roughnessMap={surfaceMaps.concrete.roughness}
          roughness={0.98}
        />
      </RoundedBox>

      <RoundedBox
        args={[0.3, 0.23, 29.6]}
        radius={0.05}
        smoothness={3}
        position={[-15.56, 0.08, 1.9]}
        rotation={[0, ROAD_ANGLE, 0]}
        receiveShadow
      >
        <meshStandardMaterial
          color="#b3aca0"
          map={surfaceMaps.concrete.color}
          normalMap={surfaceMaps.concrete.normal}
          normalScale={new Vector2(0.24, 0.24)}
          roughnessMap={surfaceMaps.concrete.roughness}
          roughness={0.94}
        />
      </RoundedBox>
      <RoundedBox
        args={[0.3, 0.23, 29.6]}
        radius={0.05}
        smoothness={3}
        position={[-13.44, 0.08, -1.5]}
        rotation={[0, ROAD_ANGLE, 0]}
        receiveShadow
      >
        <meshStandardMaterial
          color="#b3aca0"
          map={surfaceMaps.concrete.color}
          normalMap={surfaceMaps.concrete.normal}
          normalScale={new Vector2(0.24, 0.24)}
          roughnessMap={surfaceMaps.concrete.roughness}
          roughness={0.94}
        />
      </RoundedBox>

      {!compact && (
        <Instances limit={11} receiveShadow>
          <boxGeometry args={[0.08, 0.018, 1.18]} />
          <meshStandardMaterial
            color="#c9c3b7"
            roughness={0.88}
            transparent
            opacity={0.62}
          />
          {Array.from({ length: 11 }, (_, index) => {
            const amount = (index + 0.65) / 11.8;
            return (
              <Instance
                key={index}
                position={[
                  MathUtils.lerp(-2.2, -27.1, amount),
                  0.112,
                  MathUtils.lerp(8.1, -7.45, amount),
                ]}
                rotation={[0, ROAD_ANGLE, 0]}
              />
            );
          })}
        </Instances>
      )}

      <RoundedBox
        args={[12.8, 0.2, 5.4]}
        radius={0.12}
        smoothness={4}
        position={[-31.25, 0.02, -8.65]}
        receiveShadow
      >
        <meshStandardMaterial
          color="#aaa397"
          map={surfaceMaps.concrete.color}
          normalMap={surfaceMaps.concrete.normal}
          normalScale={new Vector2(0.3, 0.3)}
          roughnessMap={surfaceMaps.concrete.roughness}
          roughness={0.92}
        />
      </RoundedBox>
    </group>
  );
}

function ArchitecturalCar({
  carRef,
  compact,
  activeChapter,
}: {
  carRef: MutableRefObject<Group | null>;
  compact: boolean;
  activeChapter: number;
}) {
  const modelUrl = compact
    ? "/models/insight-concept-car-lite.glb"
    : "/models/insight-concept-car.glb";

  return (
    <group
      ref={carRef}
      position={CAR_START}
      rotation={[0, -1.89, 0]}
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

      {activeChapter >= 5 ? (
        <Suspense fallback={null}>
          <group scale={0.96}>
            <InsightConceptCarModel
              modelUrl={modelUrl}
              compact={compact}
            />
          </group>
        </Suspense>
      ) : null}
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
    miniature.current?.traverse((object) => {
      if (!(object instanceof Mesh)) return;

      object.castShadow =
        !compact &&
        /slab|wall|roof|canopy|parapet|site_plinth|pool_coping/i.test(
          object.name,
        );
      object.receiveShadow = !/glass|water/i.test(object.name);
    });
  }, [compact]);

  return (
    <group
      ref={miniature}
      position={[0, compact ? 1.42 : 1.429, -0.12]}
      scale={compact ? 0.112 : 0.13}
      visible={activeChapter >= 7}
    >
      <InsightVillaModel />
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
          map={surfaceMaps.wood.color}
          normalMap={surfaceMaps.wood.normal}
          normalScale={new Vector2(0.3, 0.3)}
          roughnessMap={surfaceMaps.wood.roughness}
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
    <group>
      <StudioTeamCutouts
        compact={compact}
        visible={activeChapter >= 7}
      />
      <DetailedMeetingChairs
        compact={compact}
        castShadow
        visible={activeChapter >= 7}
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
    <group>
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
    <group>
      <RoundedBox
        args={[14.6, 0.26, 10.7]}
        radius={0.08}
        smoothness={4}
        position={[0, 0.08, 0]}
        receiveShadow
      >
        <meshStandardMaterial
          color="#c4bdb1"
          map={surfaceMaps.marble.color}
          normalMap={surfaceMaps.marble.normal}
          normalScale={new Vector2(0.2, 0.2)}
          roughnessMap={surfaceMaps.marble.roughness}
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
          map={surfaceMaps.concrete.color}
          normalMap={surfaceMaps.concrete.normal}
          normalScale={new Vector2(0.28, 0.28)}
          roughnessMap={surfaceMaps.concrete.roughness}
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
          map={surfaceMaps.concrete.color}
          normalMap={surfaceMaps.concrete.normal}
          normalScale={new Vector2(0.34, 0.34)}
          roughnessMap={surfaceMaps.concrete.roughness}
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
          map={surfaceMaps.concrete.color}
          normalMap={surfaceMaps.concrete.normal}
          normalScale={new Vector2(0.32, 0.32)}
          roughnessMap={surfaceMaps.concrete.roughness}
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
          map={surfaceMaps.concrete.color}
          normalMap={surfaceMaps.concrete.normal}
          normalScale={new Vector2(0.32, 0.32)}
          roughnessMap={surfaceMaps.concrete.roughness}
          roughness={0.9}
        />
      </RoundedBox>

      <Instances limit={FRONT_GLASS_PANELS.length} receiveShadow>
        <boxGeometry args={[1.58, 4.42, 0.055]} />
        <meshPhysicalMaterial
          color="#6d7979"
          roughness={0.1}
          metalness={0.04}
          transparent
          opacity={0.36}
          transmission={0.15}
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
          map={surfaceMaps.wood.color}
          normalMap={surfaceMaps.wood.normal}
          normalScale={new Vector2(0.22, 0.22)}
          roughnessMap={surfaceMaps.wood.roughness}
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

  useFrame((_, delta) => {
    if (paused || reducedMotion) return;

    const currentProgress = progress.current;
    const travel = stagedProgress(currentProgress, 0.74, 0.96);
    const carNode = car.current;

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
    }
    if (warmLightB.current) {
      warmLightB.current.intensity = MathUtils.damp(
        warmLightB.current.intensity,
        targetIntensity * 0.82,
        4.5,
        delta,
      );
    }
  });

  return (
    <group>
      <ArrivalRoad compact={compact} surfaceMaps={surfaceMaps} />
      <ArchitecturalCar
        carRef={car}
        compact={compact}
        activeChapter={activeChapter}
      />

      <group position={OFFICE_POSITION}>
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
          castShadow={!compact}
          shadow-mapSize-width={compact ? 256 : 512}
          shadow-mapSize-height={compact ? 256 : 512}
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
