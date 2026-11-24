// Headless render benchmark: node_modules/.bin/electron tools/bench-electron.js  (under xvfb-run)
// Emulates a 14" MacBook Pro Retina window (1512x982 @2x), forces the Extreme quality path (no auto-benchmark),
// then times each graphics preset on two fixed views and reports draw calls, triangles and drawing-buffer size.
const { app, BrowserWindow } = require('electron');
const path = require('path');
app.commandLine.appendSwitch('force-device-scale-factor', process.env.BENCH_DPR || '2');
app.commandLine.appendSwitch('ignore-gpu-blocklist');
process.env.PORT = '0'; process.env.HOST = '127.0.0.1';
const { server } = require(path.join(__dirname, '..', 'server.js'));
app.whenReady().then(async () => {
  if (!server.listening) await new Promise(r => server.once('listening', r));
  const win = new BrowserWindow({ width: 1512, height: 982, show: true, webPreferences: { backgroundThrottling: false, contextIsolation: false, sandbox: false, preload: path.join(__dirname, 'bench-preload.js') } });
  const url = `http://127.0.0.1:${server.address().port}/`;
  await win.loadURL(url);   // settings + seeded RNG come from tools/bench-preload.js
  const t0 = Date.now();
  while (Date.now() - t0 < 600000) {
    const ok = await win.webContents.executeJavaScript(`!document.getElementById('play').disabled`).catch(() => false);
    if (ok) break; await new Promise(r => setTimeout(r, 1000));
  }
  if (process.env.BENCH_PLAY) {   // smoke test: press Play and check we're in a live match
    const errs = []; win.webContents.on('console-message', (e, lvl, msg) => { if (lvl >= 3) errs.push(msg.slice(0, 200)); });
    await win.webContents.executeJavaScript(`(document.getElementById('lbPlay') ? document.getElementById('lbPlay').click() : document.getElementById('play').onclick({ clientX: -1, clientY: -1 })); 1`);
    await new Promise(r => setTimeout(r, 4000));
    await win.webContents.executeJavaScript(`window.__prof = {}; for (const n of ['updateBots','updatePlayer','updateHUD','updateNameTags','updateParts','updateTracers','updateView','renderFrame','netTick','brTick','updateGrenades','separate','kcRecord','updatePost','mapFeatures','updateLook']) { const f = window[n]; if (typeof f !== 'function') continue; window[n] = function() { const a = performance.now(); try { return f.apply(this, arguments); } finally { const p = __prof[n] || (__prof[n] = [0, 0]); p[0] += performance.now() - a; p[1]++; } }; } 1`);
    await new Promise(r => setTimeout(r, 8000));
    console.log('BENCH_PROF ' + await win.webContents.executeJavaScript(`JSON.stringify(Object.fromEntries(Object.entries(__prof).map(([k, v]) => [k, +(v[0]/v[1]).toFixed(3)])))`));
    const st = await win.webContents.executeJavaScript(`JSON.stringify({ running, alive: player.alive, fps: document.getElementById('fps').textContent, grassCells: grassCells.length, plantCells: plantCells.length, mb: S.motionBlur, maxPr: MAX_PR })`).catch(e => 'ERR ' + e);
    console.log('BENCH_PLAY ' + st + ' errors=' + JSON.stringify(errs)); app.quit(); return;
  }
  await new Promise(r => setTimeout(r, 30000));   // let async props/plants finish streaming in
  const r = await win.webContents.executeJavaScript(`(async () => { const process = { env: { BENCH_N: '${process.env.BENCH_N || 0}' } };
    const gl = renderer.getContext(), px = new Uint8Array(4), sync = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    const out = { gpu: GPU_NAME, dpr: devicePixelRatio, maxPr: MAX_PR, presets: [] };
    for (let i = 0; i < (${process.env.BENCH_SKIP ? 0 : 1} ? PRESETS.length : 0); i++) {
      applyPreset(i);
      for (const [vn, p, at] of [['centre', [22, 9, 22], [0, 1, 0]], ['ground', [-20, 1.7, 5], [20, 1.5, 5]], ['corner-out', [-28, 1.7, -28], [-60, 1.5, -40]]]) {
        camera.position.set(...p); camera.lookAt(...at); camera.updateMatrixWorld(); camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
        { const f = new THREE.Vector3(at[0] - p[0], 0, at[2] - p[2]).normalize(), r = new THREE.Vector3(-f.z, 0, f.x);   // soldiers in view at 6-55 m, as in a firefight
          bots.forEach((b, k) => { if (k > 7) return; b.group.visible = true; b.pos.set(p[0], 0, p[2]).addScaledVector(f, 6 + k*7).addScaledVector(r, (k % 2 ? 1 : -1)*(1 + k*.6)); b.group.position.copy(b.pos);
            if (typeof charLodApply === 'function') charLodApply(b, typeof charLodLevel === "function" ? charLodLevel(b.pos.distanceTo(camera.position)) : b.pos.distanceTo(camera.position) > CHAR_LOD_D); }); }
        for (let k = 0; k < 3; k++) { renderFrame(1/60); sync(); }
        const t = [];
        for (let k = 0; k < 5; k++) { const a = performance.now(); renderFrame(1/60); sync(); t.push(performance.now() - a); }
        t.sort((a, b) => a - b);
        out.presets.push({ i, view: vn, name: PRESETS[i].name, pr: PRESETS[i].pr, buf: renderer.domElement.width + 'x' + renderer.domElement.height,
          calls: renderer.info.render.calls, tris: renderer.info.render.triangles, ms: +t[2].toFixed(1) });
      }
      if (i >= +(process.env.BENCH_N || 0)) break;
      await new Promise(r => setTimeout(r, 0));
    }
    applyPreset(0); camera.position.set(22, 9, 22); camera.lookAt(0, 1, 0); camera.updateMatrixWorld(); renderFrame(1/60);
    const top = []; scene.traverseVisible(o => { if (o.isMesh && o.geometry) { const g = o.geometry, t = (g.index ? g.index.count : g.attributes.position.count)/3 * (o.isInstancedMesh ? o.count : 1); top.push([o.name || o.material.type, o.isInstancedMesh ? o.count : 1, Math.round(t), o.castShadow]); } });
    top.sort((a, b) => b[2] - a[2]); out.top = top.slice(0, 15); out.sceneTris = top.reduce((a, b) => a + b[2], 0);
    { const byMat = new Map(); let stat = 0, dyn = 0; const dynSet = SHC.dynRoots || new Set();
      scene.traverseVisible(o => { if (!o.isMesh || o.isInstancedMesh) return; let d = false; for (let q = o; q; q = q.parent) if (dynSet.has(q)) { d = true; break; } if (d) { dyn++; return; } stat++; const k = o.material.uuid; byMat.set(k, (byMat.get(k) || 0) + 1); });
      out.diag = { programs: renderer.info.programs.length, staticMeshes: stat, dynMeshes: dyn, staticMaterials: byMat.size, textures: renderer.info.memory.textures, geometries: renderer.info.memory.geometries }; }
    out.settings = { renderScale: S.renderScale, motionBlur: S.motionBlur };
    return out;
  })()`);
  console.log('BENCH ' + JSON.stringify(r));
  if (process.env.BENCH_SHOT) {   // visual A/B: same seeded scene from ground level, read straight from the GL canvas
    const b64 = await win.webContents.executeJavaScript(`(() => { applyPreset(0); camera.position.set(30, 2.2, 30); camera.lookAt(0, 0, 0); camera.updateMatrixWorld(); for (let k = 0; k < 4; k++) renderFrame(1/60);
      const gl = renderer.getContext(), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, px = new Uint8Array(w*h*4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
      const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), im = x.createImageData(w, h);
      for (let y = 0; y < h; y++) im.data.set(px.subarray((h - 1 - y)*w*4, (h - y)*w*4), y*w*4);
      x.putImageData(im, 0, 0); return c.toDataURL('image/png').split(',')[1]; })()`);
    require('fs').writeFileSync(process.env.BENCH_SHOT, Buffer.from(b64, 'base64'));
  }
  app.quit();
});
