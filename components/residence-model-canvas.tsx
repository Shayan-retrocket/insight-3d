"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import {
  ACESFilmicToneMapping,
  Color,
  Group,
  MathUtils,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  SRGBColorSpace,
  Vector3,
} from "three";

type ResidenceModelCanvasProps = {
  selectedFloor: number;
  expanded: boolean;
  palette: [string, string, string];
  reducedMotion: boolean;
};

type ArchitecturalPalette = {
  limestone: string;
  limestoneLight: string;
  concrete: string;
  glass: string;
  aluminium: string;
  bronze: string;
  oak: string;
  ivory: string;
  background: string;
};

function blendColor(source: string, target: string, amount: number) {
  return `#${new Color(source)
    .lerp(new Color(target), amount)
    .getHexString()}`;
}

function FurnitureMaterial({
  color,
  roughness = 0.72,
  metalness = 0,
}: {
  color: string;
  roughness?: number;
  metalness?: number;
}) {
  return (
    <meshStandardMaterial
      color={color}
      roughness={roughness}
      metalness={metalness}
    />
  );
}

function DiningSetting({ palette }: { palette: ArchitecturalPalette }) {
  return (
    <group position={[0.82, 0, 0.12]}>
      <mesh position={[0, 0.37, 0]} castShadow>
        <boxGeometry args={[1.3, 0.055, 0.64]} />
        <FurnitureMaterial color={palette.oak} roughness={0.48} />
      </mesh>
      {[
        [-0.49, 0.18, -0.22],
        [0.49, 0.18, -0.22],
        [-0.49, 0.18, 0.22],
        [0.49, 0.18, 0.22],
      ].map(([x, y, z]) => (
        <mesh key={`${x}-${z}`} position={[x, y, z]} castShadow>
          <cylinderGeometry args={[0.025, 0.025, 0.34, 10]} />
          <FurnitureMaterial
            color={palette.aluminium}
            roughness={0.28}
            metalness={0.72}
          />
        </mesh>
      ))}
      {[-0.47, 0.47].flatMap((x) =>
        [-0.52, 0.52].map((z) => (
          <group key={`${x}-${z}`} position={[x, 0, z]}>
            <mesh position={[0, 0.22, 0]} castShadow>
              <boxGeometry args={[0.36, 0.06, 0.34]} />
              <FurnitureMaterial color={palette.ivory} roughness={0.9} />
            </mesh>
            <mesh
              position={[0, 0.42, z < 0 ? -0.15 : 0.15]}
              rotation={[z < 0 ? -0.08 : 0.08, 0, 0]}
              castShadow
            >
              <boxGeometry args={[0.36, 0.4, 0.055]} />
              <FurnitureMaterial color={palette.ivory} roughness={0.9} />
            </mesh>
          </group>
        )),
      )}
    </group>
  );
}

function LivingRoom({ palette }: { palette: ArchitecturalPalette }) {
  return (
    <group position={[0.78, 0, 0.08]}>
      <mesh position={[0, 0.14, 0.06]} receiveShadow>
        <boxGeometry args={[2.38, 0.018, 1.4]} />
        <FurnitureMaterial color="#a59b8b" roughness={1} />
      </mesh>
      <group position={[0.24, 0, 0.17]}>
        <mesh position={[0, 0.28, 0.18]} castShadow>
          <boxGeometry args={[1.68, 0.3, 0.56]} />
          <FurnitureMaterial color={palette.ivory} roughness={0.96} />
        </mesh>
        <mesh position={[0, 0.53, -0.05]} rotation={[-0.08, 0, 0]} castShadow>
          <boxGeometry args={[1.68, 0.44, 0.12]} />
          <FurnitureMaterial color={palette.ivory} roughness={0.96} />
        </mesh>
        {[-0.76, 0.76].map((x) => (
          <mesh key={x} position={[x, 0.42, 0.13]} castShadow>
            <boxGeometry args={[0.14, 0.32, 0.58]} />
            <FurnitureMaterial color={palette.ivory} roughness={0.96} />
          </mesh>
        ))}
      </group>
      <mesh position={[-0.92, 0.27, 0.08]} castShadow>
        <cylinderGeometry args={[0.42, 0.42, 0.055, 48]} />
        <FurnitureMaterial color={palette.limestone} roughness={0.6} />
      </mesh>
      <mesh position={[-0.92, 0.13, 0.08]} castShadow>
        <cylinderGeometry args={[0.06, 0.09, 0.24, 16]} />
        <FurnitureMaterial
          color={palette.bronze}
          roughness={0.3}
          metalness={0.62}
        />
      </mesh>
    </group>
  );
}

function Kitchen({ palette }: { palette: ArchitecturalPalette }) {
  return (
    <group position={[0.48, 0, -1.1]}>
      <mesh position={[0, 0.31, 0]} castShadow>
        <boxGeometry args={[1.58, 0.5, 0.52]} />
        <FurnitureMaterial color="#55514a" roughness={0.54} />
      </mesh>
      <mesh position={[0, 0.585, 0]} castShadow>
        <boxGeometry args={[1.67, 0.055, 0.6]} />
        <meshPhysicalMaterial
          color={palette.limestoneLight}
          roughness={0.3}
          clearcoat={0.22}
          clearcoatRoughness={0.25}
        />
      </mesh>
      {[-0.47, 0, 0.47].map((x) => (
        <mesh
          key={x}
          position={[x, 0.595, 0.01]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <torusGeometry args={[0.085, 0.012, 8, 24]} />
          <FurnitureMaterial
            color={palette.aluminium}
            roughness={0.2}
            metalness={0.8}
          />
        </mesh>
      ))}
    </group>
  );
}

function Bedroom({ palette }: { palette: ArchitecturalPalette }) {
  return (
    <group position={[0.66, 0, -0.04]}>
      <mesh position={[0, 0.22, 0.05]} castShadow>
        <boxGeometry args={[1.58, 0.28, 1.64]} />
        <FurnitureMaterial color={palette.oak} roughness={0.66} />
      </mesh>
      <mesh position={[0, 0.4, 0.11]} castShadow>
        <boxGeometry args={[1.5, 0.22, 1.48]} />
        <meshPhysicalMaterial
          color={palette.ivory}
          roughness={0.92}
          sheen={0.18}
          sheenColor="#e2d6c4"
        />
      </mesh>
      <mesh position={[0, 0.65, -0.67]} castShadow>
        <boxGeometry args={[1.66, 0.58, 0.12]} />
        <meshPhysicalMaterial
          color="#81786c"
          roughness={0.96}
          sheen={0.24}
          sheenColor="#b7aa9a"
        />
      </mesh>
      {[-0.4, 0.4].map((x) => (
        <mesh
          key={x}
          position={[x, 0.56, -0.26]}
          rotation={[0.06, x * 0.08, 0]}
          castShadow
        >
          <boxGeometry args={[0.58, 0.1, 0.42]} />
          <FurnitureMaterial color="#d8cfc2" roughness={1} />
        </mesh>
      ))}
    </group>
  );
}

function SculpturalStair({ palette }: { palette: ArchitecturalPalette }) {
  return (
    <group position={[-1.18, 0.12, -0.36]} rotation={[0, -0.08, 0]}>
      {Array.from({ length: 7 }, (_, step) => (
        <mesh
          key={step}
          position={[step * 0.12, step * 0.095, step * 0.17]}
          castShadow
        >
          <boxGeometry args={[0.74, 0.075, 0.25]} />
          <meshPhysicalMaterial
            color={palette.limestoneLight}
            roughness={0.46}
            clearcoat={0.1}
          />
        </mesh>
      ))}
      <mesh position={[0.02, 0.39, 0.46]} rotation={[0.5, 0, -0.62]}>
        <boxGeometry args={[0.025, 0.025, 1.72]} />
        <FurnitureMaterial
          color={palette.aluminium}
          roughness={0.24}
          metalness={0.82}
        />
      </mesh>
    </group>
  );
}

function RoofTerrace({ palette }: { palette: ArchitecturalPalette }) {
  return (
    <group>
      <group position={[-0.62, 0, -0.42]}>
        {[-1.05, 1.05].flatMap((x) =>
          [-0.85, 0.85].map((z) => (
            <mesh key={`${x}-${z}`} position={[x, 0.52, z]} castShadow>
              <boxGeometry args={[0.075, 1.04, 0.075]} />
              <FurnitureMaterial
                color={palette.bronze}
                roughness={0.32}
                metalness={0.68}
              />
            </mesh>
          )),
        )}
        {Array.from({ length: 9 }, (_, beam) => (
          <mesh
            key={beam}
            position={[-1.05 + beam * 0.2625, 1.04, 0]}
            castShadow
          >
            <boxGeometry args={[0.055, 0.075, 1.86]} />
            <FurnitureMaterial
              color={palette.bronze}
              roughness={0.32}
              metalness={0.68}
            />
          </mesh>
        ))}
      </group>
      <mesh position={[1.52, 0.22, -0.5]} castShadow>
        <cylinderGeometry args={[0.4, 0.4, 0.055, 48]} />
        <meshPhysicalMaterial
          color={palette.limestoneLight}
          roughness={0.38}
          clearcoat={0.16}
        />
      </mesh>
      <mesh position={[1.52, 0.1, -0.5]} castShadow>
        <cylinderGeometry args={[0.055, 0.08, 0.22, 16]} />
        <FurnitureMaterial
          color={palette.aluminium}
          roughness={0.2}
          metalness={0.78}
        />
      </mesh>
      {[
        [1.04, -0.5, 0],
        [1.98, -0.5, Math.PI],
        [1.52, -0.98, Math.PI / 2],
        [1.52, -0.02, -Math.PI / 2],
      ].map(([x, z, rotation]) => (
        <group key={`${x}-${z}`} position={[x, 0, z]} rotation={[0, rotation, 0]}>
          <mesh position={[0, 0.21, 0]} castShadow>
            <boxGeometry args={[0.38, 0.065, 0.36]} />
            <FurnitureMaterial color={palette.ivory} roughness={0.94} />
          </mesh>
          <mesh position={[0, 0.42, -0.15]} castShadow>
            <boxGeometry args={[0.38, 0.36, 0.055]} />
            <FurnitureMaterial color={palette.ivory} roughness={0.94} />
          </mesh>
        </group>
      ))}
      {[-2.27, 2.27].map((x) => (
        <mesh key={x} position={[x, 0.27, 0.84]} castShadow>
          <boxGeometry args={[0.56, 0.46, 0.48]} />
          <meshPhysicalMaterial
            color={palette.concrete}
            roughness={0.92}
            clearcoat={0.03}
          />
        </mesh>
      ))}
    </group>
  );
}

function InteriorPlan({
  index,
  palette,
}: {
  index: number;
  palette: ArchitecturalPalette;
}) {
  if (index === 3) {
    return <RoofTerrace palette={palette} />;
  }

  return (
    <group>
      <mesh position={[0.35, 0.125, -0.08]} receiveShadow>
        <boxGeometry args={[4.55, 0.035, 3.36]} />
        <meshPhysicalMaterial
          color={index === 0 ? palette.limestoneLight : palette.oak}
          roughness={index === 0 ? 0.58 : 0.68}
          clearcoat={index === 0 ? 0.08 : 0.02}
        />
      </mesh>
      <mesh position={[-0.48, 0.53, -1.18]} castShadow receiveShadow>
        <boxGeometry args={[0.07, 0.82, 1.08]} />
        <FurnitureMaterial color="#eee8dc" roughness={0.9} />
      </mesh>
      {index === 0 ? (
        <>
          <DiningSetting palette={palette} />
          <Kitchen palette={palette} />
        </>
      ) : null}
      {index === 1 ? (
        <>
          <LivingRoom palette={palette} />
          <SculpturalStair palette={palette} />
        </>
      ) : null}
      {index === 2 ? (
        <>
          <Bedroom palette={palette} />
          <mesh position={[-0.86, 0.49, -1.26]} castShadow>
            <boxGeometry args={[1.32, 0.74, 0.2]} />
            <FurnitureMaterial color={palette.oak} roughness={0.56} />
          </mesh>
          {[-1.18, -0.82, -0.46].map((x) => (
            <mesh key={x} position={[x, 0.51, -1.37]}>
              <boxGeometry args={[0.012, 0.66, 0.03]} />
              <FurnitureMaterial
                color={palette.bronze}
                roughness={0.3}
                metalness={0.64}
              />
            </mesh>
          ))}
        </>
      ) : null}
    </group>
  );
}

function CurtainWall({
  width,
  depth,
  palette,
  glassMaterial,
}: {
  width: number;
  depth: number;
  palette: ArchitecturalPalette;
  glassMaterial: React.RefObject<MeshPhysicalMaterial | null>;
}) {
  const facadeWidth = width - 1.18;

  return (
    <group>
      <mesh position={[0.42, 0.55, depth / 2 - 0.19]} renderOrder={2}>
        <boxGeometry args={[facadeWidth, 0.88, 0.028]} />
        <meshPhysicalMaterial
          ref={glassMaterial}
          color={palette.glass}
          emissive={palette.glass}
          emissiveIntensity={0.004}
          roughness={0.045}
          metalness={0}
          transmission={0.92}
          thickness={0.055}
          ior={1.46}
          attenuationColor="#e8f5f2"
          attenuationDistance={9}
          transparent
          opacity={0.18}
          depthWrite={false}
          clearcoat={0.26}
          clearcoatRoughness={0.08}
        />
      </mesh>
      {Array.from({ length: 7 }, (_, mullion) => (
        <mesh
          key={mullion}
          position={[
            -facadeWidth / 2 + 0.42 + (facadeWidth / 6) * mullion,
            0.55,
            depth / 2 - 0.155,
          ]}
          castShadow
        >
          <boxGeometry args={[0.035, 0.94, 0.045]} />
          <FurnitureMaterial
            color={palette.aluminium}
            roughness={0.22}
            metalness={0.78}
          />
        </mesh>
      ))}
      {[0.08, 1.02].map((y) => (
        <mesh
          key={y}
          position={[0.42, y, depth / 2 - 0.155]}
          castShadow
        >
          <boxGeometry args={[facadeWidth + 0.04, 0.035, 0.045]} />
          <FurnitureMaterial
            color={palette.aluminium}
            roughness={0.22}
            metalness={0.78}
          />
        </mesh>
      ))}
      <mesh
        position={[width / 2 - 0.19, 0.55, -0.04]}
        rotation={[0, Math.PI / 2, 0]}
        renderOrder={1}
      >
        <boxGeometry args={[depth - 0.72, 0.88, 0.028]} />
        <meshPhysicalMaterial
          color={palette.glass}
          roughness={0.05}
          transmission={0.9}
          thickness={0.05}
          ior={1.46}
          transparent
          opacity={0.17}
          depthWrite={false}
          clearcoat={0.22}
          clearcoatRoughness={0.08}
        />
      </mesh>
      {[-1.1, -0.38, 0.34, 1.06].map((z) => (
        <mesh
          key={z}
          position={[width / 2 - 0.155, 0.55, z]}
          castShadow
        >
          <boxGeometry args={[0.045, 0.94, 0.035]} />
          <FurnitureMaterial
            color={palette.aluminium}
            roughness={0.22}
            metalness={0.78}
          />
        </mesh>
      ))}
    </group>
  );
}

function Floor({
  index,
  selectedFloor,
  expanded,
  palette,
  reducedMotion,
}: {
  index: number;
  selectedFloor: number;
  expanded: boolean;
  palette: ArchitecturalPalette;
  reducedMotion: boolean;
}) {
  const group = useRef<Group>(null);
  const slab = useRef<MeshPhysicalMaterial>(null);
  const glass = useRef<MeshPhysicalMaterial>(null);
  const selectionLine = useRef<MeshStandardMaterial>(null);
  const initialized = useRef(false);
  const width = 5.84 - index * 0.12;
  const depth = 4.08 - index * 0.035;

  useLayoutEffect(() => {
    if (!group.current || initialized.current) return;
    const isSelected = selectedFloor === index;
    group.current.position.set(
      isSelected ? 0.3 : 0,
      index * 1.12 + (expanded ? index * 0.76 : 0),
      isSelected ? 0.08 : 0,
    );
    initialized.current = true;
  }, [expanded, index, selectedFloor]);

  useFrame((_, delta) => {
    if (
      !group.current ||
      !slab.current ||
      !glass.current ||
      !selectionLine.current
    ) {
      return;
    }

    const selected = selectedFloor === index;
    const targetY = index * 1.12 + (expanded ? index * 0.76 : 0);
    const targetX = selected ? 0.3 : 0;
    const targetZ = selected ? 0.08 : 0;
    const targetSlab = selected ? 0.075 : 0;
    const targetGlass = selected ? 0.035 : 0.004;
    const targetLine = selected ? 0.38 : 0.025;
    const targetOpacity = selected ? 0.24 : 0.18;

    group.current.position.y = reducedMotion
      ? targetY
      : MathUtils.damp(group.current.position.y, targetY, 7, delta);
    group.current.position.x = reducedMotion
      ? targetX
      : MathUtils.damp(group.current.position.x, targetX, 7, delta);
    group.current.position.z = reducedMotion
      ? targetZ
      : MathUtils.damp(group.current.position.z, targetZ, 7, delta);
    slab.current.emissiveIntensity = reducedMotion
      ? targetSlab
      : MathUtils.damp(
          slab.current.emissiveIntensity,
          targetSlab,
          8,
          delta,
        );
    glass.current.emissiveIntensity = reducedMotion
      ? targetGlass
      : MathUtils.damp(
          glass.current.emissiveIntensity,
          targetGlass,
          8,
          delta,
        );
    glass.current.opacity = reducedMotion
      ? targetOpacity
      : MathUtils.damp(glass.current.opacity, targetOpacity, 8, delta);
    selectionLine.current.emissiveIntensity = reducedMotion
      ? targetLine
      : MathUtils.damp(
          selectionLine.current.emissiveIntensity,
          targetLine,
          8,
          delta,
        );
  });

  return (
    <group ref={group}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[width, 0.18, depth]} />
        <meshPhysicalMaterial
          ref={slab}
          color={palette.limestone}
          emissive={palette.limestoneLight}
          emissiveIntensity={0}
          roughness={0.62}
          clearcoat={0.08}
          clearcoatRoughness={0.7}
        />
      </mesh>
      <mesh position={[0, -0.115, 0]} castShadow receiveShadow>
        <boxGeometry args={[width - 0.1, 0.05, depth - 0.1]} />
        <meshStandardMaterial
          color="#3c3a35"
          roughness={0.9}
          metalness={0.06}
        />
      </mesh>
      <mesh position={[0, -0.148, depth / 2 - 0.06]}>
        <boxGeometry args={[width - 0.22, 0.018, 0.045]} />
        <meshStandardMaterial
          ref={selectionLine}
          color={palette.bronze}
          emissive={palette.bronze}
          emissiveIntensity={0.035}
          roughness={0.34}
          metalness={0.46}
        />
      </mesh>
      {index < 3 ? (
        <>
          <mesh
            position={[-width / 2 + 0.53, 0.55, -0.02]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[0.94, 0.94, depth - 0.4]} />
            <meshPhysicalMaterial
              color={palette.concrete}
              roughness={0.9}
              clearcoat={0.025}
            />
          </mesh>
          <mesh
            position={[0.22, 0.55, -depth / 2 + 0.17]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[width - 1.52, 0.94, 0.18]} />
            <meshPhysicalMaterial
              color={palette.limestoneLight}
              roughness={0.78}
              clearcoat={0.035}
            />
          </mesh>
          <InteriorPlan index={index} palette={palette} />
          <CurtainWall
            width={width}
            depth={depth}
            palette={palette}
            glassMaterial={glass}
          />
        </>
      ) : (
        <>
          <InteriorPlan index={index} palette={palette} />
          <mesh position={[0, 0.48, depth / 2 - 0.14]} renderOrder={2}>
            <boxGeometry args={[width - 0.28, 0.72, 0.025]} />
            <meshPhysicalMaterial
              ref={glass}
              color={palette.glass}
              emissive={palette.glass}
              emissiveIntensity={0.004}
              roughness={0.045}
              transmission={0.92}
              thickness={0.05}
              ior={1.46}
              transparent
              opacity={0.18}
              depthWrite={false}
              clearcoat={0.24}
            />
          </mesh>
          {Array.from({ length: 8 }, (_, post) => (
            <mesh
              key={post}
              position={[
                -width / 2 + 0.16 + ((width - 0.32) / 7) * post,
                0.48,
                depth / 2 - 0.11,
              ]}
            >
              <boxGeometry args={[0.025, 0.76, 0.035]} />
              <FurnitureMaterial
                color={palette.aluminium}
                roughness={0.22}
                metalness={0.78}
              />
            </mesh>
          ))}
        </>
      )}
    </group>
  );
}

function ArchitecturalSite({ palette }: { palette: ArchitecturalPalette }) {
  return (
    <group position={[0, -0.22, 0]}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[8.5, 0.22, 6.6]} />
        <meshPhysicalMaterial
          color={palette.concrete}
          roughness={0.86}
          clearcoat={0.025}
        />
      </mesh>
      <mesh position={[2.92, 0.13, 0.92]} receiveShadow>
        <boxGeometry args={[1.7, 0.05, 2.85]} />
        <meshPhysicalMaterial
          color="#75918e"
          roughness={0.12}
          metalness={0.04}
          clearcoat={0.78}
          clearcoatRoughness={0.1}
          transmission={0.08}
        />
      </mesh>
      <mesh position={[2.92, 0.105, 0.92]} receiveShadow>
        <boxGeometry args={[1.9, 0.035, 3.04]} />
        <meshStandardMaterial color="#b9b1a3" roughness={0.7} />
      </mesh>
      <mesh position={[-2.55, 0.16, 2.44]} castShadow>
        <boxGeometry args={[2.6, 0.09, 0.92]} />
        <meshPhysicalMaterial
          color={palette.limestoneLight}
          roughness={0.58}
          clearcoat={0.08}
        />
      </mesh>
      <mesh position={[-3.74, 0.37, -1.95]} castShadow>
        <boxGeometry args={[0.62, 0.66, 1.75]} />
        <meshPhysicalMaterial
          color="#3c4139"
          roughness={0.98}
          clearcoat={0.01}
        />
      </mesh>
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
  const materials = useMemo<ArchitecturalPalette>(
    () => ({
      limestone: blendColor(palette[0], "#c8c0b2", 0.34),
      limestoneLight: blendColor(palette[0], "#eee8dc", 0.58),
      concrete: blendColor(palette[0], "#8c8b84", 0.52),
      glass: blendColor(palette[1], "#e0eeeb", 0.82),
      aluminium: "#242826",
      bronze: "#806d52",
      oak: "#806c50",
      ivory: "#d8d0c4",
      background: blendColor(palette[2], palette[1], 0.075),
    }),
    [palette],
  );
  const targetColor = useMemo(
    () => new Color(materials.background),
    [materials.background],
  );

  useFrame((state, delta) => {
    if (!root.current) return;

    const targetRotationY = reducedMotion
      ? -0.43
      : -0.43 + state.pointer.x * 0.14;
    const targetRotationX = reducedMotion
      ? -0.07
      : -0.07 + state.pointer.y * 0.045;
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
    <group ref={root} position={[0, -2.03, 0]}>
      <ArchitecturalSite palette={materials} />
      {[0, 1, 2, 3].map((floor) => (
        <Floor
          key={floor}
          index={floor}
          selectedFloor={selectedFloor}
          expanded={expanded}
          palette={materials}
          reducedMotion={reducedMotion}
        />
      ))}
    </group>
  );
}

function CameraRig({
  expanded,
  reducedMotion,
}: {
  expanded: boolean;
  reducedMotion: boolean;
}) {
  const lookAt = useMemo(() => new Vector3(), []);

  useFrame((state, delta) => {
    const narrowAssembled = !expanded && state.size.width < 560;
    const targetX = expanded ? 12.8 : narrowAssembled ? 12.4 : 9.1;
    const targetY = expanded ? 8.2 : narrowAssembled ? 7.65 : 5.6;
    const targetZ = expanded ? 15.5 : narrowAssembled ? 15.25 : 11.2;
    const targetLookY = expanded ? 0.48 : -0.18;

    state.camera.position.x = reducedMotion
      ? targetX
      : MathUtils.damp(state.camera.position.x, targetX, 4.2, delta);
    state.camera.position.y = reducedMotion
      ? targetY
      : MathUtils.damp(state.camera.position.y, targetY, 4.2, delta);
    state.camera.position.z = reducedMotion
      ? targetZ
      : MathUtils.damp(state.camera.position.z, targetZ, 4.2, delta);
    lookAt.set(0, targetLookY, 0);
    state.camera.lookAt(lookAt);
  });

  return null;
}

export default function ResidenceModelCanvas(props: ResidenceModelCanvasProps) {
  return (
    <Canvas
      aria-label="Interactive premium sectional residence model"
      camera={{ position: [8.3, 5.7, 9.8], fov: 33, near: 0.1, far: 55 }}
      dpr={[1, 1.5]}
      shadows="basic"
      gl={{ antialias: true, powerPreference: "high-performance" }}
      style={{ zIndex: 3 }}
      onCreated={({ gl }) => {
        gl.outputColorSpace = SRGBColorSpace;
        gl.toneMapping = ACESFilmicToneMapping;
        gl.toneMappingExposure = 0.94;
      }}
    >
      <color attach="background" args={[props.palette[2]]} />
      <fog attach="fog" args={[props.palette[2], 15, 34]} />
      <hemisphereLight args={["#efe9dd", "#121715", 1.3]} />
      <directionalLight
        position={[7.5, 11, 6]}
        intensity={2.55}
        color="#fff3df"
        castShadow
        shadow-mapSize={[1536, 1536]}
        shadow-bias={-0.0002}
        shadow-normalBias={0.035}
        shadow-camera-near={0.5}
        shadow-camera-far={30}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={9}
        shadow-camera-bottom={-5}
      />
      <spotLight
        position={[-7, 6.5, 4]}
        intensity={72}
        color="#c8ddd8"
        angle={0.52}
        penumbra={0.82}
        decay={2}
        distance={27}
      />
      <spotLight
        position={[3, 2, -7]}
        intensity={52}
        color="#d2b690"
        angle={0.64}
        penumbra={0.9}
        decay={2}
        distance={24}
      />
      <CameraRig
        expanded={props.expanded}
        reducedMotion={props.reducedMotion}
      />
      <BuildingModel {...props} />
      <mesh
        position={[0, -2.39, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[34, 34]} />
        <meshPhysicalMaterial
          color={blendColor(props.palette[2], "#393c37", 0.16)}
          roughness={0.76}
          clearcoat={0.08}
          clearcoatRoughness={0.72}
        />
      </mesh>
    </Canvas>
  );
}
