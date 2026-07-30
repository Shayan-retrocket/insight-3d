"use client";

import {
  Instance,
  Instances,
  RoundedBox,
  useTexture,
} from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import {
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  NoColorSpace,
  RepeatWrapping,
  SRGBColorSpace,
  Texture,
  Vector2,
} from "three";

type Vec3 = [number, number, number];

type VillaInteriorDetailsProps = {
  compact?: boolean;
  castShadow?: boolean;
  visible?: boolean;
};

type InteriorMaterials = {
  boneFabric: MeshPhysicalMaterial;
  boucle: MeshPhysicalMaterial;
  bronze: MeshStandardMaterial;
  ceramic: MeshPhysicalMaterial;
  charcoal: MeshStandardMaterial;
  clearGlass: MeshPhysicalMaterial;
  darkGlass: MeshPhysicalMaterial;
  fruitGreen: MeshStandardMaterial;
  fruitRed: MeshStandardMaterial;
  linen: MeshPhysicalMaterial;
  oak: MeshPhysicalMaterial;
  paper: MeshStandardMaterial;
  stone: MeshPhysicalMaterial;
  towel: MeshPhysicalMaterial;
  water: MeshPhysicalMaterial;
  warmLight: MeshStandardMaterial;
};

const DINING_SETTINGS: ReadonlyArray<{
  position: Vec3;
  rotation: number;
}> = [
  { position: [1.5, 1.02, -0.45], rotation: Math.PI / 2 },
  { position: [2.5, 1.02, -0.45], rotation: -Math.PI / 2 },
  { position: [2, 1.02, -0.93], rotation: 0 },
  { position: [2, 1.02, 0.03], rotation: Math.PI },
] as const;

const DOWNLIGHTS: ReadonlyArray<Vec3> = [
  [-3.55, 2.78, -2.42],
  [-2.15, 2.78, -2.42],
  [-0.75, 2.78, -2.42],
  [0.75, 2.78, -2.42],
  [2.15, 2.78, -2.42],
  [3.55, 2.78, -2.42],
  [-2.75, 2.78, 0.5],
  [-0.95, 2.78, 0.5],
  [0.85, 2.78, 0.5],
  [2.65, 2.78, 0.5],
] as const;

const SHELF_JARS: ReadonlyArray<{
  position: Vec3;
  scale: Vec3;
  material: "ceramic" | "darkGlass" | "clearGlass";
}> = [
  {
    position: [0.35, 1.77, -2.31],
    scale: [0.1, 0.2, 0.1],
    material: "ceramic",
  },
  {
    position: [0.64, 1.72, -2.31],
    scale: [0.09, 0.15, 0.09],
    material: "darkGlass",
  },
  {
    position: [0.88, 1.75, -2.31],
    scale: [0.08, 0.18, 0.08],
    material: "clearGlass",
  },
] as const;

function useInteriorMaterials(): InteriorMaterials {
  const gl = useThree((state) => state.gl);
  const sourceTextures = useTexture([
    "/materials/fabric/diff-640.webp",
    "/materials/fabric/normal-640.webp",
    "/materials/fabric/roughness-640.webp",
  ]) as Texture[];
  const fabricTextures = useMemo(
    () => sourceTextures.map((texture) => texture.clone()),
    [sourceTextures],
  );

  useEffect(() => {
    const maxAnisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
    fabricTextures.forEach((texture, index) => {
      texture.wrapS = RepeatWrapping;
      texture.wrapT = RepeatWrapping;
      texture.repeat.set(4.5, 4.5);
      texture.anisotropy = maxAnisotropy;
      texture.colorSpace = index === 0 ? SRGBColorSpace : NoColorSpace;
      texture.needsUpdate = true;
    });

    return () => {
      fabricTextures.forEach((texture) => texture.dispose());
    };
  }, [fabricTextures, gl]);

  const fabricOptions = useMemo(
    () => ({
      map: fabricTextures[0],
      normalMap: fabricTextures[1],
      normalScale: new Vector2(0.24, 0.24),
      roughnessMap: fabricTextures[2],
    }),
    [fabricTextures],
  );

  const materials = useMemo<InteriorMaterials>(
    () => ({
      boneFabric: new MeshPhysicalMaterial({
        ...fabricOptions,
        color: "#d7d0c4",
        roughness: 0.9,
        sheen: 0.28,
        sheenColor: "#f3eee4",
        sheenRoughness: 0.92,
      }),
      boucle: new MeshPhysicalMaterial({
        ...fabricOptions,
        color: "#8d9185",
        roughness: 0.98,
        sheen: 0.48,
        sheenColor: "#c9c9bd",
        sheenRoughness: 1,
      }),
      bronze: new MeshStandardMaterial({
        color: "#6d5740",
        metalness: 0.78,
        roughness: 0.3,
      }),
      ceramic: new MeshPhysicalMaterial({
        color: "#e9e4da",
        roughness: 0.24,
        clearcoat: 0.32,
        clearcoatRoughness: 0.18,
      }),
      charcoal: new MeshStandardMaterial({
        color: "#171a19",
        metalness: 0.58,
        roughness: 0.28,
      }),
      clearGlass: new MeshPhysicalMaterial({
        color: "#dce7e2",
        transparent: true,
        opacity: 0.31,
        transmission: 0.72,
        thickness: 0.04,
        ior: 1.48,
        roughness: 0.08,
        metalness: 0,
        depthWrite: false,
      }),
      darkGlass: new MeshPhysicalMaterial({
        color: "#202825",
        transparent: true,
        opacity: 0.76,
        transmission: 0.16,
        thickness: 0.08,
        ior: 1.45,
        roughness: 0.13,
        metalness: 0.08,
      }),
      fruitGreen: new MeshStandardMaterial({
        color: "#78845b",
        roughness: 0.7,
      }),
      fruitRed: new MeshStandardMaterial({
        color: "#8d3d32",
        roughness: 0.64,
      }),
      linen: new MeshPhysicalMaterial({
        ...fabricOptions,
        color: "#c7b7a0",
        roughness: 0.96,
        sheen: 0.45,
        sheenColor: "#efe4d1",
        sheenRoughness: 0.94,
      }),
      oak: new MeshPhysicalMaterial({
        color: "#72523c",
        roughness: 0.62,
        clearcoat: 0.08,
        clearcoatRoughness: 0.54,
      }),
      paper: new MeshStandardMaterial({
        color: "#ddd7ca",
        roughness: 0.93,
      }),
      stone: new MeshPhysicalMaterial({
        color: "#b8aa95",
        roughness: 0.6,
        clearcoat: 0.1,
        clearcoatRoughness: 0.46,
      }),
      towel: new MeshPhysicalMaterial({
        ...fabricOptions,
        color: "#eee9df",
        roughness: 1,
        sheen: 0.44,
        sheenColor: "#ffffff",
        sheenRoughness: 1,
      }),
      water: new MeshPhysicalMaterial({
        color: "#8ea5a0",
        transparent: true,
        opacity: 0.72,
        transmission: 0.45,
        roughness: 0.08,
        thickness: 0.1,
        clearcoat: 1,
        clearcoatRoughness: 0.06,
        depthWrite: false,
      }),
      warmLight: new MeshStandardMaterial({
        color: "#ffe2ac",
        emissive: "#ffbd68",
        emissiveIntensity: 1.7,
        roughness: 0.42,
      }),
    }),
    [fabricOptions],
  );

  useEffect(
    () => () => {
      for (const material of Object.values(materials)) {
        material.dispose();
      }
    },
    [materials],
  );

  return materials;
}

function CoffeeTableObjects({
  materials,
  shadows,
}: {
  materials: InteriorMaterials;
  shadows: boolean;
}) {
  return (
    <group name="Living_DetailObjects">
      <RoundedBox
        args={[0.54, 0.045, 0.37]}
        radius={0.012}
        smoothness={2}
        position={[-1.15, 0.63, 0.36]}
        rotation={[0, 0.12, 0]}
        castShadow={shadows}
        material={materials.oak}
      />
      <RoundedBox
        args={[0.48, 0.038, 0.34]}
        radius={0.01}
        smoothness={2}
        position={[-1.11, 0.68, 0.37]}
        rotation={[0, 0.08, 0]}
        castShadow={shadows}
        material={materials.paper}
      />
      <RoundedBox
        args={[0.36, 0.035, 0.28]}
        radius={0.009}
        smoothness={2}
        position={[-1.08, 0.72, 0.37]}
        rotation={[0, -0.04, 0]}
        castShadow={shadows}
        material={materials.charcoal}
      />

      <mesh
        position={[-0.56, 0.65, 0.45]}
        scale={[1, 0.34, 1]}
        castShadow={shadows}
        material={materials.stone}
      >
        <sphereGeometry
          args={[0.19, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2]}
        />
      </mesh>
      <mesh
        position={[-0.56, 0.655, 0.45]}
        rotation={[Math.PI / 2, 0, 0]}
        castShadow={shadows}
        material={materials.bronze}
      >
        <torusGeometry args={[0.16, 0.017, 8, 28]} />
      </mesh>

      <mesh
        position={[-0.48, 0.74, 0.35]}
        castShadow={shadows}
        material={materials.ceramic}
      >
        <cylinderGeometry args={[0.075, 0.06, 0.13, 18]} />
      </mesh>
      <mesh
        position={[-0.39, 0.76, 0.35]}
        rotation={[Math.PI / 2, 0, 0]}
        material={materials.ceramic}
      >
        <torusGeometry args={[0.045, 0.012, 7, 18, Math.PI * 1.55]} />
      </mesh>
    </group>
  );
}

function LivingRoomDetails({
  materials,
  shadows,
  compact,
}: {
  materials: InteriorMaterials;
  shadows: boolean;
  compact: boolean;
}) {
  return (
    <group name="Living_Room_RealismLayer">
      <CoffeeTableObjects materials={materials} shadows={shadows} />

      <RoundedBox
        args={[0.72, 0.055, 0.92]}
        radius={0.035}
        smoothness={3}
        position={[-2.68, 0.78, -0.7]}
        rotation={[0.08, -0.18, -0.035]}
        castShadow={shadows}
        material={materials.linen}
      />
      <mesh
        position={[-2.46, 0.89, -1.23]}
        rotation={[0.05, -0.11, -0.13]}
        scale={[0.42, 0.34, 0.12]}
        castShadow={shadows}
        material={materials.boucle}
      >
        <sphereGeometry args={[1, compact ? 12 : 20, compact ? 8 : 12]} />
      </mesh>

      <group position={[-1.75, 0.88, -3.31]}>
        <mesh castShadow={shadows} material={materials.ceramic}>
          <cylinderGeometry args={[0.16, 0.12, 0.28, 20]} />
        </mesh>
        <mesh
          position={[0, 0.18, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          material={materials.bronze}
        >
          <torusGeometry args={[0.09, 0.015, 8, 22]} />
        </mesh>
      </group>

      <group position={[-0.72, 0.91, -3.31]}>
        <RoundedBox
          args={[0.34, 0.055, 0.22]}
          radius={0.008}
          smoothness={2}
          castShadow={shadows}
          material={materials.oak}
        />
        <RoundedBox
          args={[0.3, 0.04, 0.2]}
          radius={0.008}
          smoothness={2}
          position={[0.02, 0.05, 0]}
          castShadow={shadows}
          material={materials.paper}
        />
      </group>

      <mesh
        position={[-3.63, 1.03, -3.51]}
        material={materials.charcoal}
      >
        <boxGeometry args={[0.32, 0.7, 0.08]} />
      </mesh>
      {!compact && (
        <>
          <mesh
            position={[-3.63, 1.05, -3.455]}
            material={materials.darkGlass}
          >
            <circleGeometry args={[0.1, 24]} />
          </mesh>
          <mesh
            position={[-3.63, 0.84, -3.455]}
            material={materials.darkGlass}
          >
            <circleGeometry args={[0.065, 20]} />
          </mesh>
        </>
      )}
    </group>
  );
}

function EspressoMachine({
  materials,
  shadows,
}: {
  materials: InteriorMaterials;
  shadows: boolean;
}) {
  return (
    <group name="Kitchen_EspressoMachine" position={[2.53, 1.15, -2.28]}>
      <RoundedBox
        args={[0.48, 0.43, 0.36]}
        radius={0.055}
        smoothness={3}
        castShadow={shadows}
        material={materials.charcoal}
      />
      <mesh
        position={[0, 0.02, 0.188]}
        material={materials.darkGlass}
      >
        <boxGeometry args={[0.3, 0.14, 0.018]} />
      </mesh>
      <mesh
        position={[-0.12, 0.14, 0.205]}
        material={materials.warmLight}
      >
        <circleGeometry args={[0.018, 12]} />
      </mesh>
      <mesh
        position={[0.08, -0.14, 0.24]}
        rotation={[Math.PI / 2, 0, 0]}
        castShadow={shadows}
        material={materials.bronze}
      >
        <cylinderGeometry args={[0.035, 0.035, 0.34, 12]} />
      </mesh>
      <mesh
        position={[0.08, -0.29, 0.24]}
        castShadow={shadows}
        material={materials.ceramic}
      >
        <cylinderGeometry args={[0.08, 0.065, 0.13, 18]} />
      </mesh>
      <mesh
        position={[0.17, -0.27, 0.24]}
        rotation={[Math.PI / 2, 0, 0]}
        material={materials.ceramic}
      >
        <torusGeometry args={[0.05, 0.012, 7, 18, Math.PI * 1.5]} />
      </mesh>
    </group>
  );
}

function KitchenDetails({
  materials,
  shadows,
  compact,
}: {
  materials: InteriorMaterials;
  shadows: boolean;
  compact: boolean;
}) {
  return (
    <group name="Kitchen_RealismLayer">
      <EspressoMachine materials={materials} shadows={shadows} />

      <group name="Kitchen_BuiltInOven" position={[2.16, 1.34, -2.452]}>
        <RoundedBox
          args={[0.56, 0.68, 0.045]}
          radius={0.025}
          smoothness={3}
          material={materials.darkGlass}
        />
        <mesh
          position={[0, 0.25, 0.034]}
          material={materials.charcoal}
        >
          <boxGeometry args={[0.46, 0.065, 0.035]} />
        </mesh>
        <mesh
          position={[0, 0.13, 0.042]}
          material={materials.bronze}
        >
          <boxGeometry args={[0.42, 0.028, 0.035]} />
        </mesh>
        {[-0.16, -0.08, 0, 0.08, 0.16].map((x) => (
          <mesh
            key={x}
            position={[x, 0.25, 0.058]}
            material={x === 0 ? materials.warmLight : materials.bronze}
          >
            <circleGeometry args={[0.012, 10]} />
          </mesh>
        ))}
      </group>

      <RoundedBox
        name="Kitchen_CuttingBoard"
        args={[0.47, 0.025, 0.34]}
        radius={0.015}
        smoothness={2}
        position={[0.02, 1.02, -2.25]}
        rotation={[0, 0.09, 0]}
        castShadow={shadows}
        material={materials.oak}
      />
      <mesh
        name="Kitchen_ChefsKnife"
        position={[0.02, 1.05, -2.24]}
        rotation={[-Math.PI / 2, 0, 0.18]}
        castShadow={shadows}
        material={materials.bronze}
      >
        <planeGeometry args={[0.34, 0.055]} />
      </mesh>

      <mesh
        position={[2.35, 1.02, -1.3]}
        scale={[1, 0.3, 1]}
        castShadow={shadows}
        material={materials.stone}
      >
        <sphereGeometry
          args={[0.24, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2]}
        />
      </mesh>
      {[
        [2.25, 1.13, -1.27, "red"],
        [2.39, 1.16, -1.33, "green"],
        [2.49, 1.12, -1.22, "red"],
        [2.32, 1.2, -1.17, "green"],
      ].map(([x, y, z, color], index) => (
        <mesh
          key={`fruit-${index}`}
          position={[x as number, y as number, z as number]}
          scale={[0.09, 0.082, 0.09]}
          castShadow={shadows}
          material={
            color === "red" ? materials.fruitRed : materials.fruitGreen
          }
        >
          <sphereGeometry args={[1, compact ? 10 : 16, compact ? 7 : 10]} />
        </mesh>
      ))}

      <mesh
        name="Kitchen_DisplayShelf"
        position={[0.62, 1.5, -2.35]}
        castShadow={shadows}
        material={materials.oak}
      >
        <boxGeometry args={[1.15, 0.055, 0.25]} />
      </mesh>
      {SHELF_JARS.map((jar, index) => (
        <mesh
          key={`jar-${index}`}
          position={jar.position}
          scale={jar.scale}
          castShadow={shadows}
          material={materials[jar.material]}
        >
          <cylinderGeometry args={[1, 0.82, 2, compact ? 10 : 16]} />
        </mesh>
      ))}
    </group>
  );
}

function DiningDetails({
  materials,
  shadows,
  compact,
}: {
  materials: InteriorMaterials;
  shadows: boolean;
  compact: boolean;
}) {
  return (
    <group name="Dining_RealismLayer">
      <Instances limit={DINING_SETTINGS.length} castShadow={shadows}>
        <cylinderGeometry args={[0.2, 0.2, 0.02, compact ? 16 : 28]} />
        <primitive object={materials.ceramic} attach="material" />
        {DINING_SETTINGS.map((setting, index) => (
          <Instance key={`plate-${index}`} position={setting.position} />
        ))}
      </Instances>

      <Instances limit={DINING_SETTINGS.length} castShadow={shadows}>
        <boxGeometry args={[0.22, 0.018, 0.15]} />
        <primitive object={materials.linen} attach="material" />
        {DINING_SETTINGS.map((setting, index) => (
          <Instance
            key={`napkin-${index}`}
            position={[
              setting.position[0],
              setting.position[1] + 0.025,
              setting.position[2],
            ]}
            rotation={[0, setting.rotation, 0]}
          />
        ))}
      </Instances>

      <Instances limit={DINING_SETTINGS.length * 2} castShadow={shadows}>
        <boxGeometry args={[0.018, 0.018, 0.26]} />
        <primitive object={materials.bronze} attach="material" />
        {DINING_SETTINGS.flatMap((setting, index) =>
          [-1, 1].map((side) => {
            const sideX = Math.cos(setting.rotation) * side * 0.25;
            const sideZ = -Math.sin(setting.rotation) * side * 0.25;
            return (
              <Instance
                key={`cutlery-${index}-${side}`}
                position={[
                  setting.position[0] + sideX,
                  setting.position[1] + 0.026,
                  setting.position[2] + sideZ,
                ]}
                rotation={[0, setting.rotation, 0]}
              />
            );
          }),
        )}
      </Instances>

      {!compact && (
        <>
          <Instances limit={DINING_SETTINGS.length}>
            <cylinderGeometry args={[0.052, 0.042, 0.16, 16]} />
            <primitive object={materials.clearGlass} attach="material" />
            {DINING_SETTINGS.map((setting, index) => {
              const offsetX = Math.sin(setting.rotation) * 0.27;
              const offsetZ = Math.cos(setting.rotation) * 0.27;
              return (
                <Instance
                  key={`glass-${index}`}
                  position={[
                    setting.position[0] + offsetX,
                    setting.position[1] + 0.1,
                    setting.position[2] + offsetZ,
                  ]}
                />
              );
            })}
          </Instances>
          <Instances limit={DINING_SETTINGS.length}>
            <cylinderGeometry args={[0.012, 0.012, 0.12, 8]} />
            <primitive object={materials.clearGlass} attach="material" />
            {DINING_SETTINGS.map((setting, index) => {
              const offsetX = Math.sin(setting.rotation) * 0.27;
              const offsetZ = Math.cos(setting.rotation) * 0.27;
              return (
                <Instance
                  key={`stem-${index}`}
                  position={[
                    setting.position[0] + offsetX,
                    setting.position[1] + 0.01,
                    setting.position[2] + offsetZ,
                  ]}
                />
              );
            })}
          </Instances>
        </>
      )}

      <group name="Dining_Pendant" position={[2, 2.47, -0.45]}>
        <mesh
          position={[0, 0.31, 0]}
          castShadow={shadows}
          material={materials.bronze}
        >
          <cylinderGeometry args={[0.012, 0.012, 0.62, 8]} />
        </mesh>
        <mesh material={materials.darkGlass}>
          <sphereGeometry args={[0.23, compact ? 14 : 24, compact ? 8 : 14]} />
        </mesh>
        <mesh position={[0, -0.03, 0]} material={materials.warmLight}>
          <sphereGeometry args={[0.065, 14, 10]} />
        </mesh>
      </group>
    </group>
  );
}

function BedroomDetails({
  materials,
  shadows,
}: {
  materials: InteriorMaterials;
  shadows: boolean;
}) {
  return (
    <group name="Bedroom_RealismLayer">
      <RoundedBox
        args={[1.62, 0.065, 0.72]}
        radius={0.05}
        smoothness={3}
        position={[0.85, 3.93, 0.02]}
        rotation={[0.03, 0, 0]}
        castShadow={shadows}
        material={materials.linen}
      />
      {[0.28, 0.56, 0.84, 1.12, 1.4].map((x, index) => (
        <mesh
          key={`blanket-fold-${index}`}
          position={[x, 3.97 + Math.sin(index * 1.8) * 0.012, 0.3]}
          rotation={[0, 0, Math.sin(index * 1.4) * 0.035]}
          material={materials.boneFabric}
        >
          <capsuleGeometry args={[0.022, 0.52, 4, 10]} />
        </mesh>
      ))}

      <group name="Bedroom_FootBench" position={[0.85, 3.38, 1.12]}>
        <RoundedBox
          args={[1.65, 0.28, 0.44]}
          radius={0.08}
          smoothness={3}
          position={[0, 0.32, 0]}
          castShadow={shadows}
          material={materials.boucle}
        />
        {[-0.64, 0.64].map((x) => (
          <mesh
            key={x}
            position={[x, 0.12, 0]}
            castShadow={shadows}
            material={materials.bronze}
          >
            <cylinderGeometry args={[0.035, 0.035, 0.24, 10]} />
          </mesh>
        ))}
      </group>

      <group position={[-0.7, 3.88, -1.02]} rotation={[0, -0.08, 0]}>
        <RoundedBox
          args={[0.28, 0.035, 0.2]}
          radius={0.007}
          smoothness={2}
          castShadow={shadows}
          material={materials.paper}
        />
        <RoundedBox
          args={[0.25, 0.032, 0.18]}
          radius={0.007}
          smoothness={2}
          position={[0.015, 0.04, 0]}
          material={materials.oak}
        />
      </group>

      <group name="Bedroom_Wardrobe" position={[4.18, 4.43, -2.82]}>
        {[-0.48, 0, 0.48].map((x) => (
          <RoundedBox
            key={x}
            args={[0.45, 2.12, 0.09]}
            radius={0.018}
            smoothness={2}
            position={[x, 0, 0]}
            receiveShadow
            material={materials.oak}
          />
        ))}
        {[-0.24, 0.24].map((x) => (
          <mesh
            key={x}
            position={[x, 0, 0.06]}
            material={materials.bronze}
          >
            <boxGeometry args={[0.018, 0.5, 0.025]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function BathroomDetails({
  materials,
  shadows,
  compact,
}: {
  materials: InteriorMaterials;
  shadows: boolean;
  compact: boolean;
}) {
  return (
    <group name="Bathroom_RealismLayer">
      <group name="Bathroom_FreestandingBath" position={[-2.25, 3.28, -0.72]}>
        <RoundedBox
          args={[1.75, 0.6, 0.88]}
          radius={0.24}
          smoothness={compact ? 3 : 5}
          position={[0, 0.36, 0]}
          castShadow={shadows}
          receiveShadow
          material={materials.ceramic}
        />
        <RoundedBox
          args={[1.45, 0.035, 0.61]}
          radius={0.22}
          smoothness={compact ? 3 : 5}
          position={[0, 0.66, 0]}
          material={materials.water}
        />
      </group>

      <group name="Bathroom_FloorFiller" position={[-1.18, 3.28, -0.82]}>
        <mesh
          position={[0, 0.56, 0]}
          castShadow={shadows}
          material={materials.bronze}
        >
          <cylinderGeometry args={[0.035, 0.048, 1.12, 14]} />
        </mesh>
        <mesh
          position={[0.16, 1.06, 0]}
          rotation={[0, 0, Math.PI / 2]}
          castShadow={shadows}
          material={materials.bronze}
        >
          <cylinderGeometry args={[0.025, 0.025, 0.34, 12]} />
        </mesh>
        <mesh
          position={[0.31, 0.98, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          material={materials.bronze}
        >
          <torusGeometry args={[0.08, 0.023, 10, 22, Math.PI]} />
        </mesh>
      </group>

      <group name="Bathroom_Vanity" position={[-2.25, 3.28, -3.13]}>
        <RoundedBox
          args={[2.15, 0.72, 0.45]}
          radius={0.04}
          smoothness={3}
          position={[0, 0.43, 0]}
          castShadow={shadows}
          material={materials.oak}
        />
        <RoundedBox
          args={[2.28, 0.09, 0.55]}
          radius={0.025}
          smoothness={3}
          position={[0, 0.83, 0.02]}
          castShadow={shadows}
          material={materials.stone}
        />
        {[-0.55, 0.55].map((x) => (
          <group key={x} position={[x, 0.91, 0.02]}>
            <mesh
              scale={[1, 0.42, 1]}
              castShadow={shadows}
              material={materials.ceramic}
            >
              <sphereGeometry
                args={[0.24, 22, 10, 0, Math.PI * 2, 0, Math.PI / 2]}
              />
            </mesh>
            <mesh
              position={[0, 0.26, -0.17]}
              rotation={[Math.PI / 2, 0, 0]}
              castShadow={shadows}
              material={materials.bronze}
            >
              <torusGeometry args={[0.11, 0.024, 10, 24, Math.PI]} />
            </mesh>
          </group>
        ))}
        <mesh
          position={[0, 1.75, -0.18]}
          material={materials.clearGlass}
        >
          <planeGeometry args={[1.95, 1.15]} />
        </mesh>
        <mesh
          position={[0, 1.75, -0.195]}
          material={materials.bronze}
        >
          <ringGeometry args={[0.69, 0.73, 42]} />
        </mesh>
      </group>

      <group name="Bathroom_TowelRail" position={[-3.49, 4.13, -1.48]}>
        <mesh
          rotation={[0, 0, Math.PI / 2]}
          material={materials.bronze}
        >
          <cylinderGeometry args={[0.022, 0.022, 0.78, 10]} />
        </mesh>
        <RoundedBox
          args={[0.58, 0.64, 0.055]}
          radius={0.025}
          smoothness={3}
          position={[0, -0.31, 0.03]}
          castShadow={shadows}
          material={materials.towel}
        />
      </group>

      <mesh
        name="Bathroom_PrivacyScreen"
        position={[-0.73, 4.35, -1.5]}
        rotation={[0, Math.PI / 2, 0]}
        material={materials.clearGlass}
      >
        <planeGeometry args={[2.75, 2.15]} />
      </mesh>
    </group>
  );
}

function ArchitecturalDetails({
  materials,
  shadows,
}: {
  materials: InteriorMaterials;
  shadows: boolean;
}) {
  return (
    <group name="Interior_ArchitecturalDetails">
      <mesh
        name="LowerFloor_ShadowGap"
        position={[0, 0.23, -3.59]}
        material={materials.bronze}
      >
        <boxGeometry args={[8.75, 0.035, 0.035]} />
      </mesh>
      <mesh
        name="UpperFloor_ShadowGap"
        position={[0.45, 3.29, -3.3]}
        material={materials.bronze}
      >
        <boxGeometry args={[7.6, 0.035, 0.035]} />
      </mesh>

      <Instances limit={DOWNLIGHTS.length}>
        <cylinderGeometry args={[0.065, 0.065, 0.018, 16]} />
        <primitive object={materials.warmLight} attach="material" />
        {DOWNLIGHTS.map((position, index) => (
          <Instance key={`downlight-${index}`} position={position} />
        ))}
      </Instances>

      <group name="Interior_Switches" position={[-2.52, 1.33, 2.48]}>
        <RoundedBox
          args={[0.14, 0.24, 0.025]}
          radius={0.014}
          smoothness={2}
          castShadow={shadows}
          material={materials.bronze}
        />
        <mesh position={[0, 0.045, 0.018]} material={materials.charcoal}>
          <circleGeometry args={[0.026, 14]} />
        </mesh>
        <mesh position={[0, -0.045, 0.018]} material={materials.charcoal}>
          <circleGeometry args={[0.026, 14]} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * A performance-conscious realism layer aligned to the generated villa GLB.
 * Mount this beside <InsightVillaModel /> without an extra transform.
 */
export function VillaInteriorDetails({
  compact = false,
  castShadow = true,
  visible = true,
}: VillaInteriorDetailsProps) {
  const materials = useInteriorMaterials();
  const shadows = castShadow && !compact;

  return (
    <group name="Villa_Interior_DetailLayer" visible={visible}>
      <LivingRoomDetails
        materials={materials}
        shadows={shadows}
        compact={compact}
      />
      <KitchenDetails
        materials={materials}
        shadows={shadows}
        compact={compact}
      />
      <DiningDetails
        materials={materials}
        shadows={shadows}
        compact={compact}
      />
      <BedroomDetails materials={materials} shadows={shadows} />
      <BathroomDetails
        materials={materials}
        shadows={shadows}
        compact={compact}
      />
      <ArchitecturalDetails materials={materials} shadows={shadows} />
    </group>
  );
}
