// Build dense-canopy spruce / pine / oak / birch GLBs (hi + lod) for Boom Island.
// Foliage: Poly Haven fir-twig sprigs (CC0, Rico Cilliers / Rob Tuytel) packed into an atlas,
// plus hand-painted dark oak/birch leaf cards. Bark from Poly Haven pine/fir bark diffs.
import fs from 'fs';
import path from 'path';
import { Document, NodeIO } from '@gltf-transform/core';
import sharp from 'sharp';

const OUT = 'props';
const SRC = '/workspace/src-art/canopy';
const TWIG = '/workspace/src-art/ph-twig';

function mulberry(seed) {
  let s = seed | 0 || 1;
  return () => {
    s |= 0; s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = (rng, a, b) => a + rng() * (b - a);

function addQuad(buf, cx, cy, cz, ax, ay, az, bx, by, bz, u0, v0, u1, v1, nx, ny, nz) {
  const n = Math.hypot(nx, ny, nz) || 1;
  nx /= n; ny /= n; nz /= n;
  // four corners: C-A-B, C+A-B, C+A+B, C-A+B
  const p = [
    [cx - ax - bx, cy - ay - by, cz - az - bz],
    [cx + ax - bx, cy + ay - by, cz + az - bz],
    [cx + ax + bx, cy + ay + by, cz + az + bz],
    [cx - ax + bx, cy - ay + by, cz - az + bz],
  ];
  const uv = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
  const base = buf.pos.length / 3;
  for (let i = 0; i < 4; i++) {
    buf.pos.push(p[i][0], p[i][1], p[i][2]);
    buf.nor.push(nx, ny, nz);
    buf.uv.push(uv[i][0], uv[i][1]);
  }
  buf.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
}

function addTube(buf, x0, y0, z0, x1, y1, z1, r0, r1, segs, uRep, v0, v1) {
  const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0, len = Math.hypot(dx, dy, dz) || 1;
  const ux = dx / len, uy = dy / len, uz = dz / len;
  let px = 0, py = 1, pz = 0;
  if (Math.abs(uy) > .9) { px = 1; py = 0; }
  // side
  let sx = py * uz - pz * uy, sy = pz * ux - px * uz, sz = px * uy - py * ux;
  const sl = Math.hypot(sx, sy, sz) || 1; sx /= sl; sy /= sl; sz /= sl;
  const tx = uy * sz - uz * sy, ty = uz * sx - ux * sz, tz = ux * sy - uy * sx;
  const base = buf.pos.length / 3;
  for (let i = 0; i <= segs; i++) {
    const a = i / segs * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    const rx = sx * c + tx * s, ry = sy * c + ty * s, rz = sz * c + tz * s;
    buf.pos.push(x0 + rx * r0, y0 + ry * r0, z0 + rz * r0);
    buf.nor.push(rx, ry, rz);
    buf.uv.push(i / segs * uRep, v0);
    buf.pos.push(x1 + rx * r1, y1 + ry * r1, z1 + rz * r1);
    buf.nor.push(rx, ry, rz);
    buf.uv.push(i / segs * uRep, v1);
  }
  for (let i = 0; i < segs; i++) {
    const a = base + i * 2;
    buf.idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
}

// fir atlas uvs stored as image-space (x0,y0,x1,y1) with y=0 at top.
// Three/GLTF default flipY=true means texture v=0 is the image bottom,
// so v = 1 - y_image.
function loadUVs() {
  const raw = JSON.parse(fs.readFileSync(path.join(SRC, 'fir_sprig_uvs.json'), 'utf8'));
  return raw.map(([x0, y0, x1, y1]) => {
    const padU = (x1 - x0) * .03, padV = (y1 - y0) * .03;
    return [x0 + padU, 1 - (y1 - padV), x1 - padU, 1 - (y0 + padV)];
  });
}

function spruceLike(kind, seed, lod) {
  const rng = mulberry(seed);
  const tall = kind === 'spruce';
  const H = (tall ? 18.5 : 15.6) * (lod ? .98 : 1);
  const trunkR0 = tall ? .42 : .48, trunkR1 = .07;
  const trunk = { pos: [], nor: [], uv: [], idx: [] };
  const leaf = { pos: [], nor: [], uv: [], idx: [] };
  // slight lean
  const lean = (rng() - .5) * (lod ? .04 : .08);
  addTube(trunk, 0, -0.15, 0, lean * H, H, 0, trunkR0, trunkR1, lod ? 6 : 10, 2, 0, H / 3);
  // a few lower branches as wood
  const tiers = lod ? (tall ? 6 : 5) : (tall ? 14 : 12);
  const firUV = loadUVs();
  for (let t = 0; t < tiers; t++) {
    const k = t / (tiers - 1);
    const y = 1.7 + k * (H - 2.4);
    const rad = (tall ? 3.55 : 4.1) * Math.pow(1 - k, tall ? .78 : .7) + .28;
    const nBr = lod ? 5 : (7 + (t % 3));
    const spin = rng() * 6.28 + t * .7;
    for (let b = 0; b < nBr; b++) {
      const a = spin + b * (Math.PI * 2 / nBr) + rand(rng, -.18, .18);
      const droop = 0.22 + k * 0.38 + rand(rng, -.06, .08);
      const len = rad * rand(rng, .82, 1.12);
      const x1 = Math.cos(a) * len, z1 = Math.sin(a) * len;
      const y1 = y - droop * len;
      const tx = lean * H * (y / H);
      if (!lod && t < tiers - 2) {
        addTube(trunk, tx + Math.cos(a) * trunkR0 * .5, y, Math.sin(a) * trunkR0 * .5,
          tx + x1 * .55, y - droop * len * .35, z1 * .55,
          .06 * (1 - k * .5), .02, 5, 1, 0, .6);
      }
      const cx = tx + x1 * .55, cy = (y + y1) * .5, cz = z1 * .55;
      // card axes: along branch, and a perpendicular "up" slightly world-up
      const lx = x1, ly = y1 - y, lz = z1;
      const llen = Math.hypot(lx, ly, lz) || 1;
      const axx = lx / llen * len * .52, axy = ly / llen * len * .52, axz = lz / llen * len * .52;
      // perpendicular in the horizontal-ish plane
      let px = -lz, py = 0, pz = lx; const pl = Math.hypot(px, pz) || 1; px /= pl; pz /= pl;
      const w = len * (lod ? .55 : .42);
      const uv = firUV[Math.floor(rng() * firUV.length)];
      const [u0, v0, u1, v1] = uv;
      // outward normal from trunk
      const nx = Math.cos(a), ny = .35, nz = Math.sin(a);
      addQuad(leaf, cx, cy, cz, axx, axy, axz, px * w * .5, 0.05 * w, pz * w * .5, u0, v0, u1, v1, nx, ny, nz);
      // crossed card
      const upx = -axy * pz, upy = axz * px - axx * pz, upz = axx * 0 - axy * px;
      const ul = Math.hypot(upx, upy, upz) || 1;
      addQuad(leaf, cx, cy, cz, axx, axy, axz, upx / ul * w * .45, upy / ul * w * .45, upz / ul * w * .45, u0, v0, u1, v1, nx, .5, nz);
      // side sprigs near the tip for density
      if (!lod) {
        const tipx = tx + x1 * .85, tipy = y + (y1 - y) * .85, tipz = z1 * .85;
        const s = len * .38;
        addQuad(leaf, tipx, tipy, tipz,
          Math.cos(a + .7) * s * .4, -droop * s * .3, Math.sin(a + .7) * s * .4,
          px * s * .35, .2 * s, pz * s * .35, u0, v0, u1, v1, nx, ny, nz);
      }
    }
    // cap / fill ring so the silhouette stays solid from a distance
    if (!lod || t % 2 === 0) {
      const fill = lod ? 4 : 6;
      for (let i = 0; i < fill; i++) {
        const a = i / fill * Math.PI * 2 + k;
        const rr = rad * .62;
        const cx = lean * H * (y / H) + Math.cos(a) * rr, cz = Math.sin(a) * rr;
        const w = rad * (lod ? .7 : .5);
        const uv = firUV[i % firUV.length];
        addQuad(leaf, cx, y + .15, cz,
          Math.cos(a) * w * .35, -w * .15, Math.sin(a) * w * .35,
          -Math.sin(a) * w * .4, 0, Math.cos(a) * w * .4,
          uv[0], uv[1], uv[2], uv[3], Math.cos(a), .55, Math.sin(a));
      }
    }
  }
  // tip sprig
  const uv = firUV[0];
  addQuad(leaf, lean * H, H + .15, 0, 0, .7, 0, 1.1, 0, 0, uv[0], uv[1], uv[2], uv[3], 0, 1, 0);
  addQuad(leaf, lean * H, H + .15, 0, 0, .7, 0, 0, 0, 1.1, uv[0], uv[1], uv[2], uv[3], 0, 1, 0);
  return { trunk, leaf, height: H + .8 };
}

function broadleaf(kind, seed, lod) {
  const rng = mulberry(seed);
  const oak = kind === 'oak';
  const H = (oak ? 13.8 : 12.4);
  const trunkR0 = oak ? .55 : .28, trunkR1 = oak ? .16 : .09;
  const crownR = oak ? 5.6 : 3.6, crownY0 = oak ? 5.2 : 5.6, crownY1 = H + (oak ? 1.8 : 1.4);
  const trunk = { pos: [], nor: [], uv: [], idx: [] };
  const leaf = { pos: [], nor: [], uv: [], idx: [] };
  addTube(trunk, 0, -.2, 0, 0, H * .72, 0, trunkR0, trunkR1, lod ? 6 : 10, oak ? 2.2 : 3, 0, H / 2.6);
  const nLimb = lod ? (oak ? 4 : 3) : (oak ? 8 : 6);
  for (let i = 0; i < nLimb; i++) {
    const a = i / nLimb * Math.PI * 2 + rand(rng, -.2, .2);
    const y0 = H * rand(rng, .38, .68);
    const len = crownR * rand(rng, .55, .95);
    const x1 = Math.cos(a) * len, z1 = Math.sin(a) * len, y1 = y0 + rand(rng, 1.6, 3.4);
    addTube(trunk, Math.cos(a) * trunkR0 * .4, y0, Math.sin(a) * trunkR0 * .4,
      x1 * .75, y1, z1 * .75, trunkR1 * .8, .035, lod ? 4 : 6, 1.2, 0, .8);
  }
  // 4 atlas cells
  const cells = [[0, 0, .5, .5], [.5, 0, 1, .5], [0, .5, .5, 1], [.5, .5, 1, 1]].map(([x0, y0, x1, y1]) => {
    // image y=0 top -> flip for GLTF
    return [x0 + .03, 1 - (y1 - .03), x1 - .03, 1 - (y0 + .03)];
  });
  const nClump = lod ? (oak ? 7 : 5) : (oak ? 16 : 11);
  for (let c = 0; c < nClump; c++) {
    const a = rand(rng, 0, Math.PI * 2);
    const elev = rand(rng, 0, Math.PI);
    const rr = Math.pow(rng(), .55) * crownR * (oak ? 1 : .92);
    const cy = crownY0 + (crownY1 - crownY0) * (.25 + .75 * Math.abs(Math.cos(elev * .7)));
    const cx = Math.cos(a) * rr * Math.sin(elev * .85 + .2);
    const cz = Math.sin(a) * rr * Math.sin(elev * .85 + .2);
    const clumpR = (oak ? 2.1 : 1.55) * rand(rng, .75, 1.15) * (lod ? 1.25 : 1);
    const nCard = lod ? 6 : (oak ? 22 : 16);
    for (let k = 0; k < nCard; k++) {
      const aa = rand(rng, 0, Math.PI * 2), bb = Math.acos(rand(rng, -1, 1));
      const d = Math.pow(rng(), .5) * clumpR;
      const px = cx + Math.sin(bb) * Math.cos(aa) * d;
      const py = cy + Math.cos(bb) * d * .75;
      const pz = cz + Math.sin(bb) * Math.sin(aa) * d;
      const w = clumpR * rand(rng, .55, .9);
      // card orientation: mostly facing outward, with jitter
      const ox = px, oy = (py - (crownY0 + crownY1) * .5), oz = pz;
      const ol = Math.hypot(ox, oy, oz) || 1;
      // build two axes perpendicular to outward
      let tx = 0, ty = 1, tz = 0;
      let ax = ty * oz - tz * oy, ay = tz * ox - tx * oz, az = tx * oy - ty * ox;
      const al = Math.hypot(ax, ay, az) || 1; ax /= al; ay /= al; az /= al;
      const bx = oy * az - oz * ay, by = oz * ax - ox * az, bz = ox * ay - oy * ax;
      const bl = Math.hypot(bx, by, bz) || 1;
      const uv = cells[Math.floor(rng() * 4)];
      addQuad(leaf, px, py, pz,
        ax * w, ay * w, az * w,
        bx / bl * w * .85, by / bl * w * .85, bz / bl * w * .85,
        uv[0], uv[1], uv[2], uv[3],
        ox / ol, oy / ol + .25, oz / ol);
    }
  }
  return { trunk, leaf, height: crownY1 + 1 };
}

function countTris(buf) { return buf.idx.length / 3; }

async function pngBytes(file) {
  // keep png (alpha). Recompress reasonably.
  return sharp(file).png({ compressionLevel: 8 }).toBuffer();
}

async function writeTree(name, kind, geom, leafTex, barkTex) {
  const doc = new Document();
  const buf = doc.createBuffer();
  const makePrim = (data, mat) => {
    const pos = doc.createAccessor().setType('VEC3').setArray(new Float32Array(data.pos)).setBuffer(buf);
    const nor = doc.createAccessor().setType('VEC3').setArray(new Float32Array(data.nor)).setBuffer(buf);
    const uv = doc.createAccessor().setType('VEC2').setArray(new Float32Array(data.uv)).setBuffer(buf);
    const nV = data.pos.length / 3;
    const idxArr = nV > 65535 ? new Uint32Array(data.idx) : new Uint16Array(data.idx);
    const idx = doc.createAccessor().setType('SCALAR').setArray(idxArr).setBuffer(buf);
    return doc.createPrimitive()
      .setAttribute('POSITION', pos)
      .setAttribute('NORMAL', nor)
      .setAttribute('TEXCOORD_0', uv)
      .setIndices(idx)
      .setMaterial(mat);
  };
  const leafImg = doc.createTexture('foliage').setImage(leafTex).setMimeType('image/png')
    .setExtras({ wrapS: 'CLAMP_TO_EDGE', wrapT: 'CLAMP_TO_EDGE' });
  const barkImg = doc.createTexture('bark').setImage(barkTex).setMimeType('image/jpeg');
  const leafMat = doc.createMaterial('needles')
    .setBaseColorTexture(leafImg)
    .setAlphaMode('MASK')
    .setAlphaCutoff(0.4)
    .setDoubleSided(true)
    .setRoughnessFactor(0.88)
    .setMetallicFactor(0)
    .setBaseColorFactor([0.85, 0.95, 0.72, 1]); // slight dark-olive tint multiply
  if (kind === 'oak' || kind === 'birch') leafMat.setName('foliage').setBaseColorFactor([0.92, 1, 0.82, 1]);
  const barkMat = doc.createMaterial('bark')
    .setBaseColorTexture(barkImg)
    .setRoughnessFactor(0.95)
    .setMetallicFactor(0)
    .setBaseColorFactor(kind === 'birch' ? [1.15, 1.12, 1.05, 1] : [0.85, 0.75, 0.62, 1]);
  const leafMesh = doc.createMesh('foliage').addPrimitive(makePrim(geom.leaf, leafMat));
  const trunkMesh = doc.createMesh('trunk').addPrimitive(makePrim(geom.trunk, barkMat));
  const root = doc.createNode(name).setTranslation([0, 0, 0]);
  root.addChild(doc.createNode('trunk').setMesh(trunkMesh));
  root.addChild(doc.createNode('foliage').setMesh(leafMesh));
  const scene = doc.createScene(name).addChild(root);
  doc.getRoot().setDefaultScene(scene);
  const io = new NodeIO();
  const out = path.join(OUT, name + '.glb');
  await io.write(out, doc);
  const st = fs.statSync(out);
  console.log('wrote', out, (st.size / 1024).toFixed(0) + 'kB',
    'leaf tris', Math.round(countTris(geom.leaf)),
    'trunk tris', Math.round(countTris(geom.trunk)),
    'height', geom.height.toFixed(1) + 'm');
}

const firAtlas = await pngBytes(path.join(SRC, 'fir_sprig_atlas.png'));
const oakAtlas = await pngBytes(path.join(SRC, 'oak_leaf_atlas.png'));
const birchAtlas = await pngBytes(path.join(SRC, 'birch_leaf_atlas.png'));
const pineBark = fs.readFileSync(path.join(TWIG, 'pine_tree_01_bark_diff_1k.jpg'));
const firBark = fs.readFileSync(path.join(TWIG, 'fir_tree_01_bark_diff_1k.jpg'));

await writeTree('canopy_spruce', 'spruce', spruceLike('spruce', 11, false), firAtlas, firBark);
await writeTree('canopy_spruce_lod', 'spruce', spruceLike('spruce', 11, true), firAtlas, firBark);
await writeTree('canopy_pine', 'pine', spruceLike('pine', 23, false), firAtlas, pineBark);
await writeTree('canopy_pine_lod', 'pine', spruceLike('pine', 23, true), firAtlas, pineBark);
await writeTree('canopy_oak', 'oak', broadleaf('oak', 41, false), oakAtlas, pineBark);
await writeTree('canopy_oak_lod', 'oak', broadleaf('oak', 41, true), oakAtlas, pineBark);
await writeTree('canopy_oak_b', 'oak', broadleaf('oak', 77, false), oakAtlas, pineBark);
await writeTree('canopy_oak_b_lod', 'oak', broadleaf('oak', 77, true), oakAtlas, pineBark);
await writeTree('canopy_birch', 'birch', broadleaf('birch', 59, false), birchAtlas, pineBark);
await writeTree('canopy_birch_lod', 'birch', broadleaf('birch', 59, true), birchAtlas, pineBark);
console.log('canopy trees done');
