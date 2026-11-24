// Look-dev only: node_modules/.bin/electron tools/look-shots.js (under xvfb-run). Loads the game once at 1x, then
// renders fixed views for each variant in LOOK_VARIANTS (JSON list of [name, js]) into LOOK_OUT/<name>-<view>.png.
const { app, BrowserWindow } = require('electron');
const path = require('path'), fs = require('fs');
app.commandLine.appendSwitch('force-device-scale-factor', '1');
app.commandLine.appendSwitch('ignore-gpu-blocklist');
process.env.PORT = '0'; process.env.HOST = '127.0.0.1';
const { server } = require(path.join(__dirname, '..', 'server.js'));
app.whenReady().then(async () => {
  if (!server.listening) await new Promise(r => server.once('listening', r));
  const win = new BrowserWindow({ width: 1200, height: 760, show: true, webPreferences: { backgroundThrottling: false, contextIsolation: false, sandbox: false, preload: path.join(__dirname, 'bench-preload.js') } });
  win.webContents.on('console-message', (e, lvl, msg) => { if (lvl >= 3) console.log('PAGE', msg.slice(0, 300)); });
  await win.loadURL(`http://127.0.0.1:${server.address().port}/`);
  const t0 = Date.now();
  while (Date.now() - t0 < 600000) { if (await win.webContents.executeJavaScript(`!document.getElementById('play').disabled`).catch(() => false)) break; await new Promise(r => setTimeout(r, 1000)); }
  await new Promise(r => setTimeout(r, 20000));
  const out = process.env.LOOK_OUT || '/tmp/look', views = JSON.parse(process.env.LOOK_VIEWS || '[["sun",[30,2.2,30],[0,0,0]],["away",[-30,2.2,-30],[0,1,0]]]');
  fs.mkdirSync(out, { recursive: true });
  for (const [name, js] of JSON.parse(process.env.LOOK_VARIANTS || '[["base",""]]')) {
    await win.webContents.executeJavaScript(`(() => { ${js}; return 1; })()`).catch(e => console.log('ERR', name, e.message));
    for (const [vn, p, at] of views) {
      const b64 = await win.webContents.executeJavaScript(`(() => { applyPreset(${+(process.env.LOOK_PRESET || 0)}); ${process.env.LOOK_AFTER ? js : ''}; camera.position.set(${p}); camera.lookAt(${at}); camera.updateMatrixWorld(); for (let k = 0; k < 4; k++) { updatePost(1/60); renderFrame(1/60); }
        const gl = renderer.getContext(), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, px = new Uint8Array(w*h*4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
        const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), im = x.createImageData(w, h);
        for (let y = 0; y < h; y++) im.data.set(px.subarray((h - 1 - y)*w*4, (h - y)*w*4), y*w*4);
        x.putImageData(im, 0, 0); return c.toDataURL('image/jpeg', .85).split(',')[1]; })()`).catch(e => { console.log('ERR shot', e.message); return ''; });
      if (b64) fs.writeFileSync(path.join(out, `${name}-${vn}.jpg`), Buffer.from(b64, 'base64'));
      console.log('SHOT', name, vn);
    }
  }
  app.quit();
});
