// Fetch Poly Haven (CC0) models and pack them as game props: 1k textures (WebP), simplified to a triangle budget,
// origin at the bottom centre, one .glb each in props/. Prints each model's size for the PROP table in index.html.
// usage: node tools/make-props.mjs [id ...]      (the list below; sources cached in /workspace/src-art/ph)
import fs from 'fs'; import path from 'path';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { weld, simplify, prune, dedup, center, textureCompress, getBounds, join, flatten, resample } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';

// [poly haven id, output name, triangle budget, options: keep = only the primitives with this material (some files hold
//  two variants side by side), err = simplifier error allowed]
const LIST = [
  ['street_lamp_01', 'real_lamp', 2600, { keep: 'street_lamp_01' }],
  ['fire_hydrant', 'real_hydrant', 1400, { keep: 'fire_hydrant_aged' }],
  ['metal_trash_can', 'real_trashcan', 1200, { keep: 'metal_trash_can_rust' }],
  ['covered_car', 'real_covered_car', 5000],
  ['concrete_road_barrier_02', 'real_barrier_b', 1600],
  ['cardboard_box_01', 'real_cardboard', 600],
  ['wooden_crate_02', 'real_crate_wood', 900],
  ['dead_tree_trunk', 'real_dead_trunk', 3000],
  ['tree_stump_01', 'real_stump', 1600],
  ['rock_face_01', 'real_cliff_a', 2000],
];
const SRC = '/workspace/src-art/ph', OUT = 'props';
const want = process.argv.slice(2);
const get = async (url, file) => { if (fs.existsSync(file)) return; const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status); fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, Buffer.from(await r.arrayBuffer())); };
const tris = doc => { let n = 0; for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) n += (p.getIndices() ? p.getIndices().getCount() : p.getAttribute('POSITION').getCount())/3; return n; };
await MeshoptSimplifier.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
for (const [id, name, budget, opt = {}] of LIST) {
  if (want.length && !want.includes(id) && !want.includes(name)) continue;
  const info = await (await fetch('https://api.polyhaven.com/files/' + id)).json();
  const g = info.gltf['1k'].gltf, dir = path.join(SRC, id);
  await get(g.url, path.join(dir, path.basename(g.url)));
  for (const [rel, f] of Object.entries(g.include || {})) await get(f.url, path.join(dir, rel));
  const doc = await io.read(path.join(dir, path.basename(g.url)));
  if (opt.keep) for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) if (p.getMaterial()?.getName() !== opt.keep) { m.removePrimitive(p); p.dispose(); }
  await doc.transform(prune());
  const t0 = tris(doc);
  await doc.transform(dedup(), flatten(), join(), weld({}), resample());
  const ratio = Math.min(1, budget/t0);
  if (ratio < 1) await doc.transform(simplify({ simplifier: MeshoptSimplifier, ratio, error: opt.err || .01, lockBorder: false }));
  await doc.transform(center({ pivot: 'below' }), prune(), textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [1024, 1024], quality: 82 }));
  // drop the scene's node transforms into the vertices so the size printed is the one the game sees
  const b = getBounds(doc.getRoot().listScenes()[0]);
  const out = path.join(OUT, name + '.glb'); await io.write(out, doc);
  console.log(name.padEnd(22), 'tris', t0, '->', tris(doc), 'size', b.max.map((v, i) => +(v - b.min[i]).toFixed(3)).join(','), 'min', b.min.map(v => +v.toFixed(3)).join(','), (fs.statSync(out).size/1024|0) + ' KB');
}
