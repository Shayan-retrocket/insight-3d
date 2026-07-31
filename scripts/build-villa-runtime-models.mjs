import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import {
  dedup,
  flatten,
  join,
  meshopt,
  prune,
} from "@gltf-transform/functions";
import { MeshoptDecoder, MeshoptEncoder } from "meshoptimizer";

const sourcePath = "public/models/insight-villa.glb";
const staticPath = "public/models/insight-villa-static.glb";
const interactivePath = "public/models/insight-villa-interactive.glb";

const interactiveRoots = new Set([
  "Door_Sliding_Left",
  "Door_Sliding_Right",
  "Door_Entry_Pivot",
  "Pool_WaterSurface",
]);

const excludedStaticRoots = new Set([
  ...interactiveRoots,
  "OliveTree_Courtyard",
  "OliveTree_East",
  "Resident_Arrival",
  "Resident_Living",
  "Resident_Terrace",
]);

const physicalExtensions = new Set([
  "KHR_materials_clearcoat",
  "KHR_materials_dispersion",
  "KHR_materials_iridescence",
  "KHR_materials_sheen",
  "KHR_materials_transmission",
  "KHR_materials_volume",
]);

function createIO() {
  return new NodeIO()
    .registerExtensions(ALL_EXTENSIONS)
    .registerDependencies({
      "meshopt.decoder": MeshoptDecoder,
      "meshopt.encoder": MeshoptEncoder,
    });
}

function disposeSubtree(node) {
  for (const child of [...node.listChildren()]) {
    disposeSubtree(child);
  }
  node.dispose();
}

function stripPhysicalExtensions(document) {
  const root = document.getRoot();
  for (const material of root.listMaterials()) {
    for (const extension of [...material.listExtensions()]) {
      if (physicalExtensions.has(extension.extensionName)) {
        extension.dispose();
      }
    }
  }
  for (const extension of [...root.listExtensionsUsed()]) {
    if (physicalExtensions.has(extension.extensionName)) {
      extension.dispose();
    }
  }
}

async function buildStaticModel() {
  const io = createIO();
  const document = await io.read(sourcePath);
  const root = document.getRoot();

  for (const node of [...root.listNodes()]) {
    if (excludedStaticRoots.has(node.getName())) {
      disposeSubtree(node);
    }
  }

  for (const node of root.listNodes()) {
    node.setName("");
  }
  for (const mesh of root.listMeshes()) {
    mesh.setName("");
  }

  stripPhysicalExtensions(document);
  await document.transform(
    dedup(),
    flatten(),
    join({ keepNamed: false }),
    prune(),
    meshopt({ encoder: MeshoptEncoder, level: "medium" }),
  );
  await io.write(staticPath, document);
}

async function buildInteractiveModel() {
  const io = createIO();
  const document = await io.read(sourcePath);
  const root = document.getRoot();
  const keep = new Set();

  for (const node of root.listNodes()) {
    if (!interactiveRoots.has(node.getName())) continue;

    const queue = [node];
    while (queue.length > 0) {
      const current = queue.pop();
      if (!current || keep.has(current)) continue;
      keep.add(current);
      queue.push(...current.listChildren());
    }

    let parent = node.getParentNode();
    while (parent) {
      keep.add(parent);
      parent = parent.getParentNode();
    }
  }

  for (const node of [...root.listNodes()]) {
    if (!keep.has(node)) {
      node.dispose();
      continue;
    }
    if (!interactiveRoots.has(node.getName())) {
      const insideInteractiveSubtree = [...interactiveRoots].some((name) => {
        const target = root.listNodes().find((item) => item.getName() === name);
        let parent = node;
        while (parent) {
          if (parent === target) return true;
          parent = parent.getParentNode();
        }
        return false;
      });
      if (!insideInteractiveSubtree) node.setMesh(null);
    }
  }

  stripPhysicalExtensions(document);
  await document.transform(
    dedup(),
    prune({ keepLeaves: true }),
    meshopt({ encoder: MeshoptEncoder, level: "medium" }),
  );
  await io.write(interactivePath, document);
}

await MeshoptEncoder.ready;
await buildStaticModel();
await buildInteractiveModel();
