"use client";

import { Instance, Instances, RoundedBox } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import type { MutableRefObject } from "react";
import { useEffect, useRef } from "react";
import { Group, MathUtils, PointLight } from "three";

type StudioOfficeWorldProps = {
  progress: MutableRefObject<number>;
  activeChapter: number;
  reducedMotion: boolean;
  paused: boolean;
  compact: boolean;
};

type Vec3 = [number, number, number];

const OFFICE_POSITION: Vec3 = [-32, 0, -15];

const CAR_START: Vec3 = [-2.2, 0.48, 8.1];
const CAR_CONTROL_A: Vec3 = [-10.8, 0.48, 5.3];
const CAR_CONTROL_B: Vec3 = [-22.7, 0.48, -4.8];
const CAR_END: Vec3 = [-28.8, 0.48, -8.65];

const ROAD_ANGLE = -2.129;

const TEAM: ReadonlyArray<{
  position: Vec3;
  rotation: number;
  scale: number;
  color: string;
}> = [
  {
    position: [-3.65, 1.67, -1.9],
    rotation: -1.08,
    scale: 1.02,
    color: "#494946",
  },
  {
    position: [-3.55, 1.67, 1.72],
    rotation: -2.08,
    scale: 0.94,
    color: "#55524e",
  },
  {
    position: [-0.85, 1.67, -2.2],
    rotation: -0.36,
    scale: 1.04,
    color: "#3f4141",
  },
  {
    position: [1.72, 1.67, -2.18],
    rotation: 0.58,
    scale: 0.97,
    color: "#58544e",
  },
  {
    position: [3.55, 1.67, -1.15],
    rotation: 1.28,
    scale: 1.01,
    color: "#454745",
  },
  {
    position: [3.5, 1.67, 1.72],
    rotation: 2.05,
    scale: 1.06,
    color: "#71665b",
  },
] as const;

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

const CHAIR_POSITIONS: ReadonlyArray<{
  position: Vec3;
  rotation: number;
}> = [
  { position: [-3.6, 0.56, -2.58], rotation: 0 },
  { position: [-3.55, 0.56, 2.48], rotation: Math.PI },
  { position: [-0.8, 0.56, -2.58], rotation: 0 },
  { position: [1.75, 0.56, -2.58], rotation: 0 },
  { position: [4.1, 0.56, -1.15], rotation: Math.PI / 2 },
  { position: [3.55, 0.56, 2.48], rotation: Math.PI },
] as const;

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

function ArrivalRoad({ compact }: { compact: boolean }) {
  return (
    <group>
      <RoundedBox
        args={[4.1, 0.16, 29.5]}
        radius={0.08}
        smoothness={3}
        position={[-14.5, -0.01, 0.2]}
        rotation={[0, ROAD_ANGLE, 0]}
        receiveShadow
      >
        <meshStandardMaterial color="#484b49" roughness={0.94} />
      </RoundedBox>

      <RoundedBox
        args={[0.3, 0.23, 29.6]}
        radius={0.05}
        smoothness={3}
        position={[-15.56, 0.04, 1.9]}
        rotation={[0, ROAD_ANGLE, 0]}
        receiveShadow
      >
        <meshStandardMaterial color="#aaa397" roughness={0.96} />
      </RoundedBox>
      <RoundedBox
        args={[0.3, 0.23, 29.6]}
        radius={0.05}
        smoothness={3}
        position={[-13.44, 0.04, -1.5]}
        rotation={[0, ROAD_ANGLE, 0]}
        receiveShadow
      >
        <meshStandardMaterial color="#aaa397" roughness={0.96} />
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
                  0.087,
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
        <meshStandardMaterial color="#918b80" roughness={0.91} />
      </RoundedBox>
    </group>
  );
}

function ArchitecturalCar({
  carRef,
  compact,
}: {
  carRef: MutableRefObject<Group | null>;
  compact: boolean;
}) {
  return (
    <group
      ref={carRef}
      position={CAR_START}
      rotation={[0, -1.89, 0]}
    >
      <RoundedBox
        args={[1.86, 0.48, 4.15]}
        radius={0.22}
        smoothness={5}
        position={[0, 0.48, 0]}
        castShadow={!compact}
        receiveShadow
      >
        <meshPhysicalMaterial
          color="#262a2b"
          roughness={0.26}
          metalness={0.62}
          clearcoat={0.72}
          clearcoatRoughness={0.18}
        />
      </RoundedBox>

      <mesh
        position={[0, 1.03, -0.18]}
        scale={[0.82, 0.52, 1.34]}
        castShadow={!compact}
      >
        <sphereGeometry args={[1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhysicalMaterial
          color="#15191a"
          roughness={0.14}
          metalness={0.18}
          transparent
          opacity={0.94}
          transmission={0.08}
        />
      </mesh>

      <Instances limit={4} castShadow={!compact}>
        <cylinderGeometry args={[0.34, 0.34, 0.26, 18]} />
        <meshStandardMaterial
          color="#171817"
          roughness={0.78}
          metalness={0.18}
        />
        {[
          [-0.94, 0.38, -1.32],
          [0.94, 0.38, -1.32],
          [-0.94, 0.38, 1.32],
          [0.94, 0.38, 1.32],
        ].map((position, index) => (
          <Instance
            key={index}
            position={position as Vec3}
            rotation={[0, 0, Math.PI / 2]}
          />
        ))}
      </Instances>

      <Instances limit={2}>
        <boxGeometry args={[0.5, 0.12, 0.055]} />
        <meshStandardMaterial
          color="#fff4d0"
          emissive="#ffdca0"
          emissiveIntensity={2.1}
          toneMapped={false}
        />
        <Instance position={[-0.56, 0.61, -2.09]} />
        <Instance position={[0.56, 0.61, -2.09]} />
      </Instances>

      <Instances limit={2}>
        <boxGeometry args={[0.46, 0.1, 0.05]} />
        <meshStandardMaterial
          color="#a6291f"
          emissive="#7d160f"
          emissiveIntensity={1.4}
          toneMapped={false}
        />
        <Instance position={[-0.57, 0.61, 2.09]} />
        <Instance position={[0.57, 0.61, 2.09]} />
      </Instances>
    </group>
  );
}

function TableVillaModel({ compact }: { compact: boolean }) {
  return (
    <group position={[0, 1.43, -0.12]} scale={compact ? 0.82 : 1}>
      <RoundedBox
        args={[3.65, 0.1, 1.92]}
        radius={0.035}
        smoothness={3}
        position={[0, 0.1, 0]}
        receiveShadow
      >
        <meshStandardMaterial color="#d8d2c7" roughness={0.82} />
      </RoundedBox>

      <RoundedBox
        args={[2.3, 0.52, 0.88]}
        radius={0.025}
        smoothness={3}
        position={[-0.38, 0.42, -0.24]}
        castShadow
      >
        <meshStandardMaterial color="#e7e1d7" roughness={0.72} />
      </RoundedBox>
      <RoundedBox
        args={[1.35, 0.46, 0.74]}
        radius={0.022}
        smoothness={3}
        position={[0.58, 0.87, -0.27]}
        castShadow
      >
        <meshStandardMaterial color="#d1c8ba" roughness={0.77} />
      </RoundedBox>

      <mesh position={[-0.62, 0.42, 0.222]}>
        <boxGeometry args={[1.58, 0.32, 0.035]} />
        <meshPhysicalMaterial
          color="#506265"
          roughness={0.15}
          metalness={0.04}
          transparent
          opacity={0.82}
        />
      </mesh>
      <mesh position={[0.58, 0.86, 0.117]}>
        <boxGeometry args={[0.92, 0.27, 0.035]} />
        <meshPhysicalMaterial
          color="#506265"
          roughness={0.15}
          transparent
          opacity={0.82}
        />
      </mesh>

      <RoundedBox
        args={[1.12, 0.035, 0.54]}
        radius={0.015}
        smoothness={3}
        position={[1.05, 0.17, 0.49]}
      >
        <meshPhysicalMaterial
          color="#547f83"
          roughness={0.14}
          metalness={0.08}
          clearcoat={0.72}
        />
      </RoundedBox>

      <Instances limit={5}>
        <boxGeometry args={[0.055, 0.38, 0.055]} />
        <meshStandardMaterial color="#393b39" roughness={0.48} />
        {[-0.38, 0, 0.38, 0.76, 1.14].map((x) => (
          <Instance
            key={x}
            position={[x, 1.25, -0.28]}
          />
        ))}
      </Instances>
      <mesh position={[0.38, 1.45, -0.28]}>
        <boxGeometry args={[1.72, 0.055, 0.74]} />
        <meshStandardMaterial color="#3b3d3b" roughness={0.5} />
      </mesh>
    </group>
  );
}

function MeetingTable({ compact }: { compact: boolean }) {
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
        <meshStandardMaterial color="#8b684a" roughness={0.48} />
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

      <TableVillaModel compact={compact} />
    </group>
  );
}

function TeamMeeting({ compact }: { compact: boolean }) {
  return (
    <group>
      <Instances limit={TEAM.length} castShadow={!compact}>
        <capsuleGeometry args={[0.24, 0.78, 5, 10]} />
        <meshStandardMaterial roughness={0.86} />
        {TEAM.map((person, index) => (
          <Instance
            key={index}
            position={person.position}
            rotation={[0, person.rotation, 0]}
            scale={[person.scale, person.scale, person.scale]}
            color={person.color}
          />
        ))}
      </Instances>

      <Instances limit={TEAM.length} castShadow={!compact}>
        <sphereGeometry args={[0.245, 14, 10]} />
        <meshStandardMaterial color="#9a7d69" roughness={0.9} />
        {TEAM.map((person, index) => (
          <Instance
            key={index}
            position={[
              person.position[0],
              2.43 * person.scale,
              person.position[2],
            ]}
            scale={person.scale}
            color={index === TEAM.length - 1 ? "#806957" : "#9a7d69"}
          />
        ))}
      </Instances>

      <Instances limit={CHAIR_POSITIONS.length} castShadow={!compact}>
        <boxGeometry args={[0.75, 0.09, 0.75]} />
        <meshStandardMaterial color="#393a39" roughness={0.64} />
        {CHAIR_POSITIONS.map((chair, index) => (
          <Instance
            key={index}
            position={chair.position}
            rotation={[0, chair.rotation, 0]}
          />
        ))}
      </Instances>

      <Instances limit={CHAIR_POSITIONS.length} castShadow={!compact}>
        <boxGeometry args={[0.72, 0.8, 0.08]} />
        <meshStandardMaterial color="#444542" roughness={0.7} />
        {CHAIR_POSITIONS.map((chair, index) => {
          const forwardX = Math.sin(chair.rotation) * 0.32;
          const forwardZ = Math.cos(chair.rotation) * 0.32;
          return (
            <Instance
              key={index}
              position={[
                chair.position[0] + forwardX,
                0.94,
                chair.position[2] + forwardZ,
              ]}
              rotation={[0, chair.rotation, 0]}
            />
          );
        })}
      </Instances>
    </group>
  );
}

function StudioInterior({ compact }: { compact: boolean }) {
  return (
    <group>
      <MeetingTable compact={compact} />
      <TeamMeeting compact={compact} />

      <group position={[5.22, 0.18, -4.34]}>
        <RoundedBox
          args={[2.35, 0.62, 0.7]}
          radius={0.055}
          smoothness={4}
          position={[0, 0.31, 0]}
          castShadow={!compact}
        >
          <meshStandardMaterial color="#514b43" roughness={0.76} />
        </RoundedBox>
        <Instances limit={3}>
          <boxGeometry args={[2.28, 0.08, 0.62]} />
          <meshStandardMaterial color="#8b765e" roughness={0.67} />
          <Instance position={[0, 1.12, 0]} />
          <Instance position={[0, 2.02, 0]} />
          <Instance position={[0, 2.92, 0]} />
        </Instances>
        {!compact && (
          <Instances limit={8}>
            <boxGeometry args={[0.18, 0.46, 0.38]} />
            <meshStandardMaterial roughness={0.78} />
            {Array.from({ length: 8 }, (_, index) => (
              <Instance
                key={index}
                position={[
                  -0.92 + (index % 4) * 0.58,
                  1.38 + Math.floor(index / 4) * 0.9,
                  0,
                ]}
                color={index % 3 === 0 ? "#b5a48e" : "#6b716c"}
              />
            ))}
          </Instances>
        )}
      </group>

      <group position={[-5.12, 0, -3.72]}>
        <RoundedBox
          args={[2.15, 0.76, 1.05]}
          radius={0.18}
          smoothness={5}
          position={[0, 0.54, 0]}
          castShadow={!compact}
        >
          <meshStandardMaterial color="#77736a" roughness={0.82} />
        </RoundedBox>
        <RoundedBox
          args={[2.15, 0.86, 0.24]}
          radius={0.1}
          smoothness={5}
          position={[0, 1.12, -0.4]}
        >
          <meshStandardMaterial color="#67645e" roughness={0.86} />
        </RoundedBox>
      </group>

      <group position={[-5.35, 0, 2.8]}>
        <RoundedBox
          args={[1.52, 0.64, 1.52]}
          radius={0.08}
          smoothness={4}
          position={[0, 0.32, 0]}
          castShadow={!compact}
        >
          <meshStandardMaterial color="#817768" roughness={0.91} />
        </RoundedBox>
        <mesh
          position={[0, 1.25, 0]}
          scale={[0.65, 1.25, 0.65]}
          castShadow={!compact}
        >
          <icosahedronGeometry args={[1, 2]} />
          <meshStandardMaterial color="#4e5c50" roughness={0.96} />
        </mesh>
      </group>
    </group>
  );
}

function OfficeShell({ compact }: { compact: boolean }) {
  return (
    <group>
      <RoundedBox
        args={[14.6, 0.26, 10.7]}
        radius={0.08}
        smoothness={4}
        position={[0, 0.08, 0]}
        receiveShadow
      >
        <meshStandardMaterial color="#b5aea1" roughness={0.88} />
      </RoundedBox>

      <RoundedBox
        args={[14.8, 0.38, 10.9]}
        radius={0.12}
        smoothness={5}
        position={[0, 5.03, 0]}
        castShadow={!compact}
        receiveShadow
      >
        <meshStandardMaterial color="#8d8578" roughness={0.86} />
      </RoundedBox>

      <RoundedBox
        args={[14.45, 4.75, 0.42]}
        radius={0.06}
        smoothness={4}
        position={[0, 2.52, -5.08]}
        castShadow={!compact}
        receiveShadow
      >
        <meshStandardMaterial color="#a49a8b" roughness={0.92} />
      </RoundedBox>

      <RoundedBox
        args={[0.55, 4.75, 10.1]}
        radius={0.07}
        smoothness={4}
        position={[-7.05, 2.52, 0]}
        castShadow={!compact}
        receiveShadow
      >
        <meshStandardMaterial color="#aaa092" roughness={0.9} />
      </RoundedBox>
      <RoundedBox
        args={[0.55, 4.75, 10.1]}
        radius={0.07}
        smoothness={4}
        position={[7.05, 2.52, 0]}
        castShadow={!compact}
        receiveShadow
      >
        <meshStandardMaterial color="#aaa092" roughness={0.9} />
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
        <meshStandardMaterial color="#c2bbb0" roughness={0.84} />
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

      <StudioInterior compact={compact} />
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
        <capsuleGeometry args={[0.24, 1.18, 4, 8]} />
        <meshStandardMaterial color="#455346" roughness={0.96} />
        {[-6.45, -5.78, -5.08, -4.42, 4.42, 5.08, 5.78, 6.45].map(
          (x, index) => (
            <Instance
              key={x}
              position={[x, 1.12 + (index % 2) * 0.12, 6.18]}
              scale={[
                0.75 + (index % 3) * 0.08,
                0.9 + (index % 2) * 0.16,
                0.75 + (index % 3) * 0.08,
              ]}
              color={index % 2 ? "#586252" : "#455346"}
            />
          ),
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
      carNode.position.y =
        CAR_START[1] + Math.sin(travel * Math.PI * 9) * 0.012;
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
      <ArrivalRoad compact={compact} />
      <ArchitecturalCar carRef={car} compact={compact} />

      <group position={OFFICE_POSITION}>
        <OfficeShell compact={compact} />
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
      </group>
    </group>
  );
}
