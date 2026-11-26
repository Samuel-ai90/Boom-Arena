// Visual QA on the dev box only: xvfb-run node_modules/.bin/electron tools/qa-shots.js
// Loads the game (tools/bench-preload.js: BENCH_MAP, BENCH_Q, BENCH_SETTINGS), presses Play unless NOPLAY, waits WAIT ms,
// then for each [name, js] in SHOTS runs js, waits SETTLE ms and saves OUT/<name>.png. EXPR: run at the end, printed.
const { app, BrowserWindow } = require('electron');
const path = require('path'), fs = require('fs');
app.commandLine.appendSwitch('force-device-scale-factor', '1'); app.commandLine.appendSwitch('ignore-gpu-blocklist');
process.env.PORT = '0'; process.env.HOST = '127.0.0.1';
const root = path.join(__dirname, '..');
const { server } = require(path.join(root, 'server.js'));
app.whenReady().then(async () => {
  if (!server.listening) await new Promise(r => server.once('listening', r));
  const [W, H] = (process.env.SIZE || '1280x720').split('x').map(Number);
  const win = new BrowserWindow({ width: W, height: H, show: true, webPreferences: { backgroundThrottling: false, contextIsolation: false, sandbox: false, preload: path.join(__dirname, 'bench-preload.js') } });
  win.webContents.on('console-message', (e, lvl, msg) => { if (lvl >= 3) console.log('PAGE', msg.slice(0, 300)); });
  await win.loadURL(`http://127.0.0.1:${server.address().port}/`);
  const js = c => win.webContents.executeJavaScript(c).catch(e => 'ERR ' + e);
  const t0 = Date.now();
  while (Date.now() - t0 < 600000) { if (await js(`!document.getElementById('play').disabled`) === true) break; await new Promise(r => setTimeout(r, 1000)); }
  console.log('READY', ((Date.now() - t0)/1000).toFixed(0) + 's');
  if (process.env.PRE) console.log('PRE', await js(process.env.PRE));
  if (!process.env.NOPLAY) await js(`(document.getElementById('lbPlay') || document.getElementById('play')).click(); 1`);
  await new Promise(r => setTimeout(r, +(process.env.WAIT || 15000)));
  const out = process.env.OUT || '/tmp/qa'; fs.mkdirSync(out, { recursive: true });
  for (const [name, code] of JSON.parse(process.env.SHOTS || '[]')) {
    if (code) console.log('JS', name, String(await js(code)).slice(0, 600));
    await new Promise(r => setTimeout(r, +(process.env.SETTLE || 4000)));
    const img = await win.webContents.capturePage(); fs.writeFileSync(path.join(out, name + '.png'), img.toPNG());
  }
  if (process.env.EXPR) console.log('OUT', String(await js(process.env.EXPR)).slice(0, 4000));
  app.quit();
});
