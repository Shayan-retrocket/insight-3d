"use client";

import {
  CAMERA_CHAPTER_STOP_INDEXES,
  CAMERA_STOP_PROGRESS,
  CHAPTER_RANGES,
  DESKTOP_CAMERA_STOPS,
  DESKTOP_TARGET_STOPS,
  MOBILE_CAMERA_STOPS,
  MOBILE_TARGET_STOPS,
  interpolateStops,
  smoothstep01,
} from "@/lib/villa-story";
import {
  Environment,
  Instance,
  Instances,
  Line,
  RoundedBox,
  useTexture,
} from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import type { MutableRefObject } from "react";
import {
  lazy,
  Suspense,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
} from "react";
import {
  Color,
  DirectionalLight,
  Float32BufferAttribute,
  Group,
  MathUtils,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  NoColorSpace,
  Object3D,
  PointLight,
  PerspectiveCamera,
  RepeatWrapping,
  SRGBColorSpace,
  Texture,
  Vector2,
  Vector3,
} from "three";
import { InsightVillaScene } from "./insight-villa-scene";
import { VillaSiteBoundary } from "./villa-site-boundary";

type VillaWorldProps = {
  progress: MutableRefObject<number>;
  activeChapter: number;
  quality: "lite" | "balanced" | "full";
  preloadInterior: boolean;
  preloadOffice: boolean;
  reducedMotion: boolean;
  paused: boolean;
  onReady: () => void;
};

type Vec3 = [number, number, number];

const LazyVillaInteriorDetails = lazy(() =>
  import("./villa-interior-details").then((module) => ({
    default: module.VillaInteriorDetails,
  })),
);

const LazyStudioOfficeWorld = lazy(() =>
  import("./studio-office-world").then((module) => ({
    default: module.StudioOfficeWorld,
  })),
);

type SurfaceMapSet = Readonly<{
  color: Texture;
  normal: Texture;
  roughness: Texture;
}>;

type VillaSurfaceMaps = Readonly<{
  concrete: SurfaceMapSet;
  fabric: SurfaceMapSet;
  marble: SurfaceMapSet;
  wood: SurfaceMapSet;
}>;

type AnimatedNodes = {
  leftDoor?: Object3D;
  rightDoor?: Object3D;
  entryDoor?: Object3D;
  water?: Object3D;
  arrivalResident?: Object3D;
  livingResident?: Object3D;
  terraceResident?: Object3D;
  warmMaterials: MeshStandardMaterial[];
  glassMaterials: MeshStandardMaterial[];
  metalMaterials: MeshStandardMaterial[];
  waterMaterial?: MeshStandardMaterial;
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
  { position: [-10.8, -0.06, -9.2], scale: 0.58, rotation: 0.2 },
  { position: [10.9, -0.06, -9.4], scale: 0.54, rotation: 0.62 },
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

const GROUNDCOVER = Array.from({ length: 54 }, (_, index) => {
  const side = index % 2 === 0 ? -1 : 1;
  const laneIndex = Math.floor(index / 2);
  return {
    position: [
      side * (7.5 + (laneIndex % 5) * 0.46),
      0.04,
      -8.2 + laneIndex * 0.64,
    ] as Vec3,
    scale: 0.22 + (index % 4) * 0.055,
    rotation: index * 1.71,
  };
});

const CYPRESS_TREES: ReadonlyArray<{
  position: Vec3;
  scale: number;
}> = [
  { position: [-9.2, 0.02, -9.4], scale: 1.15 },
  { position: [-7.9, 0.02, -10.1], scale: 0.82 },
  { position: [8.7, 0.02, -9.7], scale: 1.02 },
  { position: [10.1, 0.02, -8.8], scale: 0.76 },
] as const;

function rangeValue(progress: number, start: number, end: number) {
  return smoothstep01((progress - start) / Math.max(end - start, 0.0001));
}

function useVillaSurfaceMaps(): VillaSurfaceMaps {
  const gl = useThree((state) => state.gl);
  const textures = useTexture([
    "/materials/concrete/albedo-1k.webp",
    "/materials/concrete/normal-gl-1k.webp",
    "/materials/concrete/roughness-1k.webp",
    "/materials/marble/albedo-1k.webp",
    "/materials/marble/normal-gl-1k.webp",
    "/materials/marble/roughness-1k.webp",
    "/materials/wood-floor/albedo-1k.webp",
    "/materials/wood-floor/normal-gl-1k.webp",
    "/materials/wood-floor/roughness-1k.webp",
    "/materials/fabric/diff-640.webp",
    "/materials/fabric/normal-640.webp",
    "/materials/fabric/roughness-640.webp",
  ]);

  useLayoutEffect(() => {
    const maxAnisotropy = Math.min(4, gl.capabilities.getMaxAnisotropy());
    textures.forEach((texture, index) => {
      texture.flipY = false;
      texture.wrapS = RepeatWrapping;
      texture.wrapT = RepeatWrapping;
      texture.anisotropy = maxAnisotropy;
      texture.colorSpace =
        index === 0 || index === 3 || index === 6 || index === 9
          ? SRGBColorSpace
          : NoColorSpace;

      const materialIndex = Math.floor(index / 3);
      const repeat =
        materialIndex === 0
          ? 3.5
          : materialIndex === 1
            ? 2.2
            : materialIndex === 2
              ? 3
              : 4.5;
      texture.repeat.set(repeat, repeat);
      texture.needsUpdate = true;
    });
  }, [gl, textures]);

  return useMemo(
    () => ({
      concrete: {
        color: textures[0],
        normal: textures[1],
        roughness: textures[2],
      },
      fabric: {
        color: textures[9],
        normal: textures[10],
        roughness: textures[11],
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

function applySurfaceMaps(
  material: MeshStandardMaterial,
  maps: SurfaceMapSet,
  normalStrength: number,
) {
  material.map = maps.color;
  material.normalMap = maps.normal;
  material.normalScale = new Vector2(normalStrength, normalStrength);
  material.roughnessMap = maps.roughness;
  material.envMapIntensity = 1.08;
  material.needsUpdate = true;
}

function namedObject(root: Object3D, names: readonly string[]) {
  for (const name of names) {
    const match = root.getObjectByName(name);
    if (match) return match;
  }
  return undefined;
}

function ensureBoxProjectedUvs(mesh: Mesh) {
  const geometry = mesh.geometry;
  if (geometry.getAttribute("uv")) return;

  const position = geometry.getAttribute("position");
  const normal = geometry.getAttribute("normal");
  if (!position || !normal) return;

  geometry.computeBoundingBox();
  const bounds = geometry.boundingBox;
  if (!bounds) return;

  const rangeX = Math.max(bounds.max.x - bounds.min.x, 0.0001);
  const rangeY = Math.max(bounds.max.y - bounds.min.y, 0.0001);
  const rangeZ = Math.max(bounds.max.z - bounds.min.z, 0.0001);
  const uv = new Float32Array(position.count * 2);

  for (let index = 0; index < position.count; index += 1) {
    const x = position.getX(index);
    const y = position.getY(index);
    const z = position.getZ(index);
    const nx = Math.abs(normal.getX(index));
    const ny = Math.abs(normal.getY(index));
    const nz = Math.abs(normal.getZ(index));
    const offset = index * 2;

    if (ny >= nx && ny >= nz) {
      uv[offset] = (x - bounds.min.x) / rangeX;
      uv[offset + 1] = (z - bounds.min.z) / rangeZ;
    } else if (nx >= nz) {
      uv[offset] = (z - bounds.min.z) / rangeZ;
      uv[offset + 1] = (y - bounds.min.y) / rangeY;
    } else {
      uv[offset] = (x - bounds.min.x) / rangeX;
      uv[offset + 1] = (y - bounds.min.y) / rangeY;
    }
  }

  geometry.setAttribute("uv", new Float32BufferAttribute(uv, 2));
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
        <cylinderGeometry args={[0.14, 0.29, 2.35, 14]} />
        <meshStandardMaterial color="#5b4c3f" roughness={0.94} />
      </mesh>
      <mesh
        position={[-0.16, 2.12, 0]}
        rotation={[0, 0, -0.34]}
        castShadow
      >
        <cylinderGeometry args={[0.075, 0.15, 1.55, 12]} />
        <meshStandardMaterial color="#625044" roughness={0.96} />
      </mesh>
      <mesh
        position={[0.22, 2.05, 0.02]}
        rotation={[0.12, 0, 0.48]}
        castShadow
      >
        <cylinderGeometry args={[0.07, 0.14, 1.35, 12]} />
        <meshStandardMaterial color="#594a3e" roughness={0.96} />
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
          <sphereGeometry args={[0.92, 18, 12]} />
          <meshStandardMaterial
            color={index % 2 === 0 ? "#596653" : "#727b67"}
            roughness={0.9}
            metalness={0}
          />
        </mesh>
      ))}
    </group>
  );
}

function CypressTree({
  position,
  scale,
}: {
  position: Vec3;
  scale: number;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 1.2, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.14, 2.4, 12]} />
        <meshStandardMaterial color="#51473c" roughness={0.96} />
      </mesh>
      <mesh position={[0, 2.55, 0]} castShadow receiveShadow>
        <capsuleGeometry args={[0.48, 2.7, 10, 18]} />
        <meshStandardMaterial color="#35493e" roughness={0.9} />
      </mesh>
      <mesh position={[-0.12, 3.18, 0.08]} scale={[0.68, 1.18, 0.68]}>
        <sphereGeometry args={[0.48, 16, 12]} />
        <meshStandardMaterial color="#425548" roughness={0.92} />
      </mesh>
    </group>
  );
}

function MediterraneanGroundcover() {
  return (
    <Instances limit={GROUNDCOVER.length} castShadow receiveShadow>
      <icosahedronGeometry args={[1, 2]} />
      <meshStandardMaterial color="#69725e" roughness={0.98} />
      {GROUNDCOVER.map((plant, index) => (
        <Instance
          key={index}
          position={plant.position}
          rotation={[0, plant.rotation, 0]}
          scale={[
            plant.scale * 1.45,
            plant.scale * 0.58,
            plant.scale,
          ]}
          color={index % 3 === 0 ? "#7b8068" : "#616d59"}
        />
      ))}
    </Instances>
  );
}

function DistantRidge() {
  return (
    <group position={[0, -1.2, 43]}>
      {[-28, -18, -8, 4, 16, 28].map((x, index) => (
        <mesh
          key={x}
          position={[x, index % 2 ? 2.5 : 1.7, index % 3]}
          scale={[10.5, 2.6 + (index % 3) * 0.42, 3.8]}
          receiveShadow
        >
          <icosahedronGeometry args={[1, 3]} />
          <meshStandardMaterial
            color={index % 2 ? "#657068" : "#707971"}
            roughness={1}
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
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial color="#687064" roughness={1} />
      </mesh>

      <RoundedBox
        args={[19, 0.5, 20.4]}
        radius={0.16}
        smoothness={5}
        position={[0, -0.28, 0]}
        receiveShadow
      >
        <meshStandardMaterial color="#aaa493" roughness={0.88} />
      </RoundedBox>

      <RoundedBox
        args={[7.2, 0.12, 7.4]}
        radius={0.045}
        smoothness={4}
        position={[-0.2, 0.035, 8.45]}
        receiveShadow
      >
        <meshStandardMaterial color="#d3ccbe" roughness={0.78} />
      </RoundedBox>

      {[-2.7, -1.35, 0, 1.35, 2.7].map((x) => (
        <RoundedBox
          key={x}
          position={[x, 0.01, 8.4]}
          args={[1.08, 0.065, 6.8]}
          radius={0.025}
          smoothness={3}
          receiveShadow
        >
          <meshStandardMaterial color="#dfd8ca" roughness={0.8} />
        </RoundedBox>
      ))}

      {OLIVE_TREES.map((tree, index) => (
        <OliveTree key={index} {...tree} />
      ))}
      {CYPRESS_TREES.map((tree, index) => (
        <CypressTree key={index} {...tree} />
      ))}
      <MediterraneanGroundcover />

      {STONES.map((stone, index) => (
        <mesh
          key={index}
          position={stone.position}
          rotation={[0, stone.rotation, 0.08]}
          scale={stone.scale}
          castShadow
          receiveShadow
        >
          <icosahedronGeometry args={[1, 2]} />
          <meshStandardMaterial color="#938c80" roughness={0.95} />
        </mesh>
      ))}

      <group position={[0, -0.22, 28]}>
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          receiveShadow
        >
          <planeGeometry args={[140, 54, 1, 1]} />
          <meshPhysicalMaterial
            color="#547778"
            roughness={0.13}
            metalness={0.04}
            clearcoat={0.88}
            clearcoatRoughness={0.1}
          />
        </mesh>
      </group>
      <DistantRidge />

    </group>
  );
}

function SurveyLines({ progress }: { progress: MutableRefObject<number> }) {
  const root = useRef<Group>(null);

  useFrame((state, delta) => {
    if (!root.current) return;
    const reveal = rangeValue(progress.current, 0.05, 0.2);
    const release = rangeValue(progress.current, 0.24, 0.34);
    const visible = reveal * (1 - release);
    root.current.visible = visible > 0.01;
    const targetY = 0.09 + visible * 0.46;
    root.current.position.y = MathUtils.damp(
      root.current.position.y,
      targetY,
      5,
      delta,
    );
    root.current.scale.setScalar(0.97 + visible * 0.03);
    if (Math.abs(root.current.position.y - targetY) > 0.001) {
      state.invalidate();
    }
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
  enableShadows,
  paused,
  onReady,
}: {
  progress: MutableRefObject<number>;
  enableShadows: boolean;
  paused: boolean;
  onReady: () => void;
}) {
  const root = useRef<Group>(null);
  const surfaceMaps = useVillaSurfaceMaps();
  const nodes = useRef<AnimatedNodes>({
    warmMaterials: [],
    glassMaterials: [],
    metalMaterials: [],
    leftDoorX: 0,
    rightDoorX: 0,
    entryRotation: 0,
    waterY: 0,
    arrivalX: 0,
    arrivalZ: 0,
  });
  const lastProgress = useRef(-1);
  const settleBudget = useRef(0);

  useLayoutEffect(() => {
    const model = root.current;
    if (!model) return;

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
    const water = namedObject(model, [
      "Pool_WaterSurface",
      "WaterSurface",
      "PoolWater",
    ]);
    const arrivalResident = namedObject(model, ["Resident_Arrival"]);
    const livingResident = namedObject(model, ["Resident_Living"]);
    const terraceResident = namedObject(model, ["Resident_Terrace"]);
    for (const resident of [
      arrivalResident,
      livingResident,
      terraceResident,
    ]) {
      if (resident) resident.visible = false;
    }
    for (const treeName of [
      "OliveTree_Courtyard",
      "OliveTree_East",
    ]) {
      const tree = model.getObjectByName(treeName);
      if (tree) tree.visible = false;
    }
    const warmMaterials: MeshStandardMaterial[] = [];
    const glassMaterials: MeshStandardMaterial[] = [];
    const metalMaterials: MeshStandardMaterial[] = [];
    const seenMaterials = new Set<MeshStandardMaterial>();
    let waterMaterial: MeshStandardMaterial | undefined;

    model.traverse((object) => {
      if (!(object instanceof Mesh)) return;
      object.castShadow =
        enableShadows &&
        !/glass|water|light|flute|reveal|artwork|handle/i.test(object.name) &&
        /slab|wall|roof|canopy|parapet|sofa|bed|island|table|tree|planter|boulder|door|lounger|pergola|core|console/i.test(
          object.name,
        );
      object.receiveShadow = !/water/i.test(object.name);

      const materials = Array.isArray(object.material)
        ? object.material
        : [object.material];
      if (
        materials.some(
          (material) =>
            material instanceof MeshStandardMaterial &&
            /board_marked_concrete|mineral_plaster|travertine|oak|thermowood|basalt|ground_clay|fabric_/i.test(
              material.name,
            ),
        )
      ) {
        ensureBoxProjectedUvs(object);
      }
      for (const material of materials) {
        if (!(material instanceof MeshStandardMaterial)) continue;
        if (seenMaterials.has(material)) continue;
        seenMaterials.add(material);

        if (material instanceof MeshPhysicalMaterial) {
          material.transmission = 0;
          material.thickness = 0;
          material.dispersion = 0;
          material.iridescence = 0;
          material.sheen = 0;
          material.clearcoat = 0;
        }

        if (/board_marked_concrete|mineral_plaster/i.test(material.name)) {
          applySurfaceMaps(material, surfaceMaps.concrete, 0.17);
          material.roughness = 0.82;
          material.color.set(
            /mineral_plaster/i.test(material.name) ? "#e8e3da" : "#a5a197",
          );
        } else if (/travertine/i.test(material.name)) {
          applySurfaceMaps(material, surfaceMaps.marble, 0.12);
          material.roughness = 0.68;
          material.color.set(
            /light/i.test(material.name) ? "#e4d8c5" : "#c5ae8b",
          );
        } else if (/oak/i.test(material.name)) {
          applySurfaceMaps(material, surfaceMaps.wood, 0.2);
          material.roughness = 0.66;
          material.color.set(
            /smoked/i.test(material.name) ? "#6c4d38" : "#aa7952",
          );
        } else if (/thermowood/i.test(material.name)) {
          applySurfaceMaps(material, surfaceMaps.wood, 0.18);
          material.roughness = 0.72;
          material.color.set("#8b6448");
        } else if (/fabric_/i.test(material.name)) {
          applySurfaceMaps(material, surfaceMaps.fabric, 0.22);
          material.roughness = 0.92;
          material.color.set(
            /moss/i.test(material.name) ? "#7f8378" : "#ddd6c9",
          );
        } else if (/basalt/i.test(material.name)) {
          applySurfaceMaps(material, surfaceMaps.concrete, 0.12);
          material.roughness = 0.8;
          material.color.set("#4d514e");
        } else if (/ground_clay/i.test(material.name)) {
          applySurfaceMaps(material, surfaceMaps.concrete, 0.1);
          material.roughness = 0.96;
          material.color.set("#82786c");
        }

        if (/glass/i.test(material.name)) {
          material.transparent = true;
          material.opacity = 0.28;
          material.depthWrite = false;
          material.roughness = 0.08;
          material.metalness = 0;
          material.envMapIntensity = 1.75;
          if (material instanceof MeshPhysicalMaterial) {
            // Screen-space transmission renders the full scene again for every
            // transmissive layer. Clearcoat + environment reflections retain
            // the architectural glass read at a fraction of that GPU cost.
            material.transmission = 0;
            material.thickness = 0;
            material.ior = 1.46;
            material.clearcoat = 0.68;
            material.clearcoatRoughness = 0.1;
          }
          glassMaterials.push(material);
        }

        if (/bronze|metal|charcoal/i.test(material.name)) {
          material.envMapIntensity = 1.42;
          material.roughness = Math.min(material.roughness, 0.38);
          metalMaterials.push(material);
        }

        if (
          material.emissive.getHex() !== 0 ||
          /interior_light|lamp|emissive/i.test(material.name)
        ) {
          warmMaterials.push(material);
        }

        if (/pool_water/i.test(material.name)) {
          waterMaterial = material;
          material.transparent = true;
          material.opacity = 0.82;
          material.depthWrite = false;
          material.roughness = 0.09;
          material.envMapIntensity = 1.65;
          if (material instanceof MeshPhysicalMaterial) {
            material.transmission = 0;
            material.thickness = 0;
            material.ior = 1.333;
            material.clearcoat = 1;
            material.clearcoatRoughness = 0.06;
          }
        }
        material.needsUpdate = true;
      }
    });

    nodes.current = {
      leftDoor,
      rightDoor,
      entryDoor,
      water,
      arrivalResident,
      livingResident,
      terraceResident,
      warmMaterials,
      glassMaterials,
      metalMaterials,
      waterMaterial,
      leftDoorX: leftDoor?.position.x ?? 0,
      rightDoorX: rightDoor?.position.x ?? 0,
      entryRotation: entryDoor?.rotation.y ?? 0,
      waterY: water?.position.y ?? 0,
      arrivalX: arrivalResident?.position.x ?? 0,
      arrivalZ: arrivalResident?.position.z ?? 0,
    };
    onReady();
  }, [enableShadows, onReady, surfaceMaps]);

  useFrame((state, delta) => {
    const p = progress.current;
    if (Math.abs(p - lastProgress.current) > 0.00005) {
      lastProgress.current = p;
      settleBudget.current = 10;
    }
    const facadeOpen =
      rangeValue(p, 0.18, 0.29) * (1 - rangeValue(p, 0.61, 0.73));
    const entryOpen =
      rangeValue(p, 0.33, 0.44) * (1 - rangeValue(p, 0.58, 0.7));
    const dusk = rangeValue(p, 0.66, 0.84);
    const stateNodes = nodes.current;
    let settling = false;

    if (stateNodes.leftDoor) {
      const targetX = stateNodes.leftDoorX - facadeOpen * 2.05;
      stateNodes.leftDoor.position.x = MathUtils.damp(
        stateNodes.leftDoor.position.x,
        targetX,
        8,
        delta,
      );
      settling ||= Math.abs(stateNodes.leftDoor.position.x - targetX) > 0.001;
    }
    if (stateNodes.rightDoor) {
      const targetX = stateNodes.rightDoorX + facadeOpen * 2.05;
      stateNodes.rightDoor.position.x = MathUtils.damp(
        stateNodes.rightDoor.position.x,
        targetX,
        8,
        delta,
      );
      settling ||= Math.abs(stateNodes.rightDoor.position.x - targetX) > 0.001;
    }
    if (stateNodes.entryDoor) {
      const targetRotation = stateNodes.entryRotation - entryOpen * 1.32;
      stateNodes.entryDoor.rotation.y = MathUtils.damp(
        stateNodes.entryDoor.rotation.y,
        targetRotation,
        8,
        delta,
      );
      settling ||=
        Math.abs(stateNodes.entryDoor.rotation.y - targetRotation) > 0.001;
    }
    if (stateNodes.water && !paused) {
      stateNodes.water.position.y =
        stateNodes.waterY + Math.sin(state.clock.elapsedTime * 0.55) * 0.008;
    }
    if (stateNodes.waterMaterial && !paused) {
      stateNodes.waterMaterial.roughness =
        0.085 + Math.sin(state.clock.elapsedTime * 0.42) * 0.012;
    }
    for (const material of stateNodes.warmMaterials) {
      // Three.js materials are intentionally updated inside the render loop.
      // eslint-disable-next-line react-hooks/immutability
      material.emissiveIntensity = MathUtils.lerp(0.12, 1.85, dusk);
    }

    if (settling && !paused && settleBudget.current > 0) {
      settleBudget.current -= 1;
      state.invalidate();
    }
  });

  return (
    <group ref={root}>
      <InsightVillaScene modelUrl="/models/insight-villa-static.glb" />
      <InsightVillaScene modelUrl="/models/insight-villa-interactive.glb" />
    </group>
  );
}

export function VillaWorld({
  progress,
  activeChapter,
  quality,
  preloadInterior,
  preloadOffice,
  reducedMotion,
  paused,
  onReady,
}: VillaWorldProps) {
  const { camera, invalidate, pointer, scene, size } = useThree();
  const currentPosition = useRef(new Vector3());
  const currentTarget = useRef(new Vector3());
  const desiredPosition = useRef(new Vector3());
  const desiredTarget = useRef(new Vector3());
  const morningSky = useMemo(() => new Color("#aebbb5"), []);
  const afternoonSky = useMemo(() => new Color("#c0ad91"), []);
  const duskSky = useMemo(() => new Color("#3c4647"), []);
  const colorScratch = useMemo(() => new Color(), []);
  const sun = useRef<DirectionalLight>(null);
  const livingGlow = useRef<PointLight>(null);
  const kitchenGlow = useRef<PointLight>(null);
  const lastProgress = useRef(-1);
  const lastPointer = useRef({ x: 0, y: 0 });
  const settleBudget = useRef(0);
  const isCompact = size.width < 760;
  const performanceCompact = isCompact || quality !== "full";
  const allowShadows = false;
  const showVillaSite = activeChapter < 8;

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
    invalidate();
  }, [camera, invalidate, isCompact]);

  useEffect(() => {
    if (!reducedMotion) return;
    const cameraStops = isCompact
      ? MOBILE_CAMERA_STOPS
      : DESKTOP_CAMERA_STOPS;
    const targetStops = isCompact
      ? MOBILE_TARGET_STOPS
      : DESKTOP_TARGET_STOPS;
    const index =
      CAMERA_CHAPTER_STOP_INDEXES[
        Math.min(activeChapter, CAMERA_CHAPTER_STOP_INDEXES.length - 1)
      ];
    const position = cameraStops[index];
    const target = targetStops[index];

    currentPosition.current.set(...position);
    currentTarget.current.set(...target);
    camera.position.copy(currentPosition.current);
    camera.lookAt(currentTarget.current);
    invalidate();
  }, [activeChapter, camera, invalidate, isCompact, reducedMotion]);

  // R3F owns a mutable Three.js camera; its pose and lens animate per frame.
  // eslint-disable-next-line react-hooks/immutability
  useFrame((state, delta) => {
    const sourceProgress = progress.current;
    const p =
      reducedMotion
        ? activeChapter / Math.max(CHAPTER_RANGES.length - 1, 1)
        : sourceProgress;
    if (
      Math.abs(p - lastProgress.current) > 0.00005 ||
      Math.abs(pointer.x - lastPointer.current.x) > 0.001 ||
      Math.abs(pointer.y - lastPointer.current.y) > 0.001
    ) {
      lastProgress.current = p;
      lastPointer.current.x = pointer.x;
      lastPointer.current.y = pointer.y;
      settleBudget.current = 10;
    }
    const cameraStops = isCompact
      ? MOBILE_CAMERA_STOPS
      : DESKTOP_CAMERA_STOPS;
    const targetStops = isCompact
      ? MOBILE_TARGET_STOPS
      : DESKTOP_TARGET_STOPS;
    const cameraPoint = interpolateStops(
      p,
      cameraStops,
      CAMERA_STOP_PROGRESS,
    );
    const targetPoint = interpolateStops(
      p,
      targetStops,
      CAMERA_STOP_PROGRESS,
    );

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
    const cameraSettling =
      currentPosition.current.distanceToSquared(nextPosition) > 0.000004 ||
      currentTarget.current.distanceToSquared(nextTarget) > 0.000004;
    camera.position.copy(currentPosition.current);
    camera.lookAt(currentTarget.current);
    if (camera instanceof PerspectiveCamera) {
      const interiorWide =
        rangeValue(p, 0.41, 0.5) * (1 - rangeValue(p, 0.64, 0.72));
      const studioWide = rangeValue(p, 0.93, 0.985);
      const desiredFov = MathUtils.lerp(
        isCompact ? 31 : 27,
        isCompact ? 44 : 46,
        Math.max(interiorWide, studioWide * 0.72),
      );
      const nextFov = MathUtils.damp(
        camera.fov,
        desiredFov,
        reducedMotion ? 12 : 5.4,
        Math.min(delta, 0.05),
      );
      if (Math.abs(nextFov - camera.fov) > 0.001) {
        // eslint-disable-next-line react-hooks/immutability
        camera.fov = nextFov;
        camera.updateProjectionMatrix();
      }
    }

    const dusk = rangeValue(p, 0.64, 0.86);
    const afternoon = rangeValue(p, 0.18, 0.48);
    colorScratch.copy(morningSky).lerp(afternoonSky, afternoon * 0.48);
    colorScratch.lerp(duskSky, dusk);
    if (scene.background instanceof Color) {
      scene.background.copy(colorScratch);
    }
    scene.fog?.color.copy(colorScratch);

    if (sun.current) {
      sun.current.position.x = MathUtils.lerp(-8, 7, p);
      sun.current.position.y = MathUtils.lerp(13, 5.8, dusk);
      sun.current.intensity = MathUtils.lerp(3.1, 1.65, dusk);
      sun.current.color.setRGB(
        MathUtils.lerp(1, 1, dusk),
        MathUtils.lerp(0.96, 0.67, dusk),
        MathUtils.lerp(0.84, 0.43, dusk),
      );
    }
    if (livingGlow.current) {
      livingGlow.current.intensity = MathUtils.lerp(1.2, 8.5, dusk);
    }
    if (kitchenGlow.current) {
      kitchenGlow.current.intensity = MathUtils.lerp(0.9, 6.5, dusk);
    }

    if (
      cameraSettling &&
      !paused &&
      !reducedMotion &&
      settleBudget.current > 0
    ) {
      settleBudget.current -= 1;
      state.invalidate();
    }
  });

  return (
    <>
      <color attach="background" args={["#aebbb5"]} />
      <fog attach="fog" args={["#aebbb5", 34, 105]} />
      <Environment
        files="/environments/kloppenheim-03-puresky-1k.hdr"
        environmentIntensity={0.8}
      />
      <hemisphereLight args={["#eef3ec", "#51483e", 1.25]} />
      <ambientLight color="#cfd5ce" intensity={0.22} />
      <directionalLight
        ref={sun}
        position={[-8, 13, 8]}
        intensity={3.1}
        castShadow={allowShadows}
        shadow-bias={-0.00016}
        shadow-normalBias={0.021}
        shadow-mapSize={[512, 512]}
        shadow-camera-near={0.5}
        shadow-camera-far={54}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
      />
      {activeChapter < 7 ? (
        <>
          <pointLight
            ref={livingGlow}
            position={[-2.3, 1.7, -1.8]}
            color="#ffb86b"
            intensity={1.2}
            distance={6.5}
            decay={2}
          />
          <pointLight
            ref={kitchenGlow}
            position={[2.3, 2.15, -2.2]}
            color="#ffd09a"
            intensity={0.9}
            distance={6}
            decay={2}
          />
          <rectAreaLight
            position={[0, 2.62, 1.85]}
            rotation={[-Math.PI / 2, 0, 0]}
            width={6.4}
            height={2.2}
            color="#fff1dd"
            intensity={2.6}
          />
          <pointLight
            position={[0.4, 0.24, 5]}
            color="#67c5c3"
            intensity={1.6}
            distance={7}
            decay={2}
          />
        </>
      ) : null}

      <group visible={showVillaSite}>
        <Landscape />
        <VillaSiteBoundary
          compact={performanceCompact}
          progress={progress}
          activeChapter={activeChapter}
          reducedMotion={reducedMotion}
        />
        <VillaAsset
          progress={progress}
          enableShadows={allowShadows}
          paused={paused}
          onReady={onReady}
        />
      </group>
      {preloadInterior || (activeChapter >= 3 && activeChapter < 7) ? (
        <Suspense fallback={null}>
          <LazyVillaInteriorDetails
            compact={performanceCompact}
            castShadow={allowShadows}
            visible={activeChapter >= 3 && activeChapter <= 5}
          />
        </Suspense>
      ) : null}
      <SurveyLines progress={progress} />
      {preloadOffice || activeChapter >= 6 ? (
        <Suspense fallback={null}>
          <LazyStudioOfficeWorld
            progress={progress}
            activeChapter={activeChapter}
            reducedMotion={reducedMotion}
            paused={paused}
            compact={performanceCompact}
          />
        </Suspense>
      ) : null}
    </>
  );
}
