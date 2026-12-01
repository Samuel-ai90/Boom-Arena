// Boom Town (2.7): one small cartoon town for Team Deathmatch.
// Buildings, cars and street props are the CartoCity kit (props/town-kit.glb: "Low Poly City (CartoCity Pack)" by DevPoly3D,
// CC-BY-4.0, textures resized); the trees are cut from "Cartoon City Block" by Jungle Jim (CC-BY-4.0, props/town-trees.glb,
// tools/pack-town-trees.js). The colliders, streets and pavements are built straight away (BUILD.town -> buildTown);
// the models load with the other models at boot (loadTownKit) and land on the colliders laid out here.
//
// Plan (metres, north = -z):  a main street runs north-south (|x| < 5) from the train station to the supermarket,
// a cross street runs east-west (|z| < 4.5), and an end street runs along each end (|z| 21.5..29, the spawns).
// Between them four blocks a side of the main street, split by narrow alleys (|x| 20..23.5). Pavements are raised 15 cm.

// kit pieces (names as three.js loads them): full size [w, h, d] with the front facing +z, and the footprint at body
// height [x0, z0, x1, z1] around the piece's centre (tools: footprints measured from the triangles 0.3-2 m up)
const TOWN_KIT = {
  Cube004: { s: [6.89, 10.91, 3.73], f: [-3.44, -1.87, 2.83, 1.87] },     // purple apartments
  Cube001: { s: [9.5, 6.02, 3.99], f: [-4.54, -2, 4.53, 2] },             // orange cottage
  Cube002: { s: [8.79, 5.72, 2.97], f: [-4.3, -1.48, 4.24, 1.48] },       // yellow cottage
  Cube003: { s: [7.32, 9.78, 5.03], f: [-3.4, -2.51, 3.43, 2.51] },       // mint townhouse
  Cube005: { s: [7.76, 8.15, 5.46], f: [-3.42, -2.73, 3.34, 2.51] },      // blue house
  Cube006: { s: [7.67, 11.08, 4.9], f: [-3.53, -2.45, 3.52, 2.45] },      // yellow apartments
  Cube007: { s: [11.31, 11.31, 5.17], f: [-5.65, -2.58, 5.65, 2.58] },    // peach apartments
  Cube008: { s: [7.2, 10.41, 4.6], f: [-3.31, -2.3, 3.31, 2.3] },
  Cube009: { s: [8.89, 12.85, 5.68], f: [-4.09, -2.84, 4.08, 2.84] },     // orange apartments
  Cube010: { s: [10.46, 11.89, 7.89], f: [-5.23, -3.95, 5.23, 3.53] },    // train station
  Cube011: { s: [13.57, 18.04, 14.6], f: [-6.79, -7.3, 6.79, 6.96] },     // hotel
  Cube012: { s: [6.69, 4.78, 4.69], f: [-3.08, -2.35, 3.02, 1.22] },      // bakery
  Cube013: { s: [16.83, 14.31, 13.68], f: [-7.91, -6.84, 7.94, 6.56] },   // hospital
  Cube014: { s: [10.44, 15.71, 10.43], f: [-5.22, -5.21, 5.22, 5.21] },   // hotel tower
  Cube015: { s: [16.11, 16.11, 16.77], f: [-8.05, -8.38, 8.05, 7.65] },   // bank
  Cube016: { s: [7.97, 11.98, 7.95], f: [-3.98, -3.98, 3.98, 3.98] },
  Cube017: { s: [8.02, 6.42, 6.02], f: [-4.01, -3.01, 4.01, 2.3] },       // restaurant
  Cube018: { s: [30.56, 11.33, 9.15], f: [-15.28, -4.58, 15.28, 3.99] },  // supermarket
  Cube019: { s: [15.29, 10.92, 8.62], f: [-7.65, -4.31, 7.65, 3.58] },    // gym
  Cube020: { s: [10.87, 9.14, 5.5], f: [-5.43, -2.75, 5.43, 2.47] },      // police station
  Cube021: { s: [8.24, 6.01, 6.57], f: [-4.1, -3.29, 4.09, 3.29] },       // gas station (open canopy)
  Cube022: { s: [5.67, 4.05, 2.12], f: [-2.54, -1.06, 2.55, 1.06] },      // bus stop
  Cube023: { s: [7.89, 12.48, 4.27], f: [-3.94, -2.13, 3.24, 2.13] },     // red and navy apartments
  Cube024: { s: [7.26, 10.93, 7.25], f: [-3.63, -3.63, 3.63, 3.63] },
  Cube025: { s: [7.51, 11.88, 4.06], f: [-3.75, -2.03, 3.08, 2.03] },     // green apartments
  Cube026: { s: [8.83, 13.97, 4.78], f: [-4.41, -2.39, 3.62, 2.39] },     // purple and teal apartments
  Cube027: { s: [6.16, 8.23, 4.23], f: [-2.86, -2.11, 2.88, 2.11] },      // black house
  Cube028: { s: [7.54, 10.07, 5.17], f: [-3.49, -2.59, 3.53, 2.59] },     // white house
  Cube029: { s: [7.37, 9.85, 5.06], f: [-3.42, -2.53, 3.45, 2.53] },      // teal house
  Cube030: { s: [8.99, 12.01, 6.17], f: [-4.17, -3.08, 4.21, 3.08] },     // cream house
  Cube031: { s: [7.03, 10.57, 7.02], f: [-3.51, -3.51, 3.51, 3.51] },     // small hotel
  Cube032: { s: [2.31, 2.19, 6.51], f: [-1.16, -3.26, 1.16, 3.26] },      // cars (length along z)
  Cube034: { s: [2.37, 2.05, 7.66], f: [-1.19, -3.83, 1.19, 3.83] },
  Cube035: { s: [1.97, 1.84, 6.2], f: [-0.99, -3.1, 0.99, 3.1] },
  Cube036: { s: [3.14, 4.58, 17.21], f: [-1.57, -8.6, 1.57, 8.6] },      // lorry
  Cube037: { s: [3.21, 4.29, 12.16], f: [-1.61, -6.08, 1.61, 6.08] },     // fire engine
  Plane: { s: [2.05, 1.76, 5.25], f: [-1.02, -2.62, 1.02, 2.62] },        // yellow car
  Cube039: { s: [1.81, 1.91, 4.5], f: [-0.91, -2.25, 0.91, 2.25] },       // police car
  Cube: { s: [0.78, 0.78, 0.78], f: [-0.39, -0.39, 0.39, 0.39] },         // crate
  Cube033: { s: [2.34, 1.22, 0.58], f: [-1.17, -0.29, 1.17, 0.29] },      // red and white road barrier
  Cube040: { s: [1, 1.9, 0.33], f: [-0.43, -0.14, 0.43, 0.14] },          // sign board
  Cylinder001: { s: [0.63, 0.95, 0.63], f: [-0.19, -0.19, 0.19, 0.19] },  // traffic cone
  Cube041: { s: [0.86, 1.39, 0.53], f: [-0.43, -0.27, 0.43, 0.27] },      // recycling bin
  kw_barriers_stand_white__1_: { s: [4.55, 1.23, 1.27], f: [-2.27, -0.64, 2.27, 0.64] },     // trestle barriers
  kw_barriers_stand_white__1_001: { s: [4.55, 1.23, 1.27], f: [-2.27, -0.64, 2.27, 0.64] },
  Cylinder002: { s: [1.15, 1.69, 1.15], f: [-0.58, -0.58, 0.58, 0.58] },  // drums: green, red, yellow, blue
  Cylinder004: { s: [1.15, 1.69, 1.15], f: [-0.58, -0.58, 0.58, 0.58] },
  Cylinder003: { s: [1.15, 1.69, 1.15], f: [-0.58, -0.58, 0.58, 0.58] },
  Cylinder005: { s: [1.15, 1.69, 1.15], f: [-0.58, -0.58, 0.58, 0.58] },
  crate_03: { s: [0.66, 0.66, 0.66], f: [-0.33, -0.33, 0.33, 0.33] },
  crate_03001: { s: [0.65, 0.65, 0.65], f: [-0.33, -0.33, 0.33, 0.33] },
  Cylinder006: { s: [0.88, 0.95, 0.88], f: [-0.44, -0.44, 0.44, 0.44] },  // wooden barrel
  Cube042: { s: [2.03, 2.36, 7.47], f: [-1.02, -3.74, 1.02, 3.74] },      // containers: blue, green, red, yellow
  Cube043: { s: [2.03, 2.36, 7.47], f: [-1.02, -3.74, 1.02, 3.74] },
  Cube044: { s: [2.03, 2.36, 7.47], f: [-1.02, -3.74, 1.02, 3.74] },
  Cube045: { s: [2.03, 2.36, 7.47], f: [-1.02, -3.74, 1.02, 3.74] },
  Cube046: { s: [2.56, 1.05, 0.78], f: [-1.28, -0.39, 1.28, 0.39] },      // jersey barriers: STOP, striped
  Cube047: { s: [2.56, 1.05, 0.78], f: [-1.28, -0.39, 1.28, 0.39] },
};
// sizes the kit gets in the game (its drums are oil-tank sized, its crates are toys)
const TOWN_SCALE = { Cylinder002: .62, Cylinder003: .62, Cylinder004: .62, Cylinder005: .62, Cube: 1.45, crate_03: 1.6, crate_03001: 1.6, Cylinder006: 1.05,
  Cube042: 1.2, Cube043: 1.2, Cube044: 1.2, Cube045: 1.2 };
const TOWN_MIRROR = { Cube017: true };   // its RESTAURANT sign is lettered back to front
const TOWN_PAVE = .15;   // pavement height
// what the props are made of (footsteps, bullet sparks and how far a round gets through, like the old maps' containers
// and crates); anything not listed is concrete
const TOWN_SURF = { Cube032: 'metal', Cube034: 'metal', Cube035: 'metal', Cube036: 'metal', Cube037: 'metal', Plane: 'metal', Cube039: 'metal',
  Cube042: 'metal', Cube043: 'metal', Cube044: 'metal', Cube045: 'metal', Cylinder002: 'metal', Cylinder003: 'metal', Cylinder004: 'metal', Cylinder005: 'metal',
  Cube040: 'metal', Cube041: 'metal', Cube: 'wood', crate_03: 'wood', crate_03001: 'wood', Cylinder006: 'wood', Cube033: 'wood',
  kw_barriers_stand_white__1_: 'wood', kw_barriers_stand_white__1_001: 'wood' };
const TOWN_LAWNS = [];   // [x0, z0, x1, z1] of each block's lawn (grass underfoot)
const townLawn = (x, z) => TOWN_LAWNS.some(([x0, z0, x1, z1]) => x > x0 && x < x1 && z > z0 && z < z1);
const TOWN_PUT = [];     // [piece, x, y, z, yaw, scale]: where the models go once loaded
const TOWN_FACE = { s: 0, e: Math.PI/2, n: Math.PI, w: -Math.PI/2 };

// Put a kit piece down with its centre at (x, z), its front facing `face` (n / s / e / w, or a yaw in radians).
// Buildings and cover get a collider from their footprint; `o.solid === false` skips it, `o.y` lifts it (a stacked container).
function townPut(name, x, z, face, o = {}) {
  const k = TOWN_KIT[name], sc = o.scale || TOWN_SCALE[name] || 1, yaw = typeof face === 'number' ? face : TOWN_FACE[face];
  const y = o.y !== undefined ? o.y : townGround(x, z);
  TOWN_PUT.push([name, x, y - (o.sink === undefined ? .02 : o.sink), z, yaw, sc]);
  if (o.solid === false) return;
  const [x0, z0, x1, z1] = k.f.map(v => v*sc), c = Math.cos(yaw), s = Math.sin(yaw);
  // footprint corners turned by yaw (x' = x cos + z sin, z' = -x sin + z cos)
  let ax = 1e9, az = 1e9, bx = -1e9, bz = -1e9;
  for (const [lx, lz] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) { const wx = lx*c + lz*s, wz = -lx*s + lz*c; ax = Math.min(ax, wx); bx = Math.max(bx, wx); az = Math.min(az, wz); bz = Math.max(bz, wz); }
  const h = (o.h || k.s[1])*sc;
  solid(x + (ax + bx)/2, z + (az + bz)/2, bx - ax, bz - az, h, o.surface || TOWN_SURF[name] || 'concrete', false, y, { noMantle: o.noMantle !== false && h > 2.2, vaultOnly: o.vaultOnly });
}
// the raised pavements: blocks between the streets, and the strips the end buildings stand on
const TOWN_SLABS = [];
for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
  TOWN_SLABS.push([sx > 0 ? 5 : -20, sz > 0 ? 4.5 : -21.5, sx > 0 ? 20 : -5, sz > 0 ? 21.5 : -4.5]);       // inner blocks
  TOWN_SLABS.push([sx > 0 ? 23.5 : -46, sz > 0 ? 4.5 : -21.5, sx > 0 ? 46 : -23.5, sz > 0 ? 21.5 : -4.5]);  // outer blocks
}
TOWN_SLABS.push([-60, 29, 60, 60], [-60, -60, 60, -29]);
// trees (props/town-trees.glb): height and canopy radius in the file (its base is at 0); they're scaled to a set height
const TOWN_TREE = { green: [1.25, .6], green_wide: [2.13, 1.03], green_round: [1.95, .94], autumn: [1.35, .66], autumn_wide: [2.13, 1.03],
  lime: [1.3, .62], lime_wide: [2.14, 1.01], blossom: [1.44, .69] };
const TOWN_TREES = [];   // [kind, x, y, z, yaw, scale]
// Plant a tree h metres tall if its trunk is clear of every collider and its crown (above head height) stays out of walls.
function townTree(kind, x, z, h) {
  const [sh, sr] = TOWN_TREE[kind], sc = h/sh, r = sr*sc*.7, y = townGround(x, z), t = .3;
  for (const b of boxes) {
    if (b.maxY > y + .3 && x > b.minX - t - .2 && x < b.maxX + t + .2 && z > b.minZ - t - .2 && z < b.maxZ + t + .2) return false;
    if (b.maxY > y + 2.4 && b.minY < y + h && x + r > b.minX && x - r < b.maxX && z + r > b.minZ && z - r < b.maxZ) return false;
  }
  TOWN_TREES.push([kind, x, y, z, Math.random()*6.28, sc]);
  solid(x, z, t*2, t*2, h*.42, 'wood', false, y);
  return true;
}
const townGround = (x, z) => TOWN_SLABS.some(([x0, z0, x1, z1]) => x > x0 && x < x1 && z > z0 && z < z1) ? TOWN_PAVE : 0;

function buildTown() {
  const A = ARENA;
  // ---- ground: asphalt everywhere, raised pavement blocks with lawns, road markings ----
  const asphalt = new THREE.MeshStandardMaterial({ color: lin(0x5b6270), roughness: .92 });
  mesh(new THREE.PlaneGeometry(240, 240).rotateX(-Math.PI/2), asphalt, 0, 0, 0, scene, false);
  const tile = mk(256, 0, (g, s) => {
    g.fillStyle = '#b3ada3'; g.fillRect(0, 0, s, s);
    g.fillStyle = '#a8a297'; for (const [x, y] of [[0, 0], [1, 1]]) g.fillRect(x*s/2, y*s/2, s/2, s/2);
    g.strokeStyle = '#948d82'; g.lineWidth = 3; for (let i = 0; i <= 2; i++) { g.beginPath(); g.moveTo(i*s/2, 0); g.lineTo(i*s/2, s); g.stroke(); g.beginPath(); g.moveTo(0, i*s/2); g.lineTo(s, i*s/2); g.stroke(); }
  });
  const paveTex = T(tile, 1, 1); paveTex.anisotropy = MAXANISO;
  const pave = new THREE.MeshStandardMaterial({ map: paveTex, roughness: .9 });
  const curb = new THREE.MeshStandardMaterial({ color: lin(0xcfcac0), roughness: .85 });
  const lawn = new THREE.MeshStandardMaterial({ color: lin(0x78b552), roughness: 1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  const paveGeos = [], curbGeos = [], lawnGeos = [];
  for (const [x0, z0, x1, z1] of TOWN_SLABS) {
    const w = x1 - x0, d = z1 - z0, cx = (x0 + x1)/2, cz = (z0 + z1)/2;
    // top: pavement tiles in world space (2 m squares), so neighbouring blocks line up
    const top = new THREE.PlaneGeometry(w, d).rotateX(-Math.PI/2); top.translate(cx, TOWN_PAVE, cz);
    const uv = top.attributes.uv, p = top.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i)/2, -p.getZ(i)/2);
    paveGeos.push(top);
    // kerb: a light stone edge all round
    for (const [ex, ez, ew, ed] of [[cx, z0 + .12, w, .24], [cx, z1 - .12, w, .24], [x0 + .12, cz, .24, d], [x1 - .12, cz, .24, d]]) curbGeos.push(new THREE.BoxGeometry(ew, TOWN_PAVE + .01, ed).translate(ex, (TOWN_PAVE + .01)/2, ez));
    solid(cx, cz, w, d, TOWN_PAVE, 'concrete', false, 0);
    if (Math.abs(z0) < 30 && Math.abs(z1) < 30) {   // a lawn inside each block (the buildings cover most of it)
      const lx0 = Math.max(x0, -A) + 1.6, lx1 = Math.min(x1, A) - 1.6, lz0 = z0 + 1.6, lz1 = z1 - 1.6;
      TOWN_LAWNS.push([lx0, lz0, lx1, lz1]);
      lawnGeos.push(new THREE.PlaneGeometry(lx1 - lx0, lz1 - lz0).rotateX(-Math.PI/2).translate((lx0 + lx1)/2, TOWN_PAVE + .004, (lz0 + lz1)/2));
    }
  }
  for (const [geos, mat] of [[paveGeos, pave], [curbGeos, curb], [lawnGeos, lawn]]) { const m = mesh(mergeGeos(geos), mat, 0, 0, 0, scene, false); m.matrixAutoUpdate = false; m.updateMatrix(); }
  // markings: dashed centre lines, zebra crossings, stop lines
  const paint = new THREE.MeshStandardMaterial({ color: lin(0xf4f2ea), roughness: .8, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const yellow = new THREE.MeshStandardMaterial({ color: lin(0xf2c230), roughness: .8, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const lines = [], ylines = [], strip = (x, z, w, d, to = lines) => to.push(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI/2).translate(x, .006, z));
  for (let z = -19; z <= 19; z += 4) if (Math.abs(z) > 8) strip(0, z, .18, 2);                     // main street
  for (const sz of [-1, 1]) for (let x = -32; x <= 32; x += 4) if (Math.abs(x) > 8) strip(x, sz*25.25, 2, .18);   // end streets
  for (let x = -32; x <= 32; x += 4) if (Math.abs(x) > 8) { strip(x, -.14, 2, .12, ylines); strip(x, .14, 2, .12, ylines); }   // cross street: double yellow
  for (const sz of [-1, 1]) {
    for (let i = -4; i <= 4; i++) strip(i*1.05, sz*6.4, .55, 2.6);              // zebras across the main street at the crossroads
    for (let i = -4; i <= 4; i++) strip(i*1.05, sz*19.6, .55, 2.6);             // and where it meets the end streets
    for (let i = -3; i <= 3; i++) strip(sz*6.4, i*1.05, 2.6, .55);              // and across the cross street
  }
  { const m = mesh(mergeGeos(lines), paint, 0, 0, 0, scene, false); m.matrixAutoUpdate = false; m.updateMatrix(); }
  { const m = mesh(mergeGeos(ylines), yellow, 0, 0, 0, scene, false); m.matrixAutoUpdate = false; m.updateMatrix(); }
  // invisible edge (the containers and buildings show where it is)
  for (const [x, z, w, d] of [[0, -A - .5, A*2 + 2, 1], [0, A + .5, A*2 + 2, 1], [-A - .5, 0, 1, A*2], [A + .5, 0, 1, A*2]]) solid(x, z, w, d, 30, 'metal', true, 0, { noMantle: true });

  // ---- the buildings ----
  // north end, facing south down the main street: hospital, gym, train station (closes the main street), hotel, bank
  townPut('Cube013', -28.95, -29 - 6.84, 's'); townPut('Cube019', -12.9, -29 - 4.31, 's'); townPut('Cube010', 0, -29 - 3.95, 's');
  townPut('Cube011', 12.05, -29 - 7.3, 's'); townPut('Cube015', 26.9, -29 - 8.38, 's');
  // south end, facing north: small hotel, hotel tower, supermarket (closes the main street), police station, cream house
  townPut('Cube031', -32.2, 29 + 3.51, 'n'); townPut('Cube014', -20.5, 29 + 5.21, 'n'); townPut('Cube018', 0, 29 + 4.58, 'n');
  townPut('Cube020', 20.8, 29 + 2.75, 'n'); townPut('Cube030', 30.9, 29 + 3.08, 'n');
  // inner blocks: a building on the main street, one on the end street by the alley; yards between
  townPut('Cube017', 9.5, -13, 'w');  townPut('Cube012', 16.3, -19.65 + 2.35, 'n');    // NE: restaurant, bakery
  townPut('Cube009', -9.35, -12.6, 'e'); townPut('Cube004', -15.6, -19.65 + 1.87, 'n'); // NW
  townPut('Cube007', -9.1, 13.2, 'e'); townPut('Cube027', -15.9, 6 + 2.11, 'n');        // SW (the black house faces the cross street)
  townPut('Cube005', 9.25, 12.8, 'w'); townPut('Cube025', 15.9, 19.65 - 2.03, 's');     // SE
  // outer blocks: two rows back to back, one facing each street (the far ends run out past the edge)
  townPut('Cube023', 29, -19.65 + 2.13, 'n'); townPut('Cube008', 38.2, -19.65 + 2.3, 'n');
  townPut('Cube003', 28.8, -6.1 - 2.51, 's'); townPut('Cube026', 38.3, -6.1 - 2.39, 's');
  townPut('Cube029', -28.8, -19.65 + 2.53, 'n'); townPut('Cube006', -38.3, -19.65 + 2.45, 'n');
  townPut('Cube001', -29.9, -6.1 - 2, 's'); townPut('Cube028', -40.2, -6.1 - 2.59, 's');
  townPut('Cube002', 29.6, 6.1 + 1.48, 'n'); townPut('Cube016', 39.5, 6.1 + 3.98, 'n');
  townPut('Cube024', 28.6, 19.65 - 3.63, 's');
  townPut('Cube021', -28.4, 19.65 - 3.29, 's', { h: 1.2, solid: false });   // the gas station: walk under the canopy, the pumps are cover
  solid(-28.4, 16.36, 4.8, 1.1, 1.3, 'metal', false, TOWN_PAVE);
  for (const sx of [-1, 1]) solid(-28.4 + sx*3.55, 16.36, .45, .45, 5.6, 'metal', false, TOWN_PAVE);
  solid(-28.4, 16.36, 8.2, 6.6, .8, 'metal', true, TOWN_PAVE + 4.8, { noMantle: true });   // the canopy roof (cover from above, and you hear the roof)
  townPut('Cube024', -39, 6.1 + 3.63, 'n', { scale: 1 });

  // ---- street cover ----
  // main street: the lorry and the fire engine along the kerbs, a police roadblock at the crossroads, parked cars
  townPut('Cube036', -3.1, -11.2, 's');
  townPut('Cube037', 3.1, 12.4, 'n');
  townPut('Cube039', 1.6, -1.4, .55); townPut('kw_barriers_stand_white__1_', -2.2, 2.4, .18, { vaultOnly: true }); townPut('kw_barriers_stand_white__1_001', 6.6, -2.3, Math.PI/2 + .1, { vaultOnly: true });
  for (const [x, z] of [[-.8, -3.9], [.6, 3.6], [3.9, 1.6], [-3.7, .4]]) townPut('Cylinder001', x, z, 0, { solid: false });
  townPut('Plane', 3.55, -15.5, 'n'); townPut('Cube035', -3.4, 15.2, 's');
  for (const [x, z, n] of [[-2.2, -21, 'Cube046'], [11.5, 23.4, 'Cube047'], [6.3, -24.4, 'Cube047'], [-6.6, 24.8, 'Cube046']]) townPut(n, x, z, 's');
  // cross street: parked cars, barriers, containers closing both ends
  townPut('Cube034', -14.5, 2.5, 'e'); townPut('Cube032', 14.2, -2.6, 'w');
  for (const [x, z, n, f] of [[-26.8, -1.2, 'Cube047', 'e'], [27.2, 1.6, 'Cube046', 'w'], [-9.5, -2.2, 'Cube033', 'e'], [10.2, 2.6, 'Cube033', 'w']]) townPut(n, x, z, f);
  for (const sx of [-1, 1]) {
    townPut(sx < 0 ? 'Cube042' : 'Cube044', sx*(A + 1.3), 0, 's', { noMantle: true });
    townPut(sx < 0 ? 'Cube045' : 'Cube043', sx*(A + 1.3), 0, 's', { y: 2.84, noMantle: true });
    for (const sz of [-1, 1]) {   // the end streets' far ends
      townPut(sz*sx < 0 ? 'Cube043' : 'Cube045', sx*(A + 1.3), sz*25.25, 's', { noMantle: true });
      townPut(sz < 0 ? 'Cube042' : 'Cube044', sx*(A + 1.3), sz*25.25, 's', { y: 2.84, noMantle: true });
    }
  }
  // end streets (spawns): a container each side to spawn behind, crates and drums
  townPut('Cube042', -15.5, -25.6, 'e'); townPut('Cube044', 16.5, -24.8, 'e');
  townPut('Cube043', -16.4, 24.9, 'e'); townPut('Cube045', 15.6, 25.6, 'e');
  townPut('Cube022', -10.5, 29 + 1.06, 'n');    // bus stop on the south pavement
  townPut('Cube040', 9.2, -29 + .4, 's', { solid: false });
  for (const [x, z] of [[-26.5, -24], [27.4, 26.6], [24.6, -27.4], [-24.8, 27.6]]) { townPut('Cube', x, z, .3); townPut('crate_03', x + 1.25, z + .2, -.2); townPut('Cube', x + .5, z, .5, { y: .78*1.45 }); }
  // alleys: bins, drums and crates against the walls, room to run past
  for (const sx of [-1, 1]) {
    townPut('Cube041', sx*20.6, -8.2, sx > 0 ? 'e' : 'w'); townPut('Cylinder002', sx*22.8, -12.5, 0); townPut('Cylinder003', sx*22.9, -13.4, 1);
    townPut('crate_03001', sx*20.7, -17, .4); townPut('Cube', sx*20.8, 9.4, .2); townPut('Cube', sx*20.8, 10.6, -.3);
    townPut('Cylinder004', sx*22.8, 14.4, 0); townPut('Cylinder005', sx*22.9, 15.4, 0); townPut('Cylinder006', sx*20.7, 18.4, 0);
  }
  // yards inside the inner blocks: low cover
  townPut('Cube047', 15.3, -9.2, 'n'); townPut('Cube', 13.6, -12.4, .4); townPut('Cylinder002', 17.4, -12.7, 0);
  townPut('Cube046', -15.6, -9.6, 'n'); townPut('crate_03', -13.4, -12.8, .2); townPut('Cylinder005', -17.5, -13.2, 0);
  townPut('Cube046', -15.2, 12.6, 's'); townPut('Cube', -17.6, 16.6, .3); townPut('Cylinder004', -13.2, 17.2, 0);
  townPut('Cube047', 15.5, 10.4, 's'); townPut('crate_03001', 13.4, 13.4, .5); townPut('Cylinder003', 17.6, 14, 0);
  townPut('Cube041', 6.2, 22.1, 'n'); townPut('Cube041', -6.2, -22.1, 's');

  // ---- trees: yards, back gardens, the pavements where the yards open onto the streets ----
  const KINDS = ['green', 'lime_wide', 'autumn', 'green_round', 'blossom', 'lime', 'autumn_wide', 'green_wide'];
  let ki = 0, planted = 0, tried = 0;
  for (const [x, z, h] of [
    [16.8, -7.2, 5.4], [17.6, -13.6, 5], [13.6, -7, 5], [-16.8, -7.2, 5.4], [-17.6, -13, 5], [-13.4, -7.2, 5],   // inner yards
    [-17.2, 19.4, 5.4], [-14, 19.6, 5], [-17.6, 11.6, 5], [17.4, 7.4, 5.4], [13.2, 7.4, 5], [17.6, 12.2, 5],
    [26.5, -13.2, 6], [32, -13.2, 6.4], [-26.5, -12.4, 6], [-32, -12.4, 6.2], [26, 10.8, 6], [32.5, 10.8, 6.4], [-27, 8.5, 6], [-31.5, 9.2, 6.2],   // back gardens
    [15.6, -5.2, 5.6], [-15.6, -5.2, 5.6], [15.6, 5.2, 5.6], [-15.6, 5.2, 5.6],                                  // where yards open onto the cross street
    [10, -20.8, 5.6], [-10.5, -20.8, 5.6], [11, 20.8, 5.6], [-11.5, 20.8, 5.6],                                   // end streets, block side
  ]) { tried++; if (townTree(KINDS[ki % KINDS.length], x, z, h*(.92 + Math.random()*.16))) { planted++; ki++; } }
  TOWN_TREES.tried = tried;
}

// Load the kit and put every piece where buildTown said. A piece used once becomes one baked mesh; one used
// many times becomes an InstancedMesh. Resolves with the number of meshes added.
function loadTownKit() {
  if (MAP_ID !== 'town' || !TOWN_PUT.length) return Promise.resolve(0);
  const trees = loadTownTrees();
  return new Promise(res => new THREE.GLTFLoader().load('props/town-kit.glb', gl => {
    gl.scene.updateMatrixWorld(true);
    const root = gl.scene.getObjectByName('RootNode') || gl.scene, kit = {}, box = new THREE.Box3(), _b = new THREE.Box3();
    for (const p of root.children) {
      const parts = []; box.makeEmpty();
      p.traverse(o => { if (!o.isMesh) return; const g = o.geometry.clone().applyMatrix4(o.matrixWorld); g.computeBoundingBox(); box.union(_b.copy(g.boundingBox)); parts.push({ g, m: o.material }); });
      if (!parts.length) continue;
      const c = box.getCenter(new THREE.Vector3());
      for (const q of parts) {
        q.g.translate(-c.x, -box.min.y, -c.z);
        if (TOWN_MIRROR[p.name]) {   // mirror in x, and turn the triangles round so their fronts stay fronts
          q.g.scale(-1, 1, 1); const ix = q.g.index;
          if (ix) for (let i = 0; i < ix.count; i += 3) { const b = ix.getX(i + 1); ix.setX(i + 1, ix.getX(i + 2)); ix.setX(i + 2, b); }
        }
        const m = q.m; if (m.map) { m.map.anisotropy = MAXANISO; m.defines = Object.assign(m.defines || {}, { CRISP_MAP: '' }); m.needsUpdate = true; }
        m.envMapIntensity = .5; m.roughness = Math.max(m.roughness, .85); m.metalness = 0;
      }
      kit[p.name] = parts;
    }
    const by = new Map();
    for (const u of TOWN_PUT) { if (!kit[u[0]]) continue; if (!by.has(u[0])) by.set(u[0], []); by.get(u[0]).push(u); }
    const o = new THREE.Object3D(), _v = new THREE.Vector3(); let n = 0;
    for (const [name, list] of by) {
      const mats = list.map(([, x, y, z, yaw, s]) => { o.position.set(x, y, z); o.rotation.set(0, yaw, 0); o.scale.setScalar(s); o.updateMatrix(); return o.matrix.clone(); });
      for (const q of kit[name]) {
        let m;
        if (list.length === 1) { m = new THREE.Mesh(q.g.clone().applyMatrix4(mats[0]), q.m); m.matrixAutoUpdate = false; }
        else {
          const g = q.g.clone(); g.computeBoundingSphere();
          m = new THREE.InstancedMesh(g, q.m, list.length); mats.forEach((mt, i) => m.setMatrixAt(i, mt)); m.instanceMatrix.needsUpdate = true;
          // bounds around every copy, so the whole set culls as one
          const bb = new THREE.Box3(); for (const mt of mats) bb.expandByPoint(_v.setFromMatrixPosition(mt));
          const sph = new THREE.Sphere(); bb.getBoundingSphere(sph); sph.radius += g.boundingSphere.radius*Math.max(...list.map(u => u[5])) + g.boundingSphere.center.length();
          g.boundingSphere = sph;
        }
        m.castShadow = true; m.receiveShadow = true; m.name = 'town:' + name;
        scene.add(m); n++;
      }
    }
    trees.then(t => res(n + t));
  }, undefined, e => { console.warn('town kit failed', e); trees.then(res); }));
}
// one InstancedMesh per tree kind and material, bounded around all its copies
function loadTownTrees() {
  if (!TOWN_TREES.length) return Promise.resolve(0);
  return new Promise(res => new THREE.GLTFLoader().load('props/town-trees.glb', gl => {
    const o = new THREE.Object3D(), _v = new THREE.Vector3(); let n = 0;
    for (const kind of Object.keys(TOWN_TREE)) {
      const node = gl.scene.getObjectByName(kind), list = TOWN_TREES.filter(t => t[0] === kind); if (!node || !list.length) continue;
      const mats = list.map(([, x, y, z, yaw, s]) => { o.position.set(x, y - .02, z); o.rotation.set(0, yaw, 0); o.scale.setScalar(s); o.updateMatrix(); return o.matrix.clone(); });
      node.traverse(q => {
        if (!q.isMesh) return;
        const g = q.geometry; g.computeBoundingSphere(); const m = q.material; if (m.map) m.map.anisotropy = MAXANISO; m.envMapIntensity = .4; m.metalness = 0;
        const im = new THREE.InstancedMesh(g, m, list.length); mats.forEach((mt, i) => im.setMatrixAt(i, mt)); im.instanceMatrix.needsUpdate = true;
        const bb = new THREE.Box3(); for (const mt of mats) bb.expandByPoint(_v.setFromMatrixPosition(mt));
        const sph = new THREE.Sphere(); bb.getBoundingSphere(sph); sph.radius += (g.boundingSphere.radius + g.boundingSphere.center.length())*Math.max(...list.map(t => t[5]));
        g.boundingSphere = sph; im.castShadow = im.receiveShadow = true; im.name = 'town:tree:' + kind; scene.add(im); n++;
      });
    }
    res(n);
  }, undefined, e => { console.warn('town trees failed', e); res(0); }));
}
