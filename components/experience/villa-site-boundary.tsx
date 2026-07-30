"use client";

import {
  Instance,
  Instances,
  RoundedBox,
  useTexture,
} from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import type { ThreeElements } from "@react-three/fiber";
import type { MutableRefObject } from "react";
import { useEffect, useMemo, useRef } from "react";
import {
  Group,
  MathUtils,
  MeshStandardMaterial,
  NoColorSpace,
  RepeatWrapping,
  Shape,
  ShapeGeometry,
  SRGBColorSpace,
  Texture,
  Vector2,
} from "three";

type Vec3 = readonly [x: number, y: number, z: number];

type VillaSiteBoundaryProps = ThreeElements["group"] & {
  compact?: boolean;
  includePublicRoad?: boolean;
  progress?: MutableRefObject<number>;
  activeChapter?: number;
  reducedMotion?: boolean;
};

type BoundaryMaterials = Readonly<{
  wall: MeshStandardMaterial;
  cap: MeshStandardMaterial;
  paving: MeshStandardMaterial;
  asphalt: MeshStandardMaterial;
  metal: MeshStandardMaterial;
  darkMetal: MeshStandardMaterial;
  hedge: MeshStandardMaterial;
  light: MeshStandardMaterial;
}>;

export const VILLA_SITE_LIMITS = {
  west: -9.55,
  east: 9.55,
  north: -10.3,
  south: 10.25,
} as const;

/**
 * These points let the car leave through the gate instead of starting beside
 * the pool. The last point lands on the existing office arrival apron.
 */
export const VILLA_CAR_ROUTE = {
  startInside: [-7.45, 0.12, 4.72],
  gate: [-10.65, 0.12, 3.08],
  roadControl: [-19.2, 0.12, -2.35],
  officeApron: [-28.8, 0.12, -8.45],
} as const satisfies Record<string, Vec3>;

const WEST = VILLA_SITE_LIMITS.west;
const EAST = VILLA_SITE_LIMITS.east;
const NORTH = VILLA_SITE_LIMITS.north;
const SOUTH = VILLA_SITE_LIMITS.south;
const VEHICLE_GATE = { min: 1.05, max: 5.55, center: 3.3 } as const;
const PEDESTRIAN_GATE = { min: 6.42, max: 7.7, center: 7.06 } as const;
const ROAD_ANGLE = -2.129;
const ROAD_CENTER: Vec3 = [-20.3, 0.035, -3.04];
const ROAD_LENGTH = 20.15;
const ROAD_DIRECTION = [Math.sin(ROAD_ANGLE), Math.cos(ROAD_ANGLE)] as const;
const ROAD_NORMAL = [Math.cos(ROAD_ANGLE), -Math.sin(ROAD_ANGLE)] as const;

function positionsAlongRoad(
  offsets: readonly number[],
  lateralOffset = 0,
): Vec3[] {
  return offsets.map((offset) => [
    ROAD_CENTER[0] +
      ROAD_DIRECTION[0] * offset +
      ROAD_NORMAL[0] * lateralOffset,
    ROAD_CENTER[1],
    ROAD_CENTER[2] +
      ROAD_DIRECTION[1] * offset +
      ROAD_NORMAL[1] * lateralOffset,
  ]);
}

function hedgeLine(
  axis: "x" | "z",
  fixed: number,
  start: number,
  end: number,
  spacing = 0.78,
) {
  const count = Math.floor(Math.abs(end - start) / spacing) + 1;
  return Array.from({ length: count }, (_, index) => {
    const amount = count === 1 ? 0 : index / (count - 1);
    const moving = start + (end - start) * amount;
    return {
      position:
        axis === "x"
          ? ([moving, 0.68, fixed] as Vec3)
          : ([fixed, 0.68, moving] as Vec3),
      scale:
        axis === "x"
          ? ([
              0.56 + (index % 3) * 0.04,
              0.72 + (index % 2) * 0.08,
              0.5,
            ] as Vec3)
          : ([
              0.5,
              0.72 + (index % 2) * 0.08,
              0.56 + (index % 3) * 0.04,
            ] as Vec3),
      rotation: index * 0.61,
    };
  });
}

const HEDGE_CLUSTERS = [
  ...hedgeLine("x", NORTH + 0.58, WEST + 1, EAST - 1),
  ...hedgeLine("z", EAST - 0.58, NORTH + 1, SOUTH - 1.2),
  ...hedgeLine("z", WEST + 0.58, NORTH + 1, 0.3),
  ...hedgeLine("z", WEST + 0.58, 8.22, SOUTH - 0.65),
  ...hedgeLine("x", SOUTH - 0.58, WEST + 0.8, -5.9),
  ...hedgeLine("x", SOUTH - 0.58, 6.25, EAST - 0.8),
] as const;

const VEHICLE_SLATS = Array.from({ length: 24 }, (_, index) => ({
  position: [
    WEST + 0.035,
    1.06,
    VEHICLE_GATE.min + 0.16 + index * 0.18,
  ] as Vec3,
  color: index % 3 === 0 ? "#4c4c47" : "#333632",
}));

const PEDESTRIAN_SLATS = Array.from({ length: 7 }, (_, index) => ({
  position: [
    WEST + 0.035,
    1.06,
    PEDESTRIAN_GATE.min + 0.13 + index * 0.17,
  ] as Vec3,
  color: index % 2 === 0 ? "#454741" : "#30322f",
}));

const ROAD_MARKS = positionsAlongRoad([-8.2, -4.1, 0, 4.1, 8.2]);
const DRAIN_SLOTS = Array.from({ length: 18 }, (_, index) => [
  WEST + 0.32,
  0.152,
  VEHICLE_GATE.min + 0.18 + index * 0.24,
] as Vec3);
const DRIVEWAY_BOLLARDS = [
  [-7.8, 0.44, 6.17],
  [-8.62, 0.44, 4.95],
] as const satisfies readonly Vec3[];

function useBoundaryMaterials(): BoundaryMaterials {
  const gl = useThree((state) => state.gl);
  const sourceTextures = useTexture([
    "/materials/concrete/albedo-1k.webp",
    "/materials/concrete/normal-gl-1k.webp",
    "/materials/concrete/roughness-1k.webp",
    "/materials/marble/albedo-1k.webp",
    "/materials/marble/normal-gl-1k.webp",
    "/materials/marble/roughness-1k.webp",
  ]) as Texture[];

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
        index === 0 || index === 3 ? SRGBColorSpace : NoColorSpace;
      const isConcrete = index < 3;
      texture.repeat.set(isConcrete ? 4.8 : 3.2, isConcrete ? 4.8 : 3.2);
      texture.needsUpdate = true;
    });

    return () => {
      textures.forEach((texture) => texture.dispose());
    };
  }, [gl, textures]);

  const materials = useMemo(() => {
    const concreteOptions = {
      map: textures[0],
      normalMap: textures[1],
      roughnessMap: textures[2],
    };
    const stoneOptions = {
      map: textures[3],
      normalMap: textures[4],
      roughnessMap: textures[5],
    };

    return {
      wall: new MeshStandardMaterial({
        ...concreteOptions,
        color: "#aaa396",
        normalScale: new Vector2(0.19, 0.19),
        roughness: 0.9,
        envMapIntensity: 0.78,
      }),
      cap: new MeshStandardMaterial({
        ...stoneOptions,
        color: "#b9ac98",
        normalScale: new Vector2(0.11, 0.11),
        roughness: 0.72,
        envMapIntensity: 0.92,
      }),
      paving: new MeshStandardMaterial({
        ...stoneOptions,
        color: "#a99e8d",
        normalScale: new Vector2(0.14, 0.14),
        roughness: 0.8,
        envMapIntensity: 0.84,
      }),
      asphalt: new MeshStandardMaterial({
        ...concreteOptions,
        color: "#3b403e",
        normalScale: new Vector2(0.26, 0.26),
        roughness: 0.98,
        envMapIntensity: 0.42,
      }),
      metal: new MeshStandardMaterial({
        color: "#4a4a45",
        metalness: 0.72,
        roughness: 0.32,
        envMapIntensity: 1.35,
      }),
      darkMetal: new MeshStandardMaterial({
        color: "#222522",
        metalness: 0.64,
        roughness: 0.36,
        envMapIntensity: 1.18,
      }),
      hedge: new MeshStandardMaterial({
        color: "#52604f",
        roughness: 0.94,
        envMapIntensity: 0.5,
      }),
      light: new MeshStandardMaterial({
        color: "#ffe4b4",
        emissive: "#ffc774",
        emissiveIntensity: 3.2,
        roughness: 0.34,
      }),
    } satisfies BoundaryMaterials;
  }, [textures]);

  useEffect(
    () => () => {
      Object.values(materials).forEach((material) => material.dispose());
    },
    [materials],
  );

  return materials;
}

function WallSegment({
  position,
  size,
  materials,
}: {
  position: Vec3;
  size: Vec3;
  materials: BoundaryMaterials;
}) {
  return (
    <group>
      <RoundedBox
        args={[size[0], size[1], size[2]]}
        radius={0.055}
        smoothness={3}
        position={position}
        material={materials.wall}
        castShadow
        receiveShadow
      />
      <RoundedBox
        args={[size[0] + 0.08, 0.09, size[2] + 0.08]}
        radius={0.025}
        smoothness={3}
        position={[position[0], position[1] + size[1] * 0.5 + 0.045, position[2]]}
        material={materials.cap}
        castShadow
        receiveShadow
      />
    </group>
  );
}

function GatePier({
  position,
  materials,
  intercom = false,
}: {
  position: Vec3;
  materials: BoundaryMaterials;
  intercom?: boolean;
}) {
  return (
    <group position={position}>
      <RoundedBox
        args={[0.58, 2.18, 0.58]}
        radius={0.055}
        smoothness={4}
        material={materials.wall}
        castShadow
        receiveShadow
      />
      <RoundedBox
        args={[0.68, 0.12, 0.68]}
        radius={0.035}
        smoothness={3}
        position={[0, 1.12, 0]}
        material={materials.cap}
        castShadow
        receiveShadow
      />
      <mesh
        position={[0.302, 0.5, 0]}
        rotation={[0, Math.PI / 2, 0]}
        material={materials.darkMetal}
        castShadow
      >
        <boxGeometry args={[0.26, 0.48, 0.045]} />
      </mesh>
      <mesh
        position={[0.328, 0.62, 0]}
        rotation={[0, Math.PI / 2, 0]}
        material={materials.light}
      >
        <boxGeometry args={[0.12, 0.08, 0.018]} />
      </mesh>
      {intercom ? (
        <group position={[0.334, 0.02, 0]}>
          <mesh
            rotation={[0, Math.PI / 2, 0]}
            material={materials.metal}
            castShadow
          >
            <boxGeometry args={[0.22, 0.36, 0.035]} />
          </mesh>
          <mesh
            position={[0.02, 0.07, 0]}
            rotation={[0, Math.PI / 2, 0]}
            material={materials.darkMetal}
          >
            <circleGeometry args={[0.035, 20]} />
          </mesh>
        </group>
      ) : null}
    </group>
  );
}

function BoundaryLights({ materials }: { materials: BoundaryMaterials }) {
  const positions: readonly Vec3[] = [
    [EAST - 0.19, 0.52, -6.5],
    [EAST - 0.19, 0.52, -1.6],
    [EAST - 0.19, 0.52, 3.3],
    [-5.7, 0.52, NORTH + 0.19],
    [0, 0.52, NORTH + 0.19],
    [5.7, 0.52, NORTH + 0.19],
  ];

  return (
    <>
      {positions.map((position, index) => (
        <group key={index} position={position}>
          <mesh
            material={materials.darkMetal}
            rotation={[0, position[0] > 9 ? -Math.PI / 2 : 0, 0]}
          >
            <boxGeometry args={[0.24, 0.29, 0.05]} />
          </mesh>
          <mesh
            position={[0, -0.015, 0.029]}
            material={materials.light}
            rotation={[0, position[0] > 9 ? -Math.PI / 2 : 0, 0]}
          >
            <boxGeometry args={[0.13, 0.055, 0.012]} />
          </mesh>
        </group>
      ))}
    </>
  );
}

function PrivateDriveway({
  materials,
  compact,
}: {
  materials: BoundaryMaterials;
  compact: boolean;
}) {
  const drivewayGeometry = useMemo(() => {
    const shape = new Shape();
    shape.moveTo(-5.82, -7.54);
    shape.lineTo(-4.18, -5.04);
    shape.lineTo(-8.74, -2.13);
    shape.lineTo(-10.35, -4.67);
    shape.closePath();
    return new ShapeGeometry(shape);
  }, []);

  useEffect(() => () => drivewayGeometry.dispose(), [drivewayGeometry]);

  return (
    <group>
      <mesh
        geometry={drivewayGeometry}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.095, 0]}
        material={materials.paving}
        receiveShadow
      />

      <RoundedBox
        args={[0.28, 0.035, 4.42]}
        radius={0.018}
        smoothness={2}
        position={[WEST + 0.32, 0.13, VEHICLE_GATE.center]}
        material={materials.darkMetal}
        receiveShadow
      />

      {!compact ? (
        <Instances limit={DRAIN_SLOTS.length} material={materials.metal}>
          <boxGeometry args={[0.34, 0.026, 0.055]} />
          {DRAIN_SLOTS.map((position, index) => (
            <Instance key={index} position={position} />
          ))}
        </Instances>
      ) : null}

      {DRIVEWAY_BOLLARDS.map((position, index) => (
        <group key={index} position={position}>
          <mesh material={materials.darkMetal} castShadow>
            <cylinderGeometry args={[0.085, 0.105, 0.78, 18]} />
          </mesh>
          <mesh position={[0, 0.17, 0]} material={materials.light}>
            <cylinderGeometry args={[0.089, 0.089, 0.12, 18]} />
          </mesh>
          <mesh position={[0, 0.39, 0]} material={materials.darkMetal}>
            <cylinderGeometry args={[0.095, 0.095, 0.045, 18]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function PublicRoad({
  materials,
  compact,
}: {
  materials: BoundaryMaterials;
  compact: boolean;
}) {
  const curbOffset = 2.43;
  const sidewalkOffset = 2.92;

  return (
    <group>
      <RoundedBox
        args={[4.65, 0.16, ROAD_LENGTH]}
        radius={0.075}
        smoothness={3}
        position={ROAD_CENTER}
        rotation={[0, ROAD_ANGLE, 0]}
        material={materials.asphalt}
        receiveShadow
      />

      {[-1, 1].map((side) => (
        <group key={side}>
          <RoundedBox
            args={[0.3, 0.24, ROAD_LENGTH + 0.12]}
            radius={0.045}
            smoothness={3}
            position={positionsAlongRoad([0], side * curbOffset)[0]}
            rotation={[0, ROAD_ANGLE, 0]}
            material={materials.cap}
            receiveShadow
          />
          <RoundedBox
            args={[0.72, 0.105, ROAD_LENGTH]}
            radius={0.045}
            smoothness={3}
            position={positionsAlongRoad([0], side * sidewalkOffset)[0]}
            rotation={[0, ROAD_ANGLE, 0]}
            material={materials.paving}
            receiveShadow
          />
        </group>
      ))}

      {!compact ? (
        <Instances limit={ROAD_MARKS.length}>
          <boxGeometry args={[0.11, 0.022, 1.55]} />
          <meshStandardMaterial
            color="#d2cec3"
            roughness={0.9}
            transparent
            opacity={0.68}
          />
          {ROAD_MARKS.map((position, index) => (
            <Instance
              key={index}
              position={[position[0], 0.128, position[2]]}
              rotation={[0, ROAD_ANGLE, 0]}
            />
          ))}
        </Instances>
      ) : null}
    </group>
  );
}

export function VillaSiteBoundary({
  compact = false,
  includePublicRoad = true,
  progress,
  activeChapter = 0,
  reducedMotion = false,
  ...groupProps
}: VillaSiteBoundaryProps) {
  const materials = useBoundaryMaterials();
  const vehicleGate = useRef<Group>(null);
  const hedges = compact
    ? HEDGE_CLUSTERS.filter((_, index) => index % 2 === 0)
    : HEDGE_CLUSTERS;

  useFrame((state, delta) => {
    if (!vehicleGate.current) return;
    const source = reducedMotion
      ? activeChapter >= 7
        ? 1
        : 0
      : MathUtils.smoothstep(progress?.current ?? 0, 0.69, 0.765);
    const targetZ = -4.72 * source;
    vehicleGate.current.position.z = MathUtils.damp(
      vehicleGate.current.position.z,
      targetZ,
      reducedMotion ? 14 : 7.5,
      Math.min(delta, 0.05),
    );
    if (
      !reducedMotion &&
      Math.abs(vehicleGate.current.position.z - targetZ) > 0.001
    ) {
      state.invalidate();
    }
  });

  return (
    <group {...groupProps}>
      <WallSegment
        position={[WEST, 0.43, (NORTH + VEHICLE_GATE.min) * 0.5]}
        size={[0.36, 0.86, VEHICLE_GATE.min - NORTH]}
        materials={materials}
      />
      <WallSegment
        position={[WEST, 0.43, (VEHICLE_GATE.max + PEDESTRIAN_GATE.min) * 0.5]}
        size={[0.36, 0.86, PEDESTRIAN_GATE.min - VEHICLE_GATE.max]}
        materials={materials}
      />
      <WallSegment
        position={[WEST, 0.43, (PEDESTRIAN_GATE.max + SOUTH) * 0.5]}
        size={[0.36, 0.86, SOUTH - PEDESTRIAN_GATE.max]}
        materials={materials}
      />
      <WallSegment
        position={[EAST, 0.43, (NORTH + SOUTH) * 0.5]}
        size={[0.36, 0.86, SOUTH - NORTH]}
        materials={materials}
      />
      <WallSegment
        position={[(WEST + EAST) * 0.5, 0.43, NORTH]}
        size={[EAST - WEST, 0.86, 0.36]}
        materials={materials}
      />
      <WallSegment
        position={[(WEST + EAST) * 0.5, 0.25, SOUTH]}
        size={[EAST - WEST, 0.5, 0.4]}
        materials={materials}
      />

      <GatePier
        position={[WEST, 1.09, VEHICLE_GATE.min - 0.12]}
        materials={materials}
      />
      <GatePier
        position={[WEST, 1.09, VEHICLE_GATE.max + 0.12]}
        materials={materials}
        intercom
      />
      <GatePier
        position={[WEST, 1.09, PEDESTRIAN_GATE.max + 0.11]}
        materials={materials}
      />

      <group ref={vehicleGate} name="Vehicle_Sliding_Gate">
        <Instances
          limit={VEHICLE_SLATS.length}
          material={materials.metal}
          castShadow
        >
          <boxGeometry args={[0.095, 1.72, 0.105]} />
          {VEHICLE_SLATS.map((slat, index) => (
            <Instance
              key={index}
              position={slat.position}
              color={slat.color}
            />
          ))}
        </Instances>
        {[0.24, 1.88].map((y) => (
          <mesh
            key={y}
            position={[WEST + 0.035, y, VEHICLE_GATE.center]}
            material={materials.darkMetal}
            castShadow
          >
            <boxGeometry args={[0.12, 0.09, 4.42]} />
          </mesh>
        ))}
        <mesh
          position={[WEST + 0.24, 0.21, VEHICLE_GATE.center]}
          material={materials.metal}
          receiveShadow
        >
          <boxGeometry args={[0.1, 0.055, 4.72]} />
        </mesh>
        <RoundedBox
          args={[0.46, 0.58, 0.64]}
          radius={0.045}
          smoothness={3}
          position={[WEST + 0.35, 0.31, VEHICLE_GATE.max - 0.18]}
          material={materials.darkMetal}
          castShadow
        />
      </group>

      <group name="Pedestrian_Gate">
        <Instances
          limit={PEDESTRIAN_SLATS.length}
          material={materials.metal}
          castShadow
        >
          <boxGeometry args={[0.095, 1.72, 0.105]} />
          {PEDESTRIAN_SLATS.map((slat, index) => (
            <Instance
              key={index}
              position={slat.position}
              color={slat.color}
            />
          ))}
        </Instances>
        {[0.24, 1.88].map((y) => (
          <mesh
            key={y}
            position={[WEST + 0.035, y, PEDESTRIAN_GATE.center]}
            material={materials.darkMetal}
            castShadow
          >
            <boxGeometry args={[0.12, 0.09, 1.22]} />
          </mesh>
        ))}
        <mesh
          position={[WEST + 0.105, 1.05, PEDESTRIAN_GATE.min + 0.2]}
          material={materials.cap}
        >
          <boxGeometry args={[0.06, 0.08, 0.18]} />
        </mesh>
      </group>

      <PrivateDriveway materials={materials} compact={compact} />
      {includePublicRoad ? (
        <PublicRoad materials={materials} compact={compact} />
      ) : null}

      <Instances
        limit={hedges.length}
        material={materials.hedge}
        castShadow={!compact}
        receiveShadow
      >
        <icosahedronGeometry args={[1, compact ? 1 : 2]} />
        {hedges.map((hedge, index) => (
          <Instance
            key={index}
            position={hedge.position}
            rotation={[0, hedge.rotation, 0]}
            scale={hedge.scale}
            color={
              index % 4 === 0
                ? "#61705b"
                : index % 3 === 0
                  ? "#465646"
                  : "#53624f"
            }
          />
        ))}
      </Instances>

      <BoundaryLights materials={materials} />
    </group>
  );
}
