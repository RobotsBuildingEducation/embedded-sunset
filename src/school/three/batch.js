import * as THREE from "three";

// Thousands of individual bolts, panes and outlines are useful during a
// build, expensive after it. Bake adjacent finished jobs into a few static
// meshes. Keep the original articulations for the active block and replays.
// Printed signs, lamps and transparent glass keep their own materials.
export function batchCampus(parent, models, engine) {
  const buckets = [];
  const colors = engine.mat("white").clone();
  colors.vertexColors = true;
  const entries = Object.entries(models);
  const stride = 12;
  for (let start = 0; start < entries.length; start += stride) {
    const block = entries.slice(start, start + stride);
    const batch = new THREE.Group();
    parent.add(batch);
    addMeshes(batch, block.map(([, model]) => model), colors, engine);
    buckets.push({ block, batch });
  }
  return (built, active) => {
    for (const { block, batch } of buckets) {
      batch.visible = block.every(([id, m]) => built.has(Number(id)) && m !== active);
      for (const [id, m] of block) {
        if (m !== active) m.visible = !batch.visible && built.has(Number(id));
      }
    }
  };
}

// Only static scenery beneath an untransformed root is merged. Keep
// the basketball, students and specially shaded lawns separate.
export function batchScenery(group, engine) {
  const colors = engine.mat("white").clone();
  colors.vertexColors = true;
  const meshes = group.children.slice();
  group.clear();
  addMeshes(group, meshes, colors, engine);
}

function addMeshes(batch, models, colors, engine) {
  const solids = [],
    outlines = [];
  for (const model of models) {
    model.updateMatrixWorld(true);
    model.traverse((m) => {
      if (!m.isMesh) return;
      if (m.userData.outline) outlines.push(m);
      else if (m.material.isMeshToonMaterial && !m.material.transparent && !m.material.emissive.getHex()) solids.push(m);
      else {
        const copy = new THREE.Mesh(m.geometry, m.material);
        copy.applyMatrix4(m.matrixWorld);
        batch.add(copy);
      }
    });
  }
  for (const shadows of [true, false]) {
    const set = solids.filter((m) => m.castShadow === shadows);
    if (set.length) {
      const surface = new THREE.Mesh(bake(set, true), colors);
      surface.castShadow = shadows;
      surface.receiveShadow = true;
      batch.add(surface);
    }
  }
  if (outlines.length) batch.add(new THREE.Mesh(bake(outlines, false), engine.outlineMaterial));
}

function bake(meshes, paint) {
  let vertices = 0,
    indices = 0;
  for (const { geometry: g } of meshes) {
    vertices += g.attributes.position.count;
    indices += g.index?.count ?? g.attributes.position.count;
  }
  const positions = new Float32Array(vertices * 3),
    normals = new Float32Array(vertices * 3);
  const colors = paint ? new Float32Array(vertices * 3) : null;
  const list = new (vertices > 65535 ? Uint32Array : Uint16Array)(indices);
  const vector = new THREE.Vector3(),
    matrix = new THREE.Matrix3();
  let vertex = 0,
    index = 0;
  for (const mesh of meshes) {
    const {
      attributes: { position, normal },
      index: source,
    } = mesh.geometry;
    const offset = vertex;
    matrix.getNormalMatrix(mesh.matrixWorld);
    for (let i = 0; i < position.count; i++, vertex++) {
      vector
        .fromBufferAttribute(position, i)
        .applyMatrix4(mesh.matrixWorld)
        .toArray(positions, vertex * 3);
      vector
        .fromBufferAttribute(normal, i)
        .applyNormalMatrix(matrix)
        .toArray(normals, vertex * 3);
      if (colors) mesh.material.color.toArray(colors, vertex * 3);
    }
    const count = source?.count ?? position.count;
    for (let i = 0; i < count; i++) list[index++] = offset + (source ? source.getX(i) : i);
  }
  const result = new THREE.BufferGeometry();
  result.setIndex(new THREE.BufferAttribute(list, 1));
  result.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  result.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
  if (colors) result.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return result;
}
