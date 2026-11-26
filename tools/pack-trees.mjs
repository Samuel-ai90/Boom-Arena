// Pack CC0 trees already cached in /workspace/src-art into props/real_*.glb
// (1K WebP, simplified, standing on the origin, ~8 m tall so isleForest scales still work).
import fs from 'fs';
import path from 'path';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { weld, simplify, prune, dedup, center, textureCompress, getBounds, join, flatten, resample } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';

const OUT = 'props';
const LIST = [
  // [src gltf/glb, out name, hi tris, lod tris, target height m]
  ['/workspace/src-art/ph/fir_sapling_1k/fir_sapling_1k.gltf', 'real_fir', 5500, 1100, 10],
  ['/workspace/src-art/ph/pine_sapling_small_1k/pine_sapling_small_1k.gltf', 'real_pine', 5500, 1100, 9.5],
  ['/workspace/src-art/grab3d/oak-tree-light.glb', 'real_oak', 5000, 1000, 8.5],
  ['/workspace/src-art/ph/tree_small_02_1k/tree_small_02_1k.gltf', 'real_tree_a', 6000, 1200, 8.2],
  ['/workspace/src-art/ph/island_tree_01_1k/island_tree_01_1k.gltf', 'real_tree_b', 5500, 1100, 8.8],
];

const tris = doc => {
  let n = 0;
  for (const m of doc.getRoot().listMeshes())
    for (const p of m.listPrimitives())
      n += (p.getIndices() ? p.getIndices().getCount() : p.getAttribute('POSITION').getCount()) / 3;
  return n;
};
const mats = doc => {
  const o = {};
  for (const m of doc.getRoot().listMeshes())
    for (const p of m.listPrimitives()) {
      const n = p.getMaterial()?.getName() || '?';
      const t = (p.getIndices() ? p.getIndices().getCount() : p.getAttribute('POSITION').getCount()) / 3;
      o[n] = (o[n] || 0) + t;
    }
  return o;
};
function scaleDoc(doc, sx, sy, sz) {
  if (sy === undefined) { sy = sx; sz = sx; }
  for (const mesh of doc.getRoot().listMeshes())
    for (const prim of mesh.listPrimitives()) {
      const pos = prim.getAttribute('POSITION');
      const arr = pos.getArray();
      for (let i = 0; i < arr.length; i += 3) { arr[i] *= sx; arr[i + 1] *= sy; arr[i + 2] *= sz; }
      pos.setArray(arr);
    }
  for (const node of doc.getRoot().listNodes()) {
    const t = node.getTranslation();
    node.setTranslation([t[0] * sx, t[1] * sy, t[2] * sz]);
  }
}
function fitTree(doc, height, span = 8) {
  const b = getBounds(doc.getRoot().listScenes()[0]);
  const h = b.max[1] - b.min[1], w = b.max[0] - b.min[0], d = b.max[2] - b.min[2];
  const sy = h > 0.01 ? height / h : 1;
  let sx = w > 0.01 ? span / w : sy, sz = d > 0.01 ? span / d : sy;
  const cap = sy * 1.35;
  sx = Math.min(sx, cap); sz = Math.min(sz, cap);
  scaleDoc(doc, sx, sy, sz);
}

await MeshoptSimplifier.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const want = process.argv.slice(2);

for (const [src, name, budget, lodBudget, height] of LIST) {
  if (want.length && !want.includes(name)) continue;
  if (!fs.existsSync(src)) { console.error('missing', src); continue; }
  console.log('reading', name, src);
  const doc0 = await io.read(src);
  console.log('  loaded tris', Math.round(tris(doc0)), 'mats', JSON.stringify(mats(doc0)));
  await doc0.transform(prune(), dedup(), flatten(), join(), weld({}), resample());
  const t0 = tris(doc0);
  const ratio = Math.min(1, budget / t0);
  if (ratio < 1) {
    console.log('  simplify', Math.round(t0), '-> target', budget, 'ratio', ratio.toFixed(4));
    await doc0.transform(simplify({ simplifier: MeshoptSimplifier, ratio, error: 0.02, lockBorder: false }));
  }
  await doc0.transform(center({ pivot: 'below' }), prune());
  fitTree(doc0, height, 8);
  await doc0.transform(center({ pivot: 'below' }), textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [1024, 1024], quality: 82 }));
  const b = getBounds(doc0.getRoot().listScenes()[0]);
  const out = path.join(OUT, name + '.glb');
  await io.write(out, doc0);
  console.log(name.padEnd(16), 'tris', Math.round(t0), '->', Math.round(tris(doc0)),
    'size', b.max.map((v, i) => +(v - b.min[i]).toFixed(3)).join(','),
    'min', b.min.map(v => +v.toFixed(3)).join(','),
    (fs.statSync(out).size / 1024 | 0) + ' KB');

  // LOD copy
  const lodRatio = Math.min(1, lodBudget / Math.max(1, tris(doc0)));
  if (lodRatio < 1) {
    await doc0.transform(simplify({ simplifier: MeshoptSimplifier, ratio: lodRatio, error: 0.05, lockBorder: false }), prune());
  }
  const lodOut = path.join(OUT, name + '_lod.glb');
  await io.write(lodOut, doc0);
  const lb = getBounds(doc0.getRoot().listScenes()[0]);
  console.log((name + '_lod').padEnd(16), 'tris', Math.round(tris(doc0)),
    'size', lb.max.map((v, i) => +(v - lb.min[i]).toFixed(3)).join(','),
    (fs.statSync(lodOut).size / 1024 | 0) + ' KB');
}
console.log('pack-trees done');
