// Boom Town trees (not shipped with the app): cuts single trees out of the "Cartoon City Block" download
// (Jungle Jim, CC-BY-4.0), where every tree of a group shares one mesh per material, and packs the chosen ones
// into one GLB, each tree its own node with its base centred on the origin.
//   node tools/pack-town-trees.js <unzipped>/scene.gltf            -> lists the trees it finds
//   node tools/pack-town-trees.js <unzipped>/scene.gltf out.glb pick.json   pick: { "name": "Group#k", ... }, optional "tex": size
// A tree = one connected trunk (Bark) plus every leaf / flower triangle whose centre lies over it (nearest trunk).
const fs = require('fs'), path = require('path');
const [src, out, pickFile] = process.argv.slice(2);
const pick0 = pickFile ? JSON.parse(fs.readFileSync(pickFile, 'utf8')) : {};
const dir = path.dirname(src), j = JSON.parse(fs.readFileSync(src, 'utf8'));
const bufs = j.buffers.map(b => fs.readFileSync(path.join(dir, decodeURIComponent(b.uri))));
const CT = { 5121: 1, 5123: 2, 5125: 4, 5126: 4 }, NC = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
function read(ai) {
  const a = j.accessors[ai], n = NC[a.type], bv = j.bufferViews[a.bufferView], buf = bufs[bv.buffer], es = CT[a.componentType], st = bv.byteStride || n*es;
  const base = (bv.byteOffset || 0) + (a.byteOffset || 0), o = new Float64Array(a.count*n);
  for (let i = 0; i < a.count; i++) for (let c = 0; c < n; c++) { const p = base + i*st + c*es;
    o[i*n + c] = a.componentType === 5126 ? buf.readFloatLE(p) : a.componentType === 5125 ? buf.readUInt32LE(p) : a.componentType === 5123 ? buf.readUInt16LE(p) : buf.readUInt8(p); }
  return o;
}
const mul = (a, b) => { const r = new Array(16); for (let c = 0; c < 4; c++) for (let rr = 0; rr < 4; rr++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k*4 + rr]*b[c*4 + k]; r[c*4 + rr] = s; } return r; };
const trs = n => { if (n.matrix) return n.matrix; const [x, y, z, w] = n.rotation || [0, 0, 0, 1], [sx, sy, sz] = n.scale || [1, 1, 1], t = n.translation || [0, 0, 0];
  return [(1 - 2*(y*y + z*z))*sx, 2*(x*y + z*w)*sx, 2*(x*z - y*w)*sx, 0, 2*(x*y - z*w)*sy, (1 - 2*(x*x + z*z))*sy, 2*(y*z + x*w)*sy, 0, 2*(x*z + y*w)*sz, 2*(y*z - x*w)*sz, (1 - 2*(x*x + y*y))*sz, 0, t[0], t[1], t[2], 1]; };
const parent = {}; j.nodes.forEach((n, i) => (n.children || []).forEach(c => parent[c] = i));
const world = i => { let m = trs(j.nodes[i]); for (let p = parent[i]; p !== undefined; p = parent[p]) m = mul(trs(j.nodes[p]), m); return m; };
const GROUPS = ['Street_Trees_25', 'Plaza_Trees_21', 'Park_Trees_And_Flowers_19', 'Surrounding_Trees_26', 'Park_Hedges_16'];
const trees = {};
for (const gname of GROUPS) {
  const gi = j.nodes.findIndex(n => n.name === gname); if (gi < 0) continue;
  const tris = [];   // { mat, p: [9], n: [9], uv: [6] | null }
  (function walk(i) { const nd = j.nodes[i];
    if (nd.mesh != null) { const W = world(i), N3 = [W[0], W[1], W[2], W[4], W[5], W[6], W[8], W[9], W[10]];
      for (const pr of j.meshes[nd.mesh].primitives) {
        const P = read(pr.attributes.POSITION), Nn = pr.attributes.NORMAL != null ? read(pr.attributes.NORMAL) : null, U = pr.attributes.TEXCOORD_0 != null ? read(pr.attributes.TEXCOORD_0) : null;
        const idx = pr.indices != null ? read(pr.indices) : Float64Array.from({ length: P.length/3 }, (_, k) => k), mat = j.materials[pr.material].name;
        for (let k = 0; k < idx.length; k += 3) { const t = { mat, p: [], n: [], uv: U ? [] : null };
          for (let v = 0; v < 3; v++) { const a = idx[k + v], x = P[a*3], y = P[a*3 + 1], z = P[a*3 + 2];
            t.p.push(W[0]*x + W[4]*y + W[8]*z + W[12], W[1]*x + W[5]*y + W[9]*z + W[13], W[2]*x + W[6]*y + W[10]*z + W[14]);
            if (Nn) { const nx = Nn[a*3], ny = Nn[a*3 + 1], nz = Nn[a*3 + 2]; let X = N3[0]*nx + N3[3]*ny + N3[6]*nz, Y = N3[1]*nx + N3[4]*ny + N3[7]*nz, Z = N3[2]*nx + N3[5]*ny + N3[8]*nz; const L = Math.hypot(X, Y, Z) || 1; t.n.push(X/L, Y/L, Z/L); }
            if (U) t.uv.push(U[a*2], U[a*2 + 1]); }
          tris.push(t); } } }
    (nd.children || []).forEach(walk); })(gi);
  // trunks: bark triangles joined through shared (welded) corners; hedges: leaf triangles joined the same way
  const seedMat = gname === 'Park_Hedges_16' ? /^Leaves/ : /^Bark$/;
  const seeds = tris.filter(t => seedMat.test(t.mat)), par = new Map(), key = (t, v) => t.p.slice(v*3, v*3 + 3).map(x => Math.round(x*200)).join(',');
  const find = a => { while (par.get(a) !== a) { par.set(a, par.get(par.get(a))); a = par.get(a); } return a; };
  for (const t of seeds) { const ks = [0, 1, 2].map(v => key(t, v)); for (const k of ks) if (!par.has(k)) par.set(k, k); par.set(find(ks[1]), find(ks[0])); par.set(find(ks[2]), find(ks[0])); }
  const comp = new Map(); for (const t of seeds) { const r = find(key(t, 0)); if (!comp.has(r)) comp.set(r, []); comp.get(r).push(t); }
  let trunks = [...comp.values()].map(c => { let x = 0, z = 0, y0 = 1e9, n = 0; for (const t of c) for (let v = 0; v < 3; v++) { x += t.p[v*3]; z += t.p[v*3 + 2]; y0 = Math.min(y0, t.p[v*3 + 1]); n++; } return { x: x/n, z: z/n, y0, tris: [...c] }; });
  // a trunk and its branches are separate pieces: pieces standing within MERGE of each other are one tree (the lowest one is its foot)
  const MERGE = gname === 'Park_Hedges_16' ? 0 : .6;
  for (let a = 0; a < trunks.length; a++) for (let b = a + 1; b < trunks.length; b++) {
    const A = trunks[a], B = trunks[b]; if (Math.hypot(A.x - B.x, A.z - B.z) > MERGE) continue;
    const lo = A.y0 <= B.y0 ? A : B; A.x = lo.x; A.z = lo.z; A.y0 = Math.min(A.y0, B.y0); A.tris.push(...B.tris); trunks.splice(b, 1); b = a;
  }
  trunks = trunks.filter(c => c.tris.length >= 4);
  if (gname !== 'Park_Hedges_16') for (const t of tris) { if (seedMat.test(t.mat)) continue;
    const cx = (t.p[0] + t.p[3] + t.p[6])/3, cz = (t.p[2] + t.p[5] + t.p[8])/3; let best = null, bd = 1e9;
    for (const tr of trunks) { const d = Math.hypot(tr.x - cx, tr.z - cz); if (d < bd) { bd = d; best = tr; } }
    if (best && bd < (pick0.reach || 1.1)) best.tris.push(t); }
  trunks.forEach((tr, k) => { let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9]; for (const t of tr.tris) for (let v = 0; v < 3; v++) for (let c = 0; c < 3; c++) { mn[c] = Math.min(mn[c], t.p[v*3 + c]); mx[c] = Math.max(mx[c], t.p[v*3 + c]); }
    trees[gname + '#' + k] = { ...tr, mn, mx, mats: [...new Set(tr.tris.map(t => t.mat))] }; });
}
if (!out) { for (const [k, t] of Object.entries(trees)) console.log(k.padEnd(30), 'tris', String(t.tris.length).padStart(5), 'at', t.x.toFixed(1), t.z.toFixed(1), 'size', (t.mx[0] - t.mn[0]).toFixed(1), (t.mx[1] - t.mn[1]).toFixed(1), (t.mx[2] - t.mn[2]).toFixed(1), t.mats.join('/')); process.exit(0); }

// ---------- write the chosen trees ----------
const pick = { ...pick0 }, TEX = pick.tex || 256; delete pick.tex; delete pick.reach;
const bin = [], views = [], accessors = [], meshes = [], nodes = [], materials = [], matIdx = {}, textures = [], images = [], imgIdx = {};
let off = 0; const add = (buf, target) => { const pad = (4 - buf.length % 4) % 4; views.push({ buffer: 0, byteOffset: off, byteLength: buf.length, ...(target ? { target } : {}) }); bin.push(buf, Buffer.alloc(pad)); off += buf.length + pad; return views.length - 1; };
function material(name) {
  if (matIdx[name] !== undefined) return matIdx[name];
  const m = j.materials.find(q => q.name === name), pb = m.pbrMetallicRoughness || {}, o = { name, pbrMetallicRoughness: { metallicFactor: 0, roughnessFactor: pb.roughnessFactor ?? .9 } };
  if (pb.baseColorFactor) o.pbrMetallicRoughness.baseColorFactor = pb.baseColorFactor;
  if (pb.baseColorTexture) { const im = j.images[j.textures[pb.baseColorTexture.index].source], file = path.join(dir, decodeURIComponent(im.uri));
    if (imgIdx[file] === undefined) { const tmp = path.join(require('os').tmpdir(), 'tt-' + path.basename(file).replace(/\.\w+$/, '.png'));
      require('child_process').execFileSync('sips', ['-Z', String(TEX), file, '--out', tmp], { stdio: 'ignore' });
      images.push({ bufferView: add(fs.readFileSync(tmp)), mimeType: 'image/png', name: path.basename(file) }); textures.push({ source: images.length - 1, sampler: 0 }); imgIdx[file] = textures.length - 1; }
    o.pbrMetallicRoughness.baseColorTexture = { index: imgIdx[file] }; }
  materials.push(o); return matIdx[name] = materials.length - 1;
}
let total = 0;
for (const [name, id] of Object.entries(pick)) {
  const t = trees[id]; if (!t) throw new Error('no tree ' + id);
  const ox = t.x, oz = t.z, oy = t.mn[1], prims = [];
  for (const mat of t.mats) {
    const ts = t.tris.filter(q => q.mat === mat), n = ts.length*3, P = new Float32Array(n*3), N = new Float32Array(n*3), hasUv = ts.every(q => q.uv), U = hasUv ? new Float32Array(n*2) : null;
    const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    ts.forEach((q, k) => { for (let v = 0; v < 3; v++) { const x = q.p[v*3] - ox, y = q.p[v*3 + 1] - oy, z = q.p[v*3 + 2] - oz, b = (k*3 + v)*3; P[b] = x; P[b + 1] = y; P[b + 2] = z;
      [x, y, z].forEach((c, ci) => { mn[ci] = Math.min(mn[ci], c); mx[ci] = Math.max(mx[ci], c); });
      if (q.n.length) { N[b] = q.n[v*3]; N[b + 1] = q.n[v*3 + 1]; N[b + 2] = q.n[v*3 + 2]; }
      if (U) { U[(k*3 + v)*2] = q.uv[v*2]; U[(k*3 + v)*2 + 1] = q.uv[v*2 + 1]; } } });
    const attributes = { POSITION: accessors.push({ bufferView: add(Buffer.from(P.buffer), 34962), componentType: 5126, count: n, type: 'VEC3', min: mn, max: mx }) - 1,
      NORMAL: accessors.push({ bufferView: add(Buffer.from(N.buffer), 34962), componentType: 5126, count: n, type: 'VEC3' }) - 1 };
    if (U) attributes.TEXCOORD_0 = accessors.push({ bufferView: add(Buffer.from(U.buffer), 34962), componentType: 5126, count: n, type: 'VEC2' }) - 1;
    prims.push({ attributes, material: material(mat) }); total += ts.length;
  }
  meshes.push({ name, primitives: prims }); nodes.push({ name, mesh: meshes.length - 1 });
  console.log(name, '<-', id, t.tris.length, 'tris, size', (t.mx[0] - t.mn[0]).toFixed(1), (t.mx[1] - t.mn[1]).toFixed(1), (t.mx[2] - t.mn[2]).toFixed(1));
}
const binBuf = Buffer.concat(bin);
const gl = { asset: { version: '2.0', generator: 'boom pack-town-trees' }, scene: 0, scenes: [{ nodes: nodes.map((_, i) => i) }], nodes, meshes, materials, accessors, bufferViews: views, buffers: [{ byteLength: binBuf.length }],
  ...(textures.length ? { textures, images, samplers: [{ magFilter: 9729, minFilter: 9987, wrapS: 10497, wrapT: 10497 }] } : {}) };
let js = Buffer.from(JSON.stringify(gl)); js = Buffer.concat([js, Buffer.alloc((4 - js.length % 4) % 4, 32)]);
const head = Buffer.alloc(12); head.writeUInt32LE(0x46546C67, 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(12 + 8 + js.length + 8 + binBuf.length, 8);
const ch = (len, type) => { const b = Buffer.alloc(8); b.writeUInt32LE(len, 0); b.writeUInt32LE(type, 4); return b; };
fs.writeFileSync(out, Buffer.concat([head, ch(js.length, 0x4E4F534A), js, ch(binBuf.length, 0x004E4942), binBuf]));
console.log('wrote', out, (fs.statSync(out).size/1e6).toFixed(2), 'MB', total, 'tris');
