import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  ConeGeometry,
  CylinderGeometry,
  Group,
  IcosahedronGeometry,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  Scene,
  SphereGeometry,
  TorusGeometry,
} from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

class NodeFileReader {
  result = null;
  onloadend = null;

  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((result) => {
      this.result = result;
      this.onloadend?.();
    });
  }

  readAsDataURL(blob) {
    blob.arrayBuffer().then((result) => {
      const type = blob.type || "application/octet-stream";
      this.result = `data:${type};base64,${Buffer.from(result).toString("base64")}`;
      this.onloadend?.();
    });
  }
}

globalThis.FileReader ??= NodeFileReader;

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(scriptDirectory, "..");
const sourcePath = resolve(
  projectRoot,
  "assets/3d/source/insight-villa-source.glb",
);

const materials = {
  travertine: new MeshPhysicalMaterial({
    name: "Travertine_Warm",
    color: "#c9b89d",
    roughness: 0.78,
    metalness: 0.01,
    clearcoat: 0.06,
    clearcoatRoughness: 0.72,
  }),
  travertineLight: new MeshPhysicalMaterial({
    name: "Travertine_Light",
    color: "#e7ddcc",
    roughness: 0.7,
    metalness: 0.01,
    clearcoat: 0.08,
    clearcoatRoughness: 0.68,
  }),
  bronze: new MeshPhysicalMaterial({
    name: "Bronze_Architectural",
    color: "#54483c",
    roughness: 0.28,
    metalness: 0.78,
    clearcoat: 0.14,
    clearcoatRoughness: 0.34,
  }),
  bronzeWarm: new MeshPhysicalMaterial({
    name: "Bronze_Warm",
    color: "#8e6747",
    roughness: 0.25,
    metalness: 0.76,
    clearcoat: 0.18,
    clearcoatRoughness: 0.28,
  }),
  glass: new MeshStandardMaterial({
    name: "Low_Iron_Glass",
    color: "#a8c8c5",
    roughness: 0.16,
    metalness: 0.04,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  }),
  oak: new MeshPhysicalMaterial({
    name: "Smoked_Oak",
    color: "#574235",
    roughness: 0.62,
    metalness: 0,
    clearcoat: 0.07,
    clearcoatRoughness: 0.74,
  }),
  oakLight: new MeshPhysicalMaterial({
    name: "Natural_Oak",
    color: "#a77c54",
    roughness: 0.66,
    metalness: 0,
    clearcoat: 0.06,
    clearcoatRoughness: 0.78,
  }),
  charcoal: new MeshStandardMaterial({
    name: "Charcoal_Metal",
    color: "#202521",
    roughness: 0.34,
    metalness: 0.58,
  }),
  plaster: new MeshStandardMaterial({
    name: "Mineral_Plaster",
    color: "#eee7da",
    roughness: 0.92,
    metalness: 0,
  }),
  concrete: new MeshStandardMaterial({
    name: "Board_Marked_Concrete",
    color: "#8e8a80",
    roughness: 0.91,
    metalness: 0.01,
  }),
  water: new MeshPhysicalMaterial({
    name: "Pool_Water",
    color: "#3f8886",
    roughness: 0.08,
    metalness: 0.02,
    transmission: 0.36,
    thickness: 0.38,
    transparent: true,
    opacity: 0.84,
    depthWrite: false,
  }),
  waterEdge: new MeshStandardMaterial({
    name: "Pool_Basin",
    color: "#345d5d",
    roughness: 0.58,
    metalness: 0,
  }),
  ground: new MeshStandardMaterial({
    name: "Ground_Clay",
    color: "#77705e",
    roughness: 0.98,
    metalness: 0,
  }),
  soil: new MeshStandardMaterial({
    name: "Soil_Dark",
    color: "#3d382f",
    roughness: 1,
    metalness: 0,
  }),
  sage: new MeshStandardMaterial({
    name: "Landscape_Sage",
    color: "#68745b",
    roughness: 0.96,
    metalness: 0,
  }),
  olive: new MeshStandardMaterial({
    name: "Olive_Leaf",
    color: "#4e6048",
    roughness: 0.94,
    metalness: 0,
  }),
  fabric: new MeshPhysicalMaterial({
    name: "Fabric_Bone",
    color: "#d7cdbd",
    roughness: 1,
    metalness: 0,
    sheen: 0.4,
    sheenColor: "#efe4d5",
    sheenRoughness: 0.82,
  }),
  fabricDark: new MeshPhysicalMaterial({
    name: "Fabric_Moss",
    color: "#6e7464",
    roughness: 1,
    metalness: 0,
    sheen: 0.34,
    sheenColor: "#9ba18e",
    sheenRoughness: 0.86,
  }),
  warmLight: new MeshStandardMaterial({
    name: "Warm_Interior_Light",
    color: "#c69159",
    emissive: "#ffad5f",
    emissiveIntensity: 2.2,
    roughness: 0.62,
    metalness: 0,
  }),
  residentStone: new MeshStandardMaterial({
    name: "Resident_Stone",
    color: "#b2a38d",
    roughness: 0.88,
    metalness: 0,
  }),
  residentInk: new MeshStandardMaterial({
    name: "Resident_Ink",
    color: "#323834",
    roughness: 0.82,
    metalness: 0,
  }),
  residentRust: new MeshStandardMaterial({
    name: "Resident_Rust",
    color: "#9a6650",
    roughness: 0.86,
    metalness: 0,
  }),
  deck: new MeshPhysicalMaterial({
    name: "Thermowood_Deck",
    color: "#76563f",
    roughness: 0.64,
    metalness: 0,
    clearcoat: 0.08,
    clearcoatRoughness: 0.76,
  }),
  stoneDark: new MeshPhysicalMaterial({
    name: "Basalt_Honed",
    color: "#343935",
    roughness: 0.54,
    metalness: 0.08,
    clearcoat: 0.12,
    clearcoatRoughness: 0.48,
  }),
  terracotta: new MeshPhysicalMaterial({
    name: "Terracotta_Accent",
    color: "#a9654c",
    roughness: 0.78,
    metalness: 0,
    clearcoat: 0.04,
  }),
  ceramic: new MeshPhysicalMaterial({
    name: "Ceramic_OffWhite",
    color: "#eee5d7",
    roughness: 0.34,
    metalness: 0,
    clearcoat: 0.46,
    clearcoatRoughness: 0.22,
  }),
  foliageLight: new MeshStandardMaterial({
    name: "Foliage_SilverSage",
    color: "#89927a",
    roughness: 0.94,
    metalness: 0,
  }),
  waterLight: new MeshStandardMaterial({
    name: "Pool_SubmergedLight",
    color: "#8ac3ba",
    emissive: "#63d6cc",
    emissiveIntensity: 1.5,
    roughness: 0.5,
    metalness: 0,
  }),
};

function createGroup(parent, name, userData = {}) {
  const group = new Group();
  group.name = name;
  group.userData = userData;
  parent.add(group);
  return group;
}

function addMesh(
  parent,
  name,
  geometry,
  material,
  {
    position = [0, 0, 0],
    rotation = [0, 0, 0],
    scale = [1, 1, 1],
    castShadow = true,
    receiveShadow = true,
  } = {},
) {
  const mesh = new Mesh(geometry, material);
  mesh.name = name;
  mesh.position.set(...position);
  mesh.rotation.set(...rotation);
  mesh.scale.set(...scale);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  parent.add(mesh);
  return mesh;
}

function addBox(parent, name, size, position, material, options = {}) {
  const {
    radius = Math.min(Math.min(...size) * 0.16, 0.085),
    segments = 2,
    ...meshOptions
  } = options;
  const architecturalRadiusLimit =
    /floor|wall|roof|slab|soffit|facade|portal|entry|door|canopy|parapet|pergola|pool|coping|deck_base|site|path|paver|planter/i.test(
      name,
    )
      ? 0.026
      : 0.09;
  const safeRadius = Math.max(
    0.0015,
    Math.min(radius, architecturalRadiusLimit, Math.min(...size) * 0.45),
  );
  return addMesh(
    parent,
    name,
    new RoundedBoxGeometry(
      ...size,
      Math.max(1, Math.min(segments, 3)),
      safeRadius,
    ),
    material,
    {
    position,
      ...meshOptions,
    },
  );
}

function addCylinder(
  parent,
  name,
  radiusTop,
  radiusBottom,
  height,
  position,
  material,
  options = {},
) {
  return addMesh(
    parent,
    name,
    new CylinderGeometry(radiusTop, radiusBottom, height, 20),
    material,
    { position, ...options },
  );
}

function addWindow(
  parent,
  name,
  width,
  height,
  position,
  rotation = [0, 0, 0],
) {
  const windowGroup = createGroup(parent, name, { role: "window" });
  windowGroup.position.set(...position);
  windowGroup.rotation.set(...rotation);

  addBox(
    windowGroup,
    `${name}_Glass`,
    [width, height, 0.045],
    [0, 0, 0],
    materials.glass,
  );
  addBox(
    windowGroup,
    `${name}_TopFrame`,
    [width + 0.1, 0.055, 0.09],
    [0, height / 2, 0.018],
    materials.bronze,
  );
  addBox(
    windowGroup,
    `${name}_BottomFrame`,
    [width + 0.1, 0.055, 0.09],
    [0, -height / 2, 0.018],
    materials.bronze,
  );
  addBox(
    windowGroup,
    `${name}_LeftFrame`,
    [0.055, height, 0.09],
    [-width / 2, 0, 0.018],
    materials.bronze,
  );
  addBox(
    windowGroup,
    `${name}_RightFrame`,
    [0.055, height, 0.09],
    [width / 2, 0, 0.018],
    materials.bronze,
  );
  addBox(
    windowGroup,
    `${name}_Mullion`,
    [0.04, height, 0.075],
    [0, 0, 0.028],
    materials.bronze,
  );
  return windowGroup;
}

function addPlanter(parent, name, position, width = 1.4, depth = 0.72) {
  const planter = createGroup(parent, name, { role: "landscape-planter" });
  planter.position.set(...position);
  addBox(
    planter,
    `${name}_Basin`,
    [width, 0.38, depth],
    [0, 0.19, 0],
    materials.concrete,
    { radius: 0.055, segments: 4 },
  );
  addBox(
    planter,
    `${name}_Soil`,
    [width - 0.14, 0.055, depth - 0.14],
    [0, 0.4, 0],
    materials.soil,
    { radius: 0.025, segments: 3 },
  );
  addBox(
    planter,
    `${name}_RimFront`,
    [width + 0.04, 0.06, 0.09],
    [0, 0.4, depth / 2 - 0.025],
    materials.travertine,
    { radius: 0.018 },
  );
  addBox(
    planter,
    `${name}_RimBack`,
    [width + 0.04, 0.06, 0.09],
    [0, 0.4, -depth / 2 + 0.025],
    materials.travertine,
    { radius: 0.018 },
  );

  const plantCount = Math.max(3, Math.round(width * 4));
  for (let index = 0; index < plantCount; index += 1) {
    const x = -width * 0.38 + (index / Math.max(plantCount - 1, 1)) * width * 0.76;
    const z = Math.sin(index * 2.37) * depth * 0.14;
    addMesh(
      planter,
      `${name}_Sage_${String(index + 1).padStart(2, "0")}`,
      new SphereGeometry(0.16 + (index % 2) * 0.045, 12, 8),
      index % 3 === 0 ? materials.olive : materials.sage,
      {
        position: [x, 0.53 + (index % 2) * 0.04, z],
        scale: [1, 0.72, 1],
      },
    );
  }
  return planter;
}

function addGrassCluster(parent, name, position, scale = 1) {
  const cluster = createGroup(parent, name, { role: "ornamental-grass" });
  cluster.position.set(...position);
  for (let index = 0; index < 7; index += 1) {
    const angle = (index / 7) * Math.PI * 2;
    const material =
      index % 3 === 0 ? materials.foliageLight : materials.sage;
    addMesh(
      cluster,
      `${name}_Blade_${String(index + 1).padStart(2, "0")}`,
      new ConeGeometry(0.045, 0.72 + (index % 2) * 0.16, 7),
      material,
      {
        position: [
          Math.cos(angle) * 0.09,
          (0.36 + (index % 2) * 0.08) * scale,
          Math.sin(angle) * 0.09,
        ],
        rotation: [
          Math.cos(angle) * 0.15,
          angle,
          Math.sin(angle) * 0.18,
        ],
        scale: [scale, scale, scale],
      },
    );
  }
  return cluster;
}

function addBoulder(parent, name, position, scale) {
  return addMesh(
    parent,
    name,
    new IcosahedronGeometry(0.5, 1),
    materials.travertine,
    {
      position,
      rotation: [0.17, 0.42, -0.08],
      scale,
    },
  );
}

function addOliveTree(parent, name, position) {
  const tree = createGroup(parent, name, {
    role: "landmark",
  });
  tree.position.set(...position);
  addCylinder(
    tree,
    "OliveTree_StoneRing",
    0.72,
    0.76,
    0.22,
    [0, 0.11, 0],
    materials.travertine,
  );
  addCylinder(
    tree,
    "OliveTree_Trunk",
    0.13,
    0.22,
    2.05,
    [0, 1.02, 0],
    materials.oak,
  );
  [
    [-0.13, 1.7, 0.04, 0.12, 0, 0.48],
    [0.16, 1.83, -0.04, -0.18, 0.06, -0.42],
    [0.02, 1.92, 0.1, 0.38, 0.03, 0.05],
  ].forEach(([x, y, z, rx, ry, rz], index) => {
    addCylinder(
      tree,
      `OliveTree_Branch_${index + 1}`,
      0.055,
      0.09,
      1.0,
      [x, y, z],
      materials.oak,
      { rotation: [rx, ry, rz] },
    );
  });
  [
    [-0.34, 2.0, 0.05, 0.62],
    [0.3, 2.18, -0.08, 0.7],
    [0.02, 2.45, 0.12, 0.58],
    [0.52, 2.06, 0.18, 0.48],
    [-0.5, 2.32, -0.12, 0.46],
  ].forEach(([x, y, z, scale], index) => {
    addMesh(
      tree,
      `OliveTree_Canopy_${String(index + 1).padStart(2, "0")}`,
      new SphereGeometry(0.72, 16, 10),
      index % 2 ? materials.sage : materials.olive,
      {
        position: [x, y, z],
        scale: [scale * 1.45, scale, scale],
      },
    );
  });
  return tree;
}

function addPottedPlant(parent, name, position, scale = 1) {
  const plant = createGroup(parent, name, { role: "interior-plant" });
  plant.position.set(...position);
  plant.scale.setScalar(scale);
  addCylinder(
    plant,
    `${name}_Pot`,
    0.3,
    0.22,
    0.46,
    [0, 0.23, 0],
    materials.terracotta,
  );
  addCylinder(
    plant,
    `${name}_Soil`,
    0.26,
    0.26,
    0.035,
    [0, 0.46, 0],
    materials.soil,
  );
  for (let index = 0; index < 8; index += 1) {
    const angle = (index / 8) * Math.PI * 2;
    const radius = 0.12 + (index % 2) * 0.07;
    addCylinder(
      plant,
      `${name}_Stem_${String(index + 1).padStart(2, "0")}`,
      0.018,
      0.024,
      0.72 + (index % 3) * 0.12,
      [
        Math.cos(angle) * radius * 0.4,
        0.79 + (index % 3) * 0.06,
        Math.sin(angle) * radius * 0.4,
      ],
      materials.olive,
      { rotation: [Math.cos(angle) * 0.18, angle, Math.sin(angle) * 0.2] },
    );
    addMesh(
      plant,
      `${name}_Leaf_${String(index + 1).padStart(2, "0")}`,
      new SphereGeometry(0.2, 12, 8),
      index % 2 ? materials.olive : materials.foliageLight,
      {
        position: [
          Math.cos(angle) * radius,
          1.13 + (index % 3) * 0.08,
          Math.sin(angle) * radius,
        ],
        rotation: [0, angle, 0],
        scale: [1.65, 0.34, 0.72],
      },
    );
  }
  return plant;
}

function addOutdoorLounger(parent, name, position, rotation = 0) {
  const lounger = createGroup(parent, name, { role: "outdoor-furniture" });
  lounger.position.set(...position);
  lounger.rotation.y = rotation;
  addBox(
    lounger,
    `${name}_Frame`,
    [0.9, 0.12, 2.25],
    [0, 0.24, 0],
    materials.deck,
    { radius: 0.04, segments: 4 },
  );
  addBox(
    lounger,
    `${name}_Cushion`,
    [0.8, 0.16, 1.45],
    [0, 0.37, 0.32],
    materials.fabric,
    { radius: 0.075, segments: 5 },
  );
  addBox(
    lounger,
    `${name}_Backrest`,
    [0.8, 0.18, 0.9],
    [0, 0.68, -0.73],
    materials.fabricDark,
    {
      rotation: [0.5, 0, 0],
      radius: 0.075,
      segments: 5,
    },
  );
  return lounger;
}

function addSofa(parent) {
  const sofa = createGroup(parent, "Living_Sofa", { role: "furniture" });
  sofa.position.set(-2.05, 0.24, -0.92);
  sofa.rotation.y = -0.08;
  addBox(sofa, "Sofa_Base", [2.48, 0.28, 0.92], [0, 0, 0], materials.oak, {
    radius: 0.07,
    segments: 5,
  });
  addBox(
    sofa,
    "Sofa_Seat_Left",
    [1.08, 0.18, 0.72],
    [-0.58, 0.25, 0.03],
    materials.fabric,
    { radius: 0.08, segments: 5 },
  );
  addBox(
    sofa,
    "Sofa_Seat_Right",
    [1.08, 0.18, 0.72],
    [0.58, 0.25, 0.03],
    materials.fabric,
    { radius: 0.08, segments: 5 },
  );
  addBox(
    sofa,
    "Sofa_Back_Left",
    [1.08, 0.68, 0.18],
    [-0.58, 0.56, -0.38],
    materials.fabricDark,
    { rotation: [-0.1, 0, 0], radius: 0.08, segments: 5 },
  );
  addBox(
    sofa,
    "Sofa_Back_Right",
    [1.08, 0.68, 0.18],
    [0.58, 0.56, -0.38],
    materials.fabricDark,
    { rotation: [-0.1, 0, 0], radius: 0.08, segments: 5 },
  );
  addBox(
    sofa,
    "Sofa_Arm_Left",
    [0.18, 0.48, 0.86],
    [-1.18, 0.27, 0],
    materials.fabricDark,
    { radius: 0.07, segments: 4 },
  );
  addBox(
    sofa,
    "Sofa_Arm_Right",
    [0.18, 0.48, 0.86],
    [1.18, 0.27, 0],
    materials.fabricDark,
    { radius: 0.07, segments: 4 },
  );
  addBox(
    sofa,
    "Sofa_ThrowPillow",
    [0.42, 0.42, 0.13],
    [0.72, 0.62, -0.22],
    materials.terracotta,
    { rotation: [-0.05, 0.12, -0.12], radius: 0.1, segments: 5 },
  );
  [-0.95, 0.95].forEach((x, index) => {
    addCylinder(
      sofa,
      `Sofa_Foot_${index + 1}`,
      0.035,
      0.035,
      0.18,
      [x, -0.2, 0],
      materials.bronze,
    );
  });
  return sofa;
}

function addDiningSetting(parent) {
  const dining = createGroup(parent, "Dining_Setting", { role: "furniture" });
  dining.position.set(2.0, 0, -0.45);
  addCylinder(
    dining,
    "Dining_Table_Top",
    0.86,
    0.86,
    0.09,
    [0, 0.78, 0],
    materials.travertineLight,
  );
  addCylinder(
    dining,
    "Dining_Table_Base",
    0.19,
    0.3,
    0.72,
    [0, 0.38, 0],
    materials.bronzeWarm,
  );
  addCylinder(
    dining,
    "Dining_CentreVase",
    0.12,
    0.09,
    0.34,
    [0, 1.0, 0],
    materials.ceramic,
  );
  addMesh(
    dining,
    "Dining_CentreBranch",
    new SphereGeometry(0.2, 12, 8),
    materials.foliageLight,
    {
      position: [0.08, 1.25, 0],
      scale: [0.85, 0.25, 0.42],
      rotation: [0, 0.5, -0.18],
    },
  );

  [
    [-1.1, 0, 0],
    [1.1, 0, Math.PI],
    [0, -1.1, Math.PI / 2],
    [0, 1.1, -Math.PI / 2],
  ].forEach(([x, z, rotation], index) => {
    const chair = createGroup(
      dining,
      `Dining_Chair_${String(index + 1).padStart(2, "0")}`,
      { role: "furniture" },
    );
    chair.position.set(x, 0, z);
    chair.rotation.y = rotation;
    const chairName = `Dining_Chair_${String(index + 1).padStart(2, "0")}`;
    addBox(
      chair,
      `${chairName}_Seat`,
      [0.48, 0.1, 0.48],
      [0, 0.48, 0],
      materials.fabric,
      { radius: 0.04, segments: 4 },
    );
    addBox(
      chair,
      `${chairName}_Back`,
      [0.48, 0.56, 0.09],
      [0, 0.74, -0.21],
      materials.fabricDark,
      { radius: 0.04, segments: 4 },
    );
    [-0.19, 0.19].forEach((legX) => {
      [-0.17, 0.17].forEach((legZ) => {
        addCylinder(
          chair,
          `${chairName}_Leg_${legX}_${legZ}`,
          0.025,
          0.025,
          0.45,
          [legX, 0.23, legZ],
          materials.charcoal,
        );
      });
    });
  });
  return dining;
}

function addKitchen(parent) {
  const kitchen = createGroup(parent, "Kitchen", { role: "interior-zone" });
  addBox(
    kitchen,
    "Kitchen_BackCabinet",
    [3.42, 1.82, 0.48],
    [1.45, 1.02, -2.75],
    materials.oak,
    { radius: 0.055, segments: 4 },
  );
  addBox(
    kitchen,
    "Kitchen_BackCounter",
    [3.58, 0.09, 0.62],
    [1.45, 0.92, -2.48],
    materials.travertineLight,
    { radius: 0.035, segments: 4 },
  );
  for (let index = 0; index < 5; index += 1) {
    addBox(
      kitchen,
      `Kitchen_CabinetFront_${String(index + 1).padStart(2, "0")}`,
      [0.6, 0.72, 0.035],
      [-0.01 + index * 0.72, 0.55, -2.49],
      index === 2 ? materials.stoneDark : materials.oakLight,
      { radius: 0.016, segments: 3 },
    );
    if (index !== 2) {
      addBox(
        kitchen,
        `Kitchen_CabinetHandle_${String(index + 1).padStart(2, "0")}`,
        [0.22, 0.025, 0.04],
        [-0.01 + index * 0.72, 0.58, -2.455],
        materials.bronzeWarm,
        { radius: 0.008, segments: 3 },
      );
    }
  }
  addBox(
    kitchen,
    "Kitchen_Backsplash",
    [3.5, 0.62, 0.035],
    [1.45, 1.34, -2.48],
    materials.travertine,
    { radius: 0.012, segments: 2 },
  );
  addBox(
    kitchen,
    "Kitchen_Island",
    [2.45, 0.76, 0.86],
    [1.2, 0.44, -1.55],
    materials.oak,
    { radius: 0.06, segments: 4 },
  );
  addBox(
    kitchen,
    "Kitchen_IslandTop",
    [2.6, 0.09, 1.0],
    [1.2, 0.86, -1.55],
    materials.travertineLight,
    { radius: 0.04, segments: 4 },
  );
  addBox(
    kitchen,
    "Kitchen_Cooktop",
    [0.8, 0.025, 0.54],
    [1.58, 0.925, -1.55],
    materials.stoneDark,
    { radius: 0.02, segments: 4 },
  );
  [-0.22, 0.22].forEach((x, index) => {
    addMesh(
      kitchen,
      `Kitchen_CooktopRing_${index + 1}`,
      new TorusGeometry(0.13, 0.012, 8, 28),
      materials.bronze,
      {
        position: [1.58 + x, 0.942, -1.55],
        rotation: [-Math.PI / 2, 0, 0],
      },
    );
  });
  addBox(
    kitchen,
    "Kitchen_Sink",
    [0.62, 0.035, 0.42],
    [0.72, 0.93, -1.55],
    materials.charcoal,
    { radius: 0.04, segments: 4 },
  );
  addMesh(
    kitchen,
    "Kitchen_Faucet",
    new TorusGeometry(0.17, 0.018, 8, 24, Math.PI),
    materials.bronzeWarm,
    {
      position: [0.72, 1.13, -1.78],
      rotation: [0, Math.PI / 2, 0],
    },
  );
  [-0.7, 0, 0.7].forEach((x, index) => {
    addCylinder(
      kitchen,
      `Kitchen_Pendant_${index + 1}`,
      0.13,
      0.22,
      0.25,
      [0.5 + x, 2.35, -1.55],
      materials.warmLight,
    );
    addCylinder(
      kitchen,
      `Kitchen_Pendant_Cord_${index + 1}`,
      0.012,
      0.012,
      0.62,
      [0.5 + x, 2.68, -1.55],
      materials.charcoal,
    );
  });
  [-0.72, 0, 0.72].forEach((x, index) => {
    const stool = createGroup(
      kitchen,
      `Kitchen_Stool_${String(index + 1).padStart(2, "0")}`,
      { role: "furniture" },
    );
    stool.position.set(0.5 + x, 0, -0.88);
    addCylinder(
      stool,
      `Kitchen_Stool_Seat_${index + 1}`,
      0.22,
      0.22,
      0.1,
      [0, 0.67, 0],
      materials.fabricDark,
    );
    addCylinder(
      stool,
      `Kitchen_Stool_Base_${index + 1}`,
      0.13,
      0.18,
      0.62,
      [0, 0.34, 0],
      materials.bronze,
    );
  });
  return kitchen;
}

function addBedroom(parent) {
  const bedroom = createGroup(parent, "Primary_Bedroom", {
    role: "interior-zone",
  });
  bedroom.position.set(0.85, 3.18, -0.55);
  addBox(
    bedroom,
    "Bed_Platform",
    [2.45, 0.28, 2.25],
    [0, 0.22, -0.24],
    materials.oak,
    { radius: 0.075, segments: 5 },
  );
  addBox(
    bedroom,
    "Bed_Mattress",
    [2.3, 0.24, 2.08],
    [0, 0.47, -0.16],
    materials.fabric,
    { radius: 0.1, segments: 5 },
  );
  addBox(
    bedroom,
    "Bed_Headboard",
    [2.55, 0.9, 0.16],
    [0, 0.83, -1.22],
    materials.fabricDark,
    { radius: 0.08, segments: 5 },
  );
  addBox(
    bedroom,
    "Bed_Duvet",
    [2.18, 0.16, 1.32],
    [0, 0.66, 0.18],
    materials.plaster,
    { radius: 0.12, segments: 6 },
  );
  [-0.55, 0.55].forEach((x, index) => {
    addBox(
      bedroom,
      `Bed_Pillow_${index + 1}`,
      [0.82, 0.16, 0.48],
      [x, 0.66, -0.55],
      materials.plaster,
      {
        rotation: [0.04, x * 0.035, 0],
        radius: 0.11,
        segments: 6,
      },
    );
  });
  [-1.55, 1.55].forEach((x, index) => {
    addCylinder(
      bedroom,
      `Bedside_Table_${index + 1}`,
      0.34,
      0.34,
      0.42,
      [x, 0.28, -0.5],
      materials.travertine,
    );
    addCylinder(
      bedroom,
      `Bedside_LampBase_${index + 1}`,
      0.09,
      0.14,
      0.26,
      [x, 0.62, -0.5],
      materials.bronzeWarm,
    );
    addCylinder(
      bedroom,
      `Bedside_LampShade_${index + 1}`,
      0.16,
      0.23,
      0.28,
      [x, 0.88, -0.5],
      materials.warmLight,
    );
  });
  addMesh(
    bedroom,
    "Bedroom_Rug",
    new PlaneGeometry(3.25, 2.8),
    materials.fabricDark,
    {
      position: [0, 0.15, -0.02],
      rotation: [-Math.PI / 2, 0, 0],
      receiveShadow: true,
    },
  );
  addBox(
    bedroom,
    "Bedroom_ArtFrame",
    [1.55, 0.92, 0.06],
    [0, 1.72, -1.35],
    materials.bronze,
    { radius: 0.025, segments: 4 },
  );
  addBox(
    bedroom,
    "Bedroom_Artwork",
    [1.39, 0.76, 0.035],
    [0, 1.72, -1.31],
    materials.terracotta,
    { radius: 0.018, segments: 3 },
  );
  addPottedPlant(bedroom, "Bedroom_Plant", [2.02, 0.14, -1.05], 0.72);
  return bedroom;
}

function addResident(
  parent,
  name,
  position,
  rotation,
  clothingMaterial,
  pose = "standing",
) {
  const resident = createGroup(parent, name, {
    role: "adult-resident",
    animatable: true,
    proportions: "adult-1-to-8",
  });
  resident.position.set(...position);
  resident.rotation.y = rotation;

  const seated = pose === "seated";
  const bodyY = seated ? 0.9 : 1.08;
  addMesh(
    resident,
    `${name}_Torso`,
    new CylinderGeometry(0.16, 0.22, 0.7, 12, 1, false),
    clothingMaterial,
    {
      position: [0, bodyY, 0],
      scale: [0.94, 1, 0.72],
    },
  );
  addMesh(
    resident,
    `${name}_Head`,
    new IcosahedronGeometry(0.115, 2),
    materials.residentStone,
    {
      position: [0, bodyY + 0.49, 0],
      scale: [0.92, 1.08, 0.92],
    },
  );

  [-1, 1].forEach((side) => {
    addCylinder(
      resident,
      `${name}_Arm_${side < 0 ? "Left" : "Right"}`,
      0.028,
      0.04,
      0.57,
      [side * 0.205, bodyY - 0.04, 0.02],
      clothingMaterial,
      { rotation: [0.08, 0, side * 0.13] },
    );
    addCylinder(
      resident,
      `${name}_Leg_${side < 0 ? "Left" : "Right"}`,
      0.035,
      0.047,
      0.72,
      [side * 0.085, seated ? 0.42 : 0.38, seated ? 0.2 : 0],
      materials.residentInk,
      {
        rotation: seated ? [Math.PI / 2.75, 0, 0] : [0, 0, side * 0.025],
      },
    );
  });
  return resident;
}

function buildVillaScene() {
  const scene = new Scene();
  scene.name = "InsightVillaScene";
  scene.userData = {
    title: "Insight Villa",
    provenance: "Original parametric model generated in-repository",
    unit: "metre",
    coordinateSystem: "Y-up",
  };

  const root = createGroup(scene, "InsightVilla_Root", {
    role: "scroll-journey-world",
  });

  const site = createGroup(root, "Site", { role: "landscape" });
  addBox(
    site,
    "Site_Plinth",
    [18, 0.36, 14],
    [0, -0.24, 0],
    materials.ground,
    { radius: 0.18, segments: 5 },
  );
  addBox(
    site,
    "Arrival_Path",
    [2.35, 0.08, 6.8],
    [-4.7, 0, 2.18],
    materials.concrete,
    { rotation: [0, -0.2, 0], radius: 0.04, segments: 4 },
  );
  for (let index = 0; index < 7; index += 1) {
    const progress = index / 6;
    addBox(
      site,
      `Arrival_Paver_${String(index + 1).padStart(2, "0")}`,
      [1.75, 0.075, 0.62],
      [
        -5.35 + progress * 1.8,
        0.075,
        6.72 - progress * 3.12,
      ],
      index % 2 ? materials.travertine : materials.travertineLight,
      {
        rotation: [0, -0.22 + progress * 0.22, 0],
        radius: 0.045,
        segments: 4,
      },
    );
  }

  const pool = createGroup(site, "Pool", { role: "water-feature" });
  addBox(
    pool,
    "Pool_Basin",
    [6.25, 0.38, 3.15],
    [1.45, -0.02, 5.0],
    materials.waterEdge,
    { radius: 0.16, segments: 6 },
  );
  addBox(
    pool,
    "Pool_WaterSurface",
    [6.0, 0.06, 2.88],
    [1.45, 0.19, 5.0],
    materials.water,
    { receiveShadow: false, radius: 0.13, segments: 6 },
  );
  addBox(
    pool,
    "Pool_Coping_North",
    [6.5, 0.12, 0.22],
    [1.45, 0.23, 3.43],
    materials.travertineLight,
    { radius: 0.045, segments: 4 },
  );
  addBox(
    pool,
    "Pool_Coping_South",
    [6.5, 0.12, 0.22],
    [1.45, 0.23, 6.57],
    materials.travertineLight,
    { radius: 0.045, segments: 4 },
  );
  addBox(
    pool,
    "Pool_Coping_West",
    [0.22, 0.12, 3.25],
    [-1.72, 0.23, 5.0],
    materials.travertineLight,
    { radius: 0.045, segments: 4 },
  );
  addBox(
    pool,
    "Pool_Coping_East",
    [0.22, 0.12, 3.25],
    [4.62, 0.23, 5.0],
    materials.travertineLight,
    { radius: 0.045, segments: 4 },
  );
  addBox(
    pool,
    "Pool_SunShelf",
    [1.8, 0.18, 2.28],
    [3.55, 0.12, 5.0],
    materials.travertine,
    { radius: 0.11, segments: 5 },
  );
  for (let index = 0; index < 3; index += 1) {
    addBox(
      pool,
      `Pool_SubmergedStep_${index + 1}`,
      [1.15 - index * 0.14, 0.16, 0.42],
      [3.65, 0.26 - index * 0.1, 4.25 + index * 0.32],
      materials.travertineLight,
      { radius: 0.045, segments: 4 },
    );
  }
  [-1.3, 0.15, 1.6].forEach((x, index) => {
    addBox(
      pool,
      `Pool_SubmergedLight_${index + 1}`,
      [0.34, 0.08, 0.06],
      [x, 0.02, 3.48],
      materials.waterLight,
      { radius: 0.025, segments: 4, castShadow: false },
    );
  });

  const poolDeck = createGroup(site, "Pool_Deck", {
    role: "outdoor-living",
  });
  addBox(
    poolDeck,
    "Pool_Deck_Base",
    [2.05, 0.13, 5.2],
    [5.8, 0.08, 4.42],
    materials.stoneDark,
    { radius: 0.065, segments: 4 },
  );
  for (let index = 0; index < 15; index += 1) {
    addBox(
      poolDeck,
      `Pool_Deck_Slat_${String(index + 1).padStart(2, "0")}`,
      [1.82, 0.055, 0.24],
      [5.8, 0.18, 2.76 + index * 0.235],
      materials.deck,
      { radius: 0.025, segments: 3 },
    );
  }
  addOutdoorLounger(poolDeck, "Pool_Lounger_01", [5.8, 0.18, 3.62], 0);
  addOutdoorLounger(poolDeck, "Pool_Lounger_02", [5.8, 0.18, 5.7], Math.PI);
  addCylinder(
    poolDeck,
    "Pool_SideTable",
    0.28,
    0.32,
    0.46,
    [6.6, 0.42, 4.66],
    materials.ceramic,
  );

  addPlanter(site, "Planter_West", [-7.0, 0, -2.3], 1.6, 4.6);
  addPlanter(site, "Planter_East", [6.9, 0, 0.2], 1.45, 5.4);
  addPlanter(site, "Planter_Pool", [7.4, 0, 5.2], 1.25, 2.75);
  addOliveTree(site, "OliveTree_Courtyard", [-5.95, 0, -1.55]);
  addOliveTree(site, "OliveTree_East", [6.55, 0, -2.6]);
  [
    [-7.55, 0.04, 3.7, 1.05],
    [6.0, 0.04, 3.25, 0.9],
    [7.45, 0.04, 1.35, 1.15],
    [-7.15, 0.04, -4.65, 0.82],
  ].forEach(([x, y, z, scale], index) => {
    addGrassCluster(
      site,
      `Exterior_Grass_${String(index + 1).padStart(2, "0")}`,
      [x, y, z],
      scale,
    );
  });
  addBoulder(site, "Landscape_Boulder_01", [7.2, 0.14, 4.8], [1.1, 0.55, 0.82]);
  addBoulder(site, "Landscape_Boulder_02", [-7.45, 0.11, -0.25], [0.78, 0.42, 0.62]);

  const architecture = createGroup(root, "Villa_Architecture", {
    role: "architecture",
  });

  const lowerFloor = createGroup(architecture, "LowerFloor", {
    role: "architectural-floor",
    level: 0,
  });
  addBox(
    lowerFloor,
    "LowerFloor_Slab",
    [10.8, 0.24, 7.15],
    [0, 0.12, -0.35],
    materials.travertineLight,
    { radius: 0.07, segments: 4 },
  );
  addBox(
    lowerFloor,
    "LowerFloor_BackWall",
    [10.8, 2.78, 0.28],
    [0, 1.5, -3.8],
    materials.plaster,
    { radius: 0.055, segments: 4 },
  );
  addBox(
    lowerFloor,
    "LowerFloor_WestWall",
    [1.18, 2.78, 7.15],
    [-4.82, 1.5, -0.35],
    materials.travertine,
    { radius: 0.07, segments: 4 },
  );
  addBox(
    lowerFloor,
    "LowerFloor_EastWall",
    [1.18, 2.78, 7.15],
    [4.82, 1.5, -0.35],
    materials.travertine,
    { radius: 0.07, segments: 4 },
  );
  addBox(
    lowerFloor,
    "LowerFloor_Core",
    [1.12, 2.78, 2.5],
    [-3.45, 1.5, -2.4],
    materials.travertine,
    { radius: 0.055, segments: 4 },
  );
  addBox(
    lowerFloor,
    "LowerFloor_Ceiling",
    [10.95, 0.26, 7.32],
    [0, 2.98, -0.35],
    materials.travertineLight,
    { radius: 0.08, segments: 4 },
  );
  addBox(
    lowerFloor,
    "LowerFloor_SoffitShadow",
    [10.4, 0.055, 6.9],
    [0, 2.82, -0.3],
    materials.stoneDark,
    { radius: 0.018, segments: 3 },
  );
  [-4.82, 4.82].forEach((x, wallIndex) => {
    [0.62, 1.24, 1.86, 2.48].forEach((y, courseIndex) => {
      addBox(
        lowerFloor,
        `LowerFloor_StoneReveal_${wallIndex === 0 ? "West" : "East"}_${courseIndex + 1}`,
        [1.08, 0.028, 0.045],
        [x, y, 3.22],
        materials.stoneDark,
        { radius: 0.006, segments: 2 },
      );
    });
  });

  const frontFacade = createGroup(lowerFloor, "LowerFloor_Facade", {
    role: "glazed-facade",
  });
  addBox(
    frontFacade,
    "Facade_Header",
    [8.65, 0.12, 0.18],
    [0, 2.82, 3.2],
    materials.bronze,
  );
  addBox(
    frontFacade,
    "Facade_Sill",
    [8.65, 0.09, 0.18],
    [0, 0.2, 3.2],
    materials.bronze,
  );
  [-4.25, -2.55, 2.55, 4.25].forEach((x, index) => {
    addBox(
      frontFacade,
      `Facade_Mullion_${String(index + 1).padStart(2, "0")}`,
      [0.065, 2.68, 0.16],
      [x, 1.52, 3.2],
      materials.bronze,
    );
  });

  const cameraPortal = createGroup(lowerFloor, "Camera_Entry_Portal", {
    role: "living-facade-opening",
    clearWidth: 4.7,
    clearHeight: 2.68,
  });
  addBox(
    cameraPortal,
    "Entry_Portal_LeftJamb",
    [0.28, 2.78, 0.36],
    [-2.52, 1.5, 3.18],
    materials.travertineLight,
    { radius: 0.035, segments: 4 },
  );
  addBox(
    cameraPortal,
    "Entry_Portal_RightJamb",
    [0.28, 2.78, 0.36],
    [2.52, 1.5, 3.18],
    materials.travertineLight,
    { radius: 0.035, segments: 4 },
  );
  addBox(
    cameraPortal,
    "Entry_Portal_Header",
    [5.32, 0.3, 0.48],
    [0, 2.94, 3.12],
    materials.travertineLight,
    { radius: 0.055, segments: 4 },
  );
  addBox(
    cameraPortal,
    "Entry_Portal_Threshold",
    [5.18, 0.09, 1.05],
    [0, 0.24, 2.9],
    materials.travertineLight,
    { radius: 0.045, segments: 4 },
  );
  [-1.55, 0, 1.55].forEach((x, index) => {
    addBox(
      cameraPortal,
      `Entry_Portal_Downlight_${index + 1}`,
      [0.28, 0.045, 0.12],
      [x, 2.76, 2.94],
      materials.warmLight,
      { radius: 0.025, segments: 4, castShadow: false },
    );
  });

  const doorLeft = createGroup(lowerFloor, "Door_Sliding_Left", {
    role: "sliding-door",
    animatable: true,
    axis: "x",
    openOffset: -2.9,
  });
  doorLeft.position.set(-1.2, 1.52, 3.17);
  addWindow(doorLeft, "Door_Sliding_Left_Panel", 2.3, 2.58, [0, 0, 0]);

  const doorRight = createGroup(lowerFloor, "Door_Sliding_Right", {
    role: "sliding-door",
    animatable: true,
    axis: "x",
    openOffset: 2.9,
  });
  doorRight.position.set(1.2, 1.52, 3.17);
  addWindow(doorRight, "Door_Sliding_Right_Panel", 2.3, 2.58, [0, 0, 0]);

  addWindow(
    frontFacade,
    "Facade_Window_East",
    1.45,
    2.58,
    [3.58, 1.52, 3.17],
  );

  const primaryEntry = createGroup(lowerFloor, "Primary_Entry_Corridor", {
    role: "primary-camera-entry",
    clearWidth: 1.62,
    clearHeight: 2.58,
    approachAxis: "-z",
    cameraTarget: [-3.44, 1.5, 1.65],
  });
  addBox(
    primaryEntry,
    "Primary_Entry_Floor",
    [1.94, 0.1, 1.84],
    [-3.4, 0.27, 2.43],
    materials.travertineLight,
    { radius: 0.035, segments: 4 },
  );
  addBox(
    primaryEntry,
    "Primary_Entry_RightReturn",
    [0.18, 2.68, 1.74],
    [-2.48, 1.54, 2.43],
    materials.travertine,
    { radius: 0.035, segments: 4 },
  );
  addBox(
    primaryEntry,
    "Primary_Entry_OakLining",
    [0.055, 2.46, 1.48],
    [-4.205, 1.51, 2.45],
    materials.oak,
    { radius: 0.018, segments: 3 },
  );
  for (let index = 0; index < 6; index += 1) {
    addBox(
      primaryEntry,
      `Primary_Entry_LiningReveal_${String(index + 1).padStart(2, "0")}`,
      [0.018, 2.32, 0.025],
      [-4.168, 1.51, 1.86 + index * 0.23],
      materials.bronzeWarm,
      { radius: 0.005, segments: 2 },
    );
  }
  addBox(
    primaryEntry,
    "Primary_Entry_DoorJamb_Left",
    [0.16, 2.68, 0.28],
    [-4.25, 1.55, 1.72],
    materials.stoneDark,
    { radius: 0.025, segments: 3 },
  );
  addBox(
    primaryEntry,
    "Primary_Entry_DoorJamb_Right",
    [0.16, 2.68, 0.28],
    [-2.55, 1.55, 1.72],
    materials.stoneDark,
    { radius: 0.025, segments: 3 },
  );
  addBox(
    primaryEntry,
    "Primary_Entry_DoorHeader",
    [1.86, 0.17, 0.28],
    [-3.4, 2.85, 1.72],
    materials.stoneDark,
    { radius: 0.03, segments: 3 },
  );
  addBox(
    primaryEntry,
    "Primary_Entry_HouseNumber",
    [0.22, 0.08, 0.035],
    [-2.375, 1.7, 2.62],
    materials.bronzeWarm,
    { radius: 0.014, segments: 3, rotation: [0, Math.PI / 2, 0] },
  );

  const entryDoor = createGroup(lowerFloor, "Door_Entry_Pivot", {
    role: "pivot-door",
    animatable: true,
    axis: "y",
    openAngleRadians: -1.35,
    clearWidth: 1.62,
    clearHeight: 2.58,
  });
  entryDoor.position.set(-4.25, 1.53, 1.72);
  addBox(
    entryDoor,
    "Door_Entry_Leaf",
    [1.62, 2.58, 0.14],
    [0.81, 0, 0],
    materials.oak,
    { radius: 0.045, segments: 4 },
  );
  for (let index = 0; index < 5; index += 1) {
    addBox(
      entryDoor,
      `Door_Entry_Flute_${String(index + 1).padStart(2, "0")}`,
      [0.018, 2.3, 0.022],
      [0.29 + index * 0.25, 0, 0.078],
      materials.oakLight,
      { radius: 0.006, segments: 2 },
    );
  }
  addBox(
    entryDoor,
    "Door_Entry_Handle",
    [0.055, 0.72, 0.08],
    [1.42, 0, 0.12],
    materials.bronzeWarm,
    { radius: 0.018, segments: 3 },
  );
  addBox(
    lowerFloor,
    "Entry_Door_Canopy",
    [2.1, 0.16, 1.88],
    [-3.4, 2.94, 2.42],
    materials.stoneDark,
    { radius: 0.045, segments: 4 },
  );
  [
    [-3.75, 2.845, 2.15],
    [-3.05, 2.845, 2.15],
    [-3.75, 2.845, 2.72],
    [-3.05, 2.845, 2.72],
  ].forEach(([x, y, z], index) => {
    addBox(
      primaryEntry,
      `Primary_Entry_Downlight_${String(index + 1).padStart(2, "0")}`,
      [0.18, 0.035, 0.18],
      [x, y, z],
      materials.warmLight,
      { radius: 0.03, segments: 4, castShadow: false },
    );
  });

  const lowerInterior = createGroup(lowerFloor, "LowerFloor_Interior", {
    role: "interior",
  });
  const livingRoom = createGroup(lowerInterior, "Living_Room", {
    role: "interior-zone",
  });
  addSofa(livingRoom);
  addCylinder(
    livingRoom,
    "Living_CoffeeTable",
    0.72,
    0.72,
    0.11,
    [-0.92, 0.3, 0.42],
    materials.travertine,
  );
  addMesh(
    livingRoom,
    "Living_Rug",
    new PlaneGeometry(3.65, 2.6),
    materials.fabricDark,
    {
      position: [-1.05, 0.255, -0.28],
      rotation: [-Math.PI / 2, 0, 0],
      receiveShadow: true,
    },
  );
  addBox(
    livingRoom,
    "Living_MediaConsole",
    [2.7, 0.42, 0.48],
    [-1.75, 0.47, -3.46],
    materials.oak,
    { radius: 0.055, segments: 4 },
  );
  addBox(
    livingRoom,
    "Living_ArtFrame",
    [2.35, 1.25, 0.07],
    [-1.75, 1.62, -3.53],
    materials.bronze,
    { radius: 0.025, segments: 4 },
  );
  addBox(
    livingRoom,
    "Living_Artwork",
    [2.16, 1.06, 0.035],
    [-1.75, 1.62, -3.47],
    materials.terracotta,
    { radius: 0.018, segments: 3 },
  );
  addCylinder(
    livingRoom,
    "Living_FloorLamp_Base",
    0.2,
    0.24,
    0.08,
    [-3.76, 0.3, -0.2],
    materials.bronze,
  );
  addCylinder(
    livingRoom,
    "Living_FloorLamp_Stem",
    0.024,
    0.024,
    1.65,
    [-3.76, 1.13, -0.2],
    materials.bronze,
  );
  addCylinder(
    livingRoom,
    "Living_FloorLamp_Shade",
    0.24,
    0.38,
    0.42,
    [-3.76, 1.98, -0.2],
    materials.warmLight,
  );
  addPottedPlant(livingRoom, "Living_Plant", [-4.05, 0.25, -2.72], 0.9);
  addDiningSetting(lowerInterior);
  addKitchen(lowerInterior);

  const stair = createGroup(lowerInterior, "Stair", {
    role: "circulation",
  });
  stair.position.set(-3.15, 0.22, -1.72);
  for (let index = 0; index < 9; index += 1) {
    addBox(
      stair,
      `Stair_Tread_${String(index + 1).padStart(2, "0")}`,
      [1.18, 0.1, 0.44],
      [0, index * 0.29, index * -0.31],
      materials.travertineLight,
    );
  }
  addBox(
    stair,
    "Stair_Balustrade",
    [0.05, 2.35, 3.5],
    [0.58, 1.28, -1.25],
    materials.glass,
    { rotation: [-0.71, 0, 0] },
  );

  const upperFloor = createGroup(architecture, "UpperFloor", {
    role: "architectural-floor",
    animatable: true,
    level: 1,
    revealOffset: [0.45, 1.25, -0.2],
  });
  addBox(
    upperFloor,
    "UpperFloor_Slab",
    [8.9, 0.24, 5.75],
    [0.45, 3.18, -0.72],
    materials.travertineLight,
    { radius: 0.07, segments: 4 },
  );
  addBox(
    upperFloor,
    "UpperFloor_BackWall",
    [8.9, 2.52, 0.25],
    [0.45, 4.45, -3.47],
    materials.plaster,
    { radius: 0.05, segments: 4 },
  );
  addBox(
    upperFloor,
    "UpperFloor_WestWall",
    [0.62, 2.52, 5.5],
    [-3.7, 4.45, -0.72],
    materials.travertine,
    { radius: 0.065, segments: 4 },
  );
  addBox(
    upperFloor,
    "UpperFloor_EastWall",
    [0.62, 2.52, 5.5],
    [4.6, 4.45, -0.72],
    materials.travertine,
    { radius: 0.065, segments: 4 },
  );
  addBox(
    upperFloor,
    "UpperFloor_CentralWall",
    [0.26, 2.52, 3.2],
    [0.2, 4.45, -1.9],
    materials.plaster,
    { radius: 0.045, segments: 4 },
  );
  addWindow(
    upperFloor,
    "UpperFloor_Window_West",
    3.62,
    2.12,
    [-1.73, 4.45, 2.05],
  );
  addWindow(
    upperFloor,
    "UpperFloor_Window_East",
    3.62,
    2.12,
    [2.47, 4.45, 2.05],
  );
  addBox(
    upperFloor,
    "UpperFloor_Balcony",
    [9.7, 0.18, 1.65],
    [0.45, 3.25, 2.72],
    materials.travertineLight,
    { radius: 0.065, segments: 4 },
  );
  addBox(
    upperFloor,
    "UpperFloor_BalconySoffit",
    [9.25, 0.055, 1.35],
    [0.45, 3.12, 2.72],
    materials.stoneDark,
    { radius: 0.018, segments: 3 },
  );
  addBox(
    upperFloor,
    "UpperFloor_Balustrade",
    [9.3, 1.0, 0.06],
    [0.45, 3.8, 3.45],
    materials.glass,
    { radius: 0.018, segments: 3 },
  );
  [-4.2, -2.1, 0, 2.1, 4.2].forEach((x, index) => {
    addBox(
      upperFloor,
      `UpperFloor_BalustradePost_${index + 1}`,
      [0.045, 1.0, 0.085],
      [0.45 + x, 3.8, 3.46],
      materials.bronze,
      { radius: 0.012, segments: 3 },
    );
  });
  const balconyPlanter = createGroup(upperFloor, "UpperFloor_Planter", {
    role: "balcony-landscape",
  });
  addBox(
    balconyPlanter,
    "UpperFloor_PlanterBasin",
    [2.2, 0.42, 0.55],
    [-2.38, 3.52, 2.82],
    materials.travertine,
    { radius: 0.06, segments: 4 },
  );
  addBox(
    balconyPlanter,
    "UpperFloor_PlanterSoil",
    [2.02, 0.055, 0.4],
    [-2.38, 3.74, 2.82],
    materials.soil,
    { radius: 0.025, segments: 3 },
  );
  [-3.06, -2.6, -2.14, -1.7].forEach((x, index) => {
    addMesh(
      balconyPlanter,
      `UpperFloor_PlanterLeaf_${index + 1}`,
      new SphereGeometry(0.24, 12, 8),
      index % 2 ? materials.olive : materials.foliageLight,
      {
        position: [x, 3.92 + (index % 2) * 0.08, 2.82],
        scale: [1.2, 0.72, 0.8],
      },
    );
  });
  addOutdoorLounger(
    upperFloor,
    "UpperFloor_Daybed",
    [2.95, 3.33, 2.62],
    Math.PI / 2,
  );
  addBedroom(upperFloor);

  const roofCanopy = createGroup(architecture, "RoofCanopy", {
    role: "roof",
    animatable: true,
    revealOffset: [0, 1.6, 0],
  });
  addBox(
    roofCanopy,
    "Roof_MainSlab",
    [9.45, 0.28, 6.1],
    [0.45, 5.85, -0.62],
    materials.travertineLight,
    { radius: 0.085, segments: 4 },
  );
  [
    [0.45, 6.08, -3.58, 9.2, 0.2],
    [0.45, 6.08, 2.34, 9.2, 0.2],
    [-4.12, 6.08, -0.62, 0.2, 5.75],
    [5.02, 6.08, -0.62, 0.2, 5.75],
  ].forEach(([x, y, z, width, depth], index) => {
    addBox(
      roofCanopy,
      `Roof_Parapet_${index + 1}`,
      [width, 0.34, depth],
      [x, y, z],
      materials.travertine,
      { radius: 0.045, segments: 4 },
    );
  });
  const pergola = createGroup(roofCanopy, "Roof_Pergola", {
    role: "solar-shade",
  });
  pergola.position.set(0.45, 6.13, 1.02);
  [-4.1, 4.1].forEach((x, index) => {
    addBox(
      pergola,
      `Pergola_Rail_${index + 1}`,
      [0.12, 0.16, 3.5],
      [x, 1.32, 0],
      materials.bronze,
      { radius: 0.03, segments: 3 },
    );
  });
  [-4.1, 4.1].forEach((x, xIndex) => {
    [-1.65, 1.65].forEach((z, zIndex) => {
      addBox(
        pergola,
        `Pergola_Post_${xIndex + 1}_${zIndex + 1}`,
        [0.14, 1.35, 0.14],
        [x, 0.66, z],
        materials.bronze,
        { radius: 0.03, segments: 3 },
      );
    });
  });
  for (let index = 0; index < 13; index += 1) {
    addBox(
      pergola,
      `Pergola_Beam_${String(index + 1).padStart(2, "0")}`,
      [0.12, 0.13, 3.5],
      [-3.9 + index * 0.65, 1.39, 0],
      materials.bronze,
      { radius: 0.028, segments: 3 },
    );
  }
  addBox(
    roofCanopy,
    "Roof_LightSlot",
    [5.8, 0.045, 0.12],
    [0.45, 5.67, 1.72],
    materials.warmLight,
    { radius: 0.02, segments: 3, castShadow: false },
  );

  const residents = createGroup(root, "Residents", {
    role: "scale-and-life",
    optional: true,
    canHide: true,
  });
  addResident(
    residents,
    "Resident_Arrival",
    [-5.48, 0.02, 3.15],
    -0.14,
    materials.residentRust,
  );
  addResident(
    residents,
    "Resident_Living",
    [-2.0, 0.26, -0.78],
    0.75,
    materials.residentStone,
    "seated",
  );
  addResident(
    residents,
    "Resident_Terrace",
    [1.55, 3.34, 2.78],
    -0.65,
    materials.residentInk,
  );

  const accents = createGroup(root, "Ambient_Accents", {
    role: "postprocessing-emissive-targets",
  });
  addMesh(
    accents,
    "Living_Pendant_Ring",
    new TorusGeometry(0.34, 0.025, 10, 48),
    materials.warmLight,
    {
      position: [-0.9, 2.5, -0.2],
      rotation: [Math.PI / 2, 0, 0],
    },
  );
  addBox(
    accents,
    "Interior_WarmPlane",
    [3.25, 1.68, 0.04],
    [1.45, 1.35, -3.61],
    materials.warmLight,
    { castShadow: false, receiveShadow: false },
  );

  return scene;
}

async function main() {
  const scene = buildVillaScene();
  const exporter = new GLTFExporter();
  const arrayBuffer = await exporter.parseAsync(scene, {
    binary: true,
    includeCustomExtensions: true,
    onlyVisible: true,
    trs: true,
  });

  await mkdir(dirname(sourcePath), { recursive: true });
  await writeFile(sourcePath, Buffer.from(arrayBuffer));
  console.log(`Generated ${sourcePath}`);
  console.log(`Source size: ${(arrayBuffer.byteLength / 1024).toFixed(1)} KiB`);
}

await main();
