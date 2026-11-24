// Profiling only: node_modules/.bin/electron tools/profile-frame.js (under xvfb-run). Same seeded scene as bench-electron.js;
// for each preset in PROF_PRESETS and each view, splits one frame into: shadow pass, main scene, gun, post passes
// (calls / tris / ms, with a GPU sync after each so software GL gives a rough split), and lists the heaviest visible meshes.
const { app, BrowserWindow } = require('electron');
const path = require('path');
app.commandLine.appendSwitch('force-device-scale-factor', process.env.BENCH_DPR || '2');
app.commandLine.appendSwitch('ignore-gpu-blocklist');
process.env.PORT = '0'; process.env.HOST = '127.0.0.1';
const { server } = require(path.join(__dirname, '..', 'server.js'));
app.whenReady().then(async () => {
  if (!server.listening) await new Promise(r => server.once('listening', r));
  const win = new BrowserWindow({ width: 1512, height: 982, show: true, webPreferences: { backgroundThrottling: false, contextIsolation: false, sandbox: false, preload: path.join(__dirname, 'bench-preload.js') } });
  win.webContents.on('console-message', (e, lvl, msg) => { if (lvl >= 3) console.log('PAGE', msg.slice(0, 300)); });
  await win.loadURL(`http://127.0.0.1:${server.address().port}/`);
  const t0 = Date.now();
  while (Date.now() - t0 < 600000) { if (await win.webContents.executeJavaScript(`!document.getElementById('play').disabled`).catch(() => false)) break; await new Promise(r => setTimeout(r, 1000)); }
  await new Promise(r => setTimeout(r, 25000));
  const r = await win.webContents.executeJavaScript(`(async () => {
    const gl = renderer.getContext(), px = new Uint8Array(4), sync = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    const info = renderer.info.render, rec = {};
    const add = (k, c, t, ms) => { const e = rec[k] || (rec[k] = [0, 0, 0]); e[0] += c; e[1] += t; e[2] += ms; };
    const sm = renderer.shadowMap, smr = sm.render.bind(sm);
    sm.render = function() { sync(); const c = info.calls, t = info.triangles, a = performance.now(); smr(...arguments); sync(); add('shadow', info.calls - c, info.triangles - t, performance.now() - a); };
    const rr = renderer.render.bind(renderer); let inShadowFree = 0;
    renderer.render = function(s, cam) { sync(); const c = info.calls, t = info.triangles, a = performance.now(); rr(s, cam); sync();
      const k = s === scene ? 'scene' : s === vmScene ? 'gun' : 'other'; add(k, info.calls - c, info.triangles - t, performance.now() - a); };
    if (composer) composer.passes.forEach((p, i) => { const pr = p.render.bind(p); const nm = p.constructor.name + i; p.render = function() { sync(); const a = performance.now(); pr(...arguments); sync(); add('pass:' + nm, 0, 0, performance.now() - a); }; });
    const out = { gpu: GPU_NAME, maxPr: MAX_PR, presets: PRESETS.map(p => p.name + '@' + p.pr), runs: [] };
    const want = ${process.env.PROF_PRESETS || '[0, 2]'};
    const drsK = ${process.env.PROF_DRS_K || 0}; if (drsK && typeof DRS !== 'undefined') DRS.k = drsK;   // e.g. 0.5 = what Auto starts at on a Retina Mac
    for (const i of want) {
      applyPreset(i);
      for (const [vn, p, at] of [['centre', [22, 9, 22], [0, 1, 0]], ['ground', [-20, 1.7, 5], [20, 1.5, 5]], ['corner-out', [-28, 1.7, -28], [-60, 1.5, -40]]]) {
        camera.position.set(...p); camera.lookAt(...at); camera.updateMatrixWorld(); camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
        { const f = new THREE.Vector3(at[0] - p[0], 0, at[2] - p[2]).normalize(), r = new THREE.Vector3(-f.z, 0, f.x);
          bots.forEach((b, k) => { if (k > 7) return; b.group.visible = true; b.pos.set(p[0], 0, p[2]).addScaledVector(f, 6 + k*7).addScaledVector(r, (k % 2 ? 1 : -1)*(1 + k*.6)); b.group.position.copy(b.pos);
            if (typeof charLodApply === 'function') charLodApply(b, typeof charLodLevel === "function" ? charLodLevel(b.pos.distanceTo(camera.position)) : b.pos.distanceTo(camera.position) > CHAR_LOD_D); }); }
        for (let k = 0; k < 3; k++) { renderFrame(1/60); sync(); }
        for (const k in rec) delete rec[k];
        const N = 3; let tot = 0;
        for (let k = 0; k < N; k++) { renderer.shadowMap.needsUpdate = true; const a = performance.now(); renderFrame(1/60); sync(); tot += performance.now() - a; }
        const split = {}; for (const k in rec) split[k] = rec[k].map((v, j) => j === 2 ? +(v/N).toFixed(1) : Math.round(v/N));
        out.runs.push({ preset: i + ' ' + PRESETS[i].name + '@' + PRESETS[i].pr + ' shadow' + PRESETS[i].shadow, view: vn, buf: renderer.domElement.width + 'x' + renderer.domElement.height, frameMs: +(tot/N).toFixed(1), split });
      }
    }
    // heaviest things in the scene (centre view, preset 0): by name/material, summed
    applyPreset(want[0]); camera.position.set(22, 9, 22); camera.lookAt(0, 1, 0); camera.updateMatrixWorld();
    const fr = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    const agg = new Map(); let casters = 0, castTris = 0;
    scene.traverseVisible(o => { if (!o.isMesh || !o.geometry) return; const g = o.geometry, n = o.isInstancedMesh ? o.count : 1, t = (g.index ? g.index.count : g.attributes.position.count)/3*n;
      if (o.castShadow) { casters++; castTris += t; }
      let p = o, label = o.name; while (!label && p.parent) { p = p.parent; label = p.name; } label = (label || o.material.type) + (o.isSkinnedMesh ? ' [skin]' : '') + (o.isInstancedMesh ? ' [inst]' : '');
      const inV = o.frustumCulled === false || (g.boundingSphere || g.computeBoundingSphere() || g.boundingSphere) && fr.intersectsSphere(new THREE.Sphere().copy(g.boundingSphere).applyMatrix4(o.matrixWorld));
      const e = agg.get(label) || { meshes: 0, tris: 0, inView: 0, cast: 0 }; e.meshes++; e.tris += t; if (inV) e.inView += t; if (o.castShadow) e.cast += t; agg.set(label, e); });
    out.heavy = [...agg.entries()].sort((a, b) => b[1].tris - a[1].tris).slice(0, 25).map(([k, v]) => [k, v.meshes, Math.round(v.tris), Math.round(v.inView), Math.round(v.cast)]);
    out.casters = [casters, Math.round(castTris)];
    out.mem = renderer.info.memory; out.programs = renderer.info.programs.length;
    return out; })()`);
  console.log('PROF ' + JSON.stringify(r));
  app.quit();
});
