// Start-to-finish Boom Arena playtest (Playwright + Electron) on the box.
// usage: xvfb-run -a -s '-screen 0 1280x720x24' node tools/e2e-playtest.mjs
import { _electron } from 'playwright-core';
import { createRequire } from 'module';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const OUT = process.env.OUT || '/tmp/e2e-19';
const electronPath = require('electron');
fs.mkdirSync(OUT, { recursive: true });

const errors = [];
const log = [];
const say = (m) => { const s = `[${((Date.now() - t0) / 1000).toFixed(1)}s] ${m}`; console.log(s); log.push(s); };
const t0 = Date.now();
const QUICK = process.env.QUICK === '1';

const app = await _electron.launch({
  executablePath: electronPath,
  args: [path.join(__dirname, 'e2e-harness.js')],
  env: {
    ...process.env,
    BENCH_Q: process.env.BENCH_Q || 'high',
    BENCH_MAP: 'island',
    PORT: '0',
    HOST: '127.0.0.1',
    SIZE: process.env.SIZE || '1280x720',
  },
  timeout: 120000,
});
app.process().stdout.on('data', d => process.stdout.write(d));
app.process().stderr.on('data', d => process.stderr.write(d));

const win = await app.firstWindow();
win.on('console', msg => {
  const t = msg.type();
  const text = msg.text();
  if (t === 'error' || t === 'warning') {
    errors.push({ t, text: text.slice(0, 500) });
    say(`CONSOLE ${t}: ${text.slice(0, 240)}`);
  }
});
win.on('pageerror', err => { errors.push({ t: 'pageerror', text: String(err) }); say('PAGEERROR ' + err); });
win.on('requestfailed', req => {
  const u = req.url();
  if (!/\.(map)$/.test(u) && !u.includes('favicon')) {
    errors.push({ t: 'failed', text: u + ' ' + (req.failure() && req.failure().errorText) });
    say('FAIL ' + u);
  }
});

const js = (code, arg) => win.evaluate(code, arg);
const shot = async (name) => {
  const p = path.join(OUT, name + '.png');
  await win.screenshot({ path: p, timeout: 30000 });
  say('SHOT ' + name);
  return p;
};
const wait = (ms) => new Promise(r => setTimeout(r, ms));

// wait until Play is enabled (world built)
say('waiting for lobby…');
const readyT0 = Date.now();
let ready = false;
while (Date.now() - readyT0 < 600000) {
  try {
    ready = await js(() => {
      const el = document.getElementById('play') || document.getElementById('lbPlay');
      return !!(el && !el.disabled);
    });
  } catch (e) { ready = false; }
  if (ready) break;
  await wait(1000);
}
say('READY ' + ((Date.now() - readyT0) / 1000).toFixed(0) + 's  playEnabled=' + ready);

const lobbyInfo = await js(() => ({
  build: window.BOOM_BUILD || null,
  quality: typeof QUALITY !== 'undefined' ? QUALITY : null,
  title: document.title,
  lobby: !!(window.BoomLobby && BoomLobby.isOpen && BoomLobby.isOpen()),
  playDisabled: !!(document.getElementById('play') && document.getElementById('play').disabled),
  ops: typeof OP_IDS !== 'undefined' ? OP_IDS.length : 0,
  sw: !!(navigator.serviceWorker && navigator.serviceWorker.controller),
  hasFir: typeof boomHas === 'function' && boomHas('props/real_fir.glb'),
  hasOak: typeof boomHas === 'function' && boomHas('props/real_oak.glb'),
})).catch(e => ({ err: String(e) }));
say('LOBBY ' + JSON.stringify(lobbyInfo));
await shot('00_lobby');

// start the match
await js(() => { (document.getElementById('lbPlay') || document.getElementById('play')).click(); return 1; });
await wait(4000);
const midAir = await js(() => ({
  st: player && player.br && player.br.st,
  pos: player && player.pos && player.pos.toArray(),
  plane: !!(typeof BR !== 'undefined' && BR.state),
  brState: typeof BR !== 'undefined' && BR.state,
}));
say('AFTER PLAY ' + JSON.stringify(midAir));
await shot('01_plane');

// jump, fall, chute, land (sped-up but same code paths)
const drop = await js(() => {
  const out = { steps: [] };
  try {
    if (player.br && player.br.st === 'plane' && typeof brJump === 'function') { brJump(player); out.steps.push('jump:' + player.br.st); }
    if (player.br && player.br.st === 'fall' && typeof brChute === 'function') { brChute(player); out.steps.push('chute:' + player.br.st); }
    // land at Central City plaza
    const x = 0, z = 8;
    const gy = (typeof isleH === 'function') ? isleH(x, z) : 0;
    if (typeof brLand === 'function') brLand(player, gy);
    if (player.br) { player.br.st = 'ground'; player.brZone = 'island'; if (player.br.canopy) player.br.canopy.visible = false; }
    if (typeof BR !== 'undefined' && BR.planeMesh) BR.planeMesh.visible = false;
    player.pos.set(x, gy, z); player.velY = 0; player.onGround = true;
    if (player.vel) { player.vel.x = player.vel.z = 0; }
    yaw = 0; pitch = 0;
    out.land = { gy, st: player.br && player.br.st, pos: player.pos.toArray() };
  } catch (e) { out.err = String(e && e.stack || e); }
  return out;
});
say('DROP ' + JSON.stringify(drop));
await wait(2000);
await shot('02_landed_city_plaza');

// generic "go here, look there, wait, screenshot" using the game's own camera (no hijack)
const go = async (name, x, z, tx, tz, pitchOpt = 0, yAdd = 0) => {
  const info = await js(({ x, z, tx, tz, pitchOpt, yAdd }) => {
    const gy = ((typeof isleH === 'function') ? isleH(x, z) : 0) + yAdd;
    if (player.br) { player.br.st = 'ground'; player.brZone = 'island'; if (player.br.canopy) player.br.canopy.visible = false; }
    if (typeof BR !== 'undefined' && BR.planeMesh) BR.planeMesh.visible = false;
    player.pos.set(x, gy, z);
    player.velY = 0; player.onGround = true;
    if (player.vel) { player.vel.x = player.vel.z = 0; }
    yaw = Math.atan2(-(tx - x), -(tz - z));
    pitch = pitchOpt;
    if (typeof ISLE !== 'undefined' && ISLE.treeLod) ISLE.treeLod({ x, z });
    const near = [];
    const q = (typeof queryBoxes === 'function') ? queryBoxes(x - 2, z - 2, x + 2, z + 2, near) : [];
    const floors = q.filter(b => Math.abs(b.maxY - gy) < .4 && (b.maxX - b.minX) > 1 && (b.maxZ - b.minZ) > 1).length;
    const walls = q.filter(b => b.maxY - b.minY > 1.5).length;
    let poi = null;
    if (typeof ISLE !== 'undefined' && ISLE.pois) {
      let bd = 1e9;
      for (const p of ISLE.pois) { const d = Math.hypot(p.x - x, p.z - z); if (d < bd) { bd = d; poi = { id: p.id, name: p.name, y: p.y, d: +d.toFixed(1) }; } }
    }
    const i = renderer && renderer.info && renderer.info.render;
    return {
      pos: player.pos.toArray(), gy, isleH: typeof isleH === 'function' ? isleH(x, z) : null,
      sink: +(gy - (typeof isleH === 'function' ? isleH(x, z) : 0)).toFixed(3),
      st: player.br && player.br.st, boxes: q.length, floors, walls, poi,
      calls: i && i.calls, tris: i && i.triangles, swap: window.__treeSwap || 0,
      yaw, pitch,
    };
  }, { x, z, tx, tz, pitchOpt, yAdd });
  say('GO ' + name + ' ' + JSON.stringify(info));
  await wait(+(process.env.SETTLE || 1800));
  await shot(name);
  return info;
};

// walk a short path of points (0.6 m steps) so we actually pass through a doorway
const walk = async (name, pathPts, look) => {
  for (let i = 0; i < pathPts.length; i++) {
    const [x, z] = pathPts[i];
    const [lx, lz] = look || pathPts[Math.min(i + 1, pathPts.length - 1)];
    await js(({ x, z, lx, lz }) => {
      const gy = (typeof isleH === 'function') ? isleH(x, z) : player.pos.y;
      // prefer standing on a floor slab if one is just under/over the terrain
      let y = gy;
      const near = [];
      if (typeof queryBoxes === 'function') {
        for (const b of queryBoxes(x - .1, z - .1, x + .1, z + .1, near)) {
          if (b.maxY > y - .05 && b.maxY < y + 1.2 && (b.maxX - b.minX) > .3) y = b.maxY;
        }
      }
      if (player.br) player.br.st = 'ground';
      player.pos.set(x, y, z); player.velY = 0; player.onGround = true;
      if (player.vel) { player.vel.x = player.vel.z = 0; }
      yaw = Math.atan2(-(lx - x), -(lz - z));
      pitch = 0;
    }, { x, z, lx, lz });
    await wait(200);
  }
  await wait(800);
  await shot(name);
  const pos = await js(() => player.pos.toArray());
  say('WALK ' + name + ' end ' + JSON.stringify(pos));
};

// ---------- POIs & interiors ----------
// Central City plaza / streets / a doorway + stairs in a mid-rise
await go('03_city_street', 8, 8, -20, -18, 0);
await go('04_city_look_up', 8, 8, 0, -30, -0.35);

// Old Town hotel (isleTown is shifted by POI: -238, -34). Hotel local (-22, 20) → world (-260, -14)
const HX = -238 - 22, HZ = -34 + 20; // -260, -14
// stand in the street south of the hotel looking at the facade
await go('05_oldtown_hotel_ext', HX, HZ + 16, HX, HZ, -0.15);
// walk in through the south door (door at local s, lx=-3) → world x=-263, south wall z=-14+5.5=-8.5
await walk('06_hotel_enter', [
  [HX - 3, HZ + 10],
  [HX - 3, HZ + 7],
  [HX - 3, HZ + 5],
  [HX - 3, HZ + 3],
  [HX - 3, HZ + 1],
  [HX - 3, HZ - 0.5],
], [HX - 3, HZ - 4]);
// inside, look at walls / a corner
await go('07_hotel_interior_wall', HX, HZ + 2, HX - 4, HZ - 2, 0, 0.05);
await go('08_hotel_ceiling', HX, HZ + 2, HX, HZ + 2.1, -0.85, 0.05);
// stairs: local lx=-6.4, lz=-4.25, axis x, dir +1. world start (-266.4, -18.25)
const SX = HX - 6.4, SZ = HZ - 4.25;
// stand south of the flight and look at its side, then walk up
await go('09_hotel_stairs_base', SX + 2.4, SZ + 2.2, SX + 2.4, SZ, 0.15, 0.05);
const stairPath = [];
for (let i = 0; i <= 16; i++) stairPath.push([SX + (i + 0.5) * 0.3, SZ + 2.0]);
await walk('10_hotel_stairs_climb', stairPath, [SX + 8, SZ]);
await go('11_hotel_floor2', SX + 5, SZ + 2.2, SX, SZ, 0.2, 3.15);

// Old Town house (local -38, -15) → (-276, -49)
await go('12_house_ext', -238 - 38, -34 - 15 + 10, -238 - 38, -34 - 15, -0.1);
await go('13_house_interior', -238 - 38, -34 - 15 + 1, -238 - 38 - 4, -34 - 15 - 2, 0, 0.05);
const hsx = -238 - 38 - 5, hsz = -34 - 15 - 3.25;
await go('14_house_stairs', hsx + 2, hsz + 2.1, hsx + 2, hsz, 0.15, 0.05);

if (!QUICK) {
// Suburbia arena (-240, 88), Outpost (384, 96), Yard (24, 240), Depot (48, -232)
await go('15_suburbia', -240, 100, -240, 88, -0.1);
await go('16_outpost', 384, 110, 384, 96, -0.15);
await go('17_yard', 24, 255, 24, 240, -0.1);
await go('18_depot', 48, -218, 48, -232, -0.1);
}

// Forest / hills / road
const forest = await js(() => {
  const list = (typeof ISLE !== 'undefined' && ISLE.trees) || [];
  const s = list[120] || list[40] || list[0];
  return s ? { x: s[0], z: s[1], n: list.length, swap: window.__treeSwap || 0 } : null;
});
say('FOREST ' + JSON.stringify(forest));
if (forest) {
  await go('19_forest', forest.x - 12, forest.z - 10, forest.x, forest.z, -0.2);
  await go('20_forest_close', forest.x - 5, forest.z - 4, forest.x, forest.z, 0.1);
}
if (!QUICK) {
await go('21_road_city', 40, 4, 8, 8, 0);
await go('22_trees_from_road', -80, 40, -120, 70, -0.1);
}

const end = await js(() => {
  const i = renderer && renderer.info && renderer.info.render;
  const mem = renderer && renderer.info && renderer.info.memory;
  const pois = (typeof ISLE !== 'undefined' && ISLE.pois || []).map(p => ({ id: p.id, y: +(p.y || 0).toFixed(2), x: p.x, z: p.z }));
  return {
    build: window.BOOM_BUILD, quality: QUALITY,
    calls: i && i.calls, tris: i && i.triangles,
    geoms: mem && mem.geometries, tex: mem && mem.textures,
    trees: ISLE && ISLE.trees && ISLE.trees.length, swap: window.__treeSwap || 0,
    hasFir: typeof boomHas === 'function' && boomHas('props/real_fir.glb'),
    pois,
    fpsEl: (document.getElementById('fps') && document.getElementById('fps').textContent) || null,
  };
});
say('END ' + JSON.stringify(end));
await shot('23_final');

const report = { ready, lobbyInfo, drop, forest, end, errors, log };
fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2));
say('errors=' + errors.length);
await app.close();
process.exit(0);
