import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  BoxGeometry,
  CapsuleGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  Scene,
  SphereGeometry,
  TorusGeometry,
} from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";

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
  travertine: new MeshStandardMaterial({
    name: "Travertine_Warm",
    color: "#c9b89d",
    roughness: 0.82,
    metalness: 0.01,
  }),
  travertineLight: new MeshStandardMaterial({
    name: "Travertine_Light",
    color: "#e7ddcc",
    roughness: 0.74,
    metalness: 0.01,
  }),
  bronze: new MeshStandardMaterial({
    name: "Bronze_Architectural",
    color: "#54483c",
    roughness: 0.32,
    metalness: 0.72,
  }),
  bronzeWarm: new MeshStandardMaterial({
    name: "Bronze_Warm",
    color: "#8e6747",
    roughness: 0.28,
    metalness: 0.68,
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
  oak: new MeshStandardMaterial({
    name: "Smoked_Oak",
    color: "#574235",
    roughness: 0.68,
    metalness: 0,
  }),
  oakLight: new MeshStandardMaterial({
    name: "Natural_Oak",
    color: "#a77c54",
    roughness: 0.72,
    metalness: 0,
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
  fabric: new MeshStandardMaterial({
    name: "Fabric_Bone",
    color: "#d7cdbd",
    roughness: 1,
    metalness: 0,
  }),
  fabricDark: new MeshStandardMaterial({
    name: "Fabric_Moss",
    color: "#6e7464",
    roughness: 1,
    metalness: 0,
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
  return addMesh(parent, name, new BoxGeometry(...size), material, {
    position,
    ...options,
  });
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
  );
  addBox(
    planter,
    `${name}_Soil`,
    [width - 0.14, 0.055, depth - 0.14],
    [0, 0.4, 0],
    materials.soil,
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

function addOliveTree(parent, position) {
  const tree = createGroup(parent, "OliveTree_Courtyard", {
    role: "landmark",
  });
  tree.position.set(...position);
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

function addSofa(parent) {
  const sofa = createGroup(parent, "Living_Sofa", { role: "furniture" });
  sofa.position.set(-1.55, 0.24, -0.92);
  sofa.rotation.y = -0.08;
  addBox(sofa, "Sofa_Base", [2.48, 0.28, 0.92], [0, 0, 0], materials.oak);
  addBox(
    sofa,
    "Sofa_Seat_Left",
    [1.08, 0.18, 0.72],
    [-0.58, 0.25, 0.03],
    materials.fabric,
  );
  addBox(
    sofa,
    "Sofa_Seat_Right",
    [1.08, 0.18, 0.72],
    [0.58, 0.25, 0.03],
    materials.fabric,
  );
  addBox(
    sofa,
    "Sofa_Back_Left",
    [1.08, 0.68, 0.18],
    [-0.58, 0.56, -0.38],
    materials.fabricDark,
    { rotation: [-0.1, 0, 0] },
  );
  addBox(
    sofa,
    "Sofa_Back_Right",
    [1.08, 0.68, 0.18],
    [0.58, 0.56, -0.38],
    materials.fabricDark,
    { rotation: [-0.1, 0, 0] },
  );
  return sofa;
}

function addDiningSetting(parent) {
  const dining = createGroup(parent, "Dining_Setting", { role: "furniture" });
  dining.position.set(1.65, 0, -0.45);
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
    addBox(chair, "Seat", [0.48, 0.1, 0.48], [0, 0.48, 0], materials.fabric);
    addBox(
      chair,
      "Back",
      [0.48, 0.56, 0.09],
      [0, 0.74, -0.21],
      materials.fabricDark,
    );
    [-0.19, 0.19].forEach((legX) => {
      [-0.17, 0.17].forEach((legZ) => {
        addCylinder(
          chair,
          `Leg_${legX}_${legZ}`,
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
  );
  addBox(
    kitchen,
    "Kitchen_BackCounter",
    [3.58, 0.09, 0.62],
    [1.45, 0.92, -2.48],
    materials.travertineLight,
  );
  addBox(
    kitchen,
    "Kitchen_Island",
    [2.45, 0.76, 0.86],
    [1.2, 0.44, -1.55],
    materials.oak,
  );
  addBox(
    kitchen,
    "Kitchen_IslandTop",
    [2.6, 0.09, 1.0],
    [1.2, 0.86, -1.55],
    materials.travertineLight,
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
  );
  addBox(
    bedroom,
    "Bed_Mattress",
    [2.3, 0.24, 2.08],
    [0, 0.47, -0.16],
    materials.fabric,
  );
  addBox(
    bedroom,
    "Bed_Headboard",
    [2.55, 0.9, 0.16],
    [0, 0.83, -1.22],
    materials.fabricDark,
  );
  [-0.55, 0.55].forEach((x, index) => {
    addBox(
      bedroom,
      `Bed_Pillow_${index + 1}`,
      [0.82, 0.16, 0.48],
      [x, 0.66, -0.55],
      materials.plaster,
      { rotation: [0.04, x * 0.035, 0] },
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
  });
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
  const bodyY = seated ? 0.96 : 1.18;
  addMesh(
    resident,
    `${name}_Torso`,
    new CapsuleGeometry(0.18, 0.54, 6, 12),
    clothingMaterial,
    {
      position: [0, bodyY, 0],
      scale: [0.92, 1, 0.68],
    },
  );
  addMesh(
    resident,
    `${name}_Head`,
    new SphereGeometry(0.15, 16, 12),
    materials.residentStone,
    {
      position: [0, bodyY + 0.58, 0],
      scale: [0.92, 1.08, 0.92],
    },
  );

  [-1, 1].forEach((side) => {
    addCylinder(
      resident,
      `${name}_Arm_${side < 0 ? "Left" : "Right"}`,
      0.045,
      0.055,
      0.58,
      [side * 0.24, bodyY - 0.02, 0.02],
      clothingMaterial,
      { rotation: [0.12, 0, side * 0.18] },
    );
    addCylinder(
      resident,
      `${name}_Leg_${side < 0 ? "Left" : "Right"}`,
      0.055,
      0.065,
      0.78,
      [side * 0.1, seated ? 0.46 : 0.42, seated ? 0.2 : 0],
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
  );
  addBox(
    site,
    "Arrival_Path",
    [3.1, 0.08, 8.2],
    [-5.55, 0, 1.75],
    materials.concrete,
    { rotation: [0, -0.08, 0] },
  );

  const pool = createGroup(site, "Pool", { role: "water-feature" });
  addBox(pool, "Pool_Basin", [8.4, 0.38, 3.15], [0.4, -0.02, 5.0], materials.waterEdge);
  addBox(
    pool,
    "Pool_WaterSurface",
    [8.12, 0.06, 2.88],
    [0.4, 0.19, 5.0],
    materials.water,
    { receiveShadow: false },
  );
  addBox(
    pool,
    "Pool_Coping_North",
    [8.65, 0.12, 0.22],
    [0.4, 0.23, 3.43],
    materials.travertineLight,
  );
  addBox(
    pool,
    "Pool_Coping_South",
    [8.65, 0.12, 0.22],
    [0.4, 0.23, 6.57],
    materials.travertineLight,
  );

  addPlanter(site, "Planter_West", [-7.0, 0, -2.3], 1.6, 4.6);
  addPlanter(site, "Planter_East", [6.9, 0, 0.2], 1.45, 5.4);
  addPlanter(site, "Planter_Pool", [5.65, 0, 5.2], 1.5, 2.75);
  addOliveTree(site, [-5.95, 0, -1.55]);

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
  );
  addBox(
    lowerFloor,
    "LowerFloor_BackWall",
    [10.8, 2.78, 0.28],
    [0, 1.5, -3.8],
    materials.plaster,
  );
  addBox(
    lowerFloor,
    "LowerFloor_WestWall",
    [1.18, 2.78, 7.15],
    [-4.82, 1.5, -0.35],
    materials.travertine,
  );
  addBox(
    lowerFloor,
    "LowerFloor_EastWall",
    [1.18, 2.78, 7.15],
    [4.82, 1.5, -0.35],
    materials.travertine,
  );
  addBox(
    lowerFloor,
    "LowerFloor_Core",
    [1.12, 2.78, 2.5],
    [-0.45, 1.5, -2.4],
    materials.travertine,
  );
  addBox(
    lowerFloor,
    "LowerFloor_Ceiling",
    [10.95, 0.26, 7.32],
    [0, 2.98, -0.35],
    materials.travertineLight,
  );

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
  [-4.25, -2.15, 0, 2.15, 4.25].forEach((x, index) => {
    addBox(
      frontFacade,
      `Facade_Mullion_${String(index + 1).padStart(2, "0")}`,
      [0.065, 2.68, 0.16],
      [x, 1.52, 3.2],
      materials.bronze,
    );
  });

  const doorLeft = createGroup(lowerFloor, "Door_Sliding_Left", {
    role: "sliding-door",
    animatable: true,
    axis: "x",
    openOffset: -2.15,
  });
  doorLeft.position.set(-1.08, 1.52, 3.17);
  addWindow(doorLeft, "Door_Sliding_Left_Panel", 2.08, 2.58, [0, 0, 0]);

  const doorRight = createGroup(lowerFloor, "Door_Sliding_Right", {
    role: "sliding-door",
    animatable: true,
    axis: "x",
    openOffset: 2.15,
  });
  doorRight.position.set(1.08, 1.52, 3.17);
  addWindow(doorRight, "Door_Sliding_Right_Panel", 2.08, 2.58, [0, 0, 0]);

  addWindow(
    frontFacade,
    "Facade_Window_West",
    2.0,
    2.58,
    [-3.22, 1.52, 3.17],
  );
  addWindow(
    frontFacade,
    "Facade_Window_East",
    2.0,
    2.58,
    [3.22, 1.52, 3.17],
  );

  const entryDoor = createGroup(lowerFloor, "Door_Entry_Pivot", {
    role: "pivot-door",
    animatable: true,
    axis: "y",
    openAngleRadians: -1.35,
  });
  entryDoor.position.set(-4.2, 1.43, 1.65);
  addBox(
    entryDoor,
    "Door_Entry_Leaf",
    [1.35, 2.5, 0.12],
    [0.675, 0, 0],
    materials.oak,
  );
  addBox(
    entryDoor,
    "Door_Entry_Handle",
    [0.055, 0.72, 0.08],
    [1.18, 0, 0.1],
    materials.bronzeWarm,
  );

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
  );
  addBox(
    upperFloor,
    "UpperFloor_BackWall",
    [8.9, 2.52, 0.25],
    [0.45, 4.45, -3.47],
    materials.plaster,
  );
  addBox(
    upperFloor,
    "UpperFloor_WestWall",
    [0.62, 2.52, 5.5],
    [-3.7, 4.45, -0.72],
    materials.travertine,
  );
  addBox(
    upperFloor,
    "UpperFloor_EastWall",
    [0.62, 2.52, 5.5],
    [4.6, 4.45, -0.72],
    materials.travertine,
  );
  addBox(
    upperFloor,
    "UpperFloor_CentralWall",
    [0.26, 2.52, 3.2],
    [0.2, 4.45, -1.9],
    materials.plaster,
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
  );
  addBox(
    upperFloor,
    "UpperFloor_Balustrade",
    [9.3, 1.0, 0.06],
    [0.45, 3.8, 3.45],
    materials.glass,
  );
  [-4.2, -2.1, 0, 2.1, 4.2].forEach((x, index) => {
    addBox(
      upperFloor,
      `UpperFloor_BalustradePost_${index + 1}`,
      [0.045, 1.0, 0.085],
      [0.45 + x, 3.8, 3.46],
      materials.bronze,
    );
  });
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
  );
  const pergola = createGroup(roofCanopy, "Roof_Pergola", {
    role: "solar-shade",
  });
  pergola.position.set(0.45, 6.13, 1.02);
  [-4.1, 4.1].forEach((x, index) => {
    addBox(
      pergola,
      `Pergola_Rail_${index + 1}`,
      [0.12, 0.16, 3.5],
      [x, 0, 0],
      materials.bronze,
    );
  });
  for (let index = 0; index < 13; index += 1) {
    addBox(
      pergola,
      `Pergola_Beam_${String(index + 1).padStart(2, "0")}`,
      [0.12, 0.13, 3.5],
      [-3.9 + index * 0.65, 0.07, 0],
      materials.bronze,
    );
  }

  const residents = createGroup(root, "Residents", {
    role: "scale-and-life",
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
    [-1.46, 0.26, -0.78],
    0.75,
    materials.residentStone,
    "seated",
  );
  addResident(
    residents,
    "Resident_Terrace",
    [3.1, 3.34, 2.7],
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
