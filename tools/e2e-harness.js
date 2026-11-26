// Minimal Electron shell for the e2e playtest: starts the game server and opens a window.
// Driven by tools/e2e-playtest.mjs (Playwright).
const { app, BrowserWindow } = require('electron');
const path = require('path');
app.commandLine.appendSwitch('force-device-scale-factor', '1');
app.commandLine.appendSwitch('ignore-gpu-blocklist');
process.env.PORT = process.env.PORT || '0';
process.env.HOST = process.env.HOST || '127.0.0.1';
const root = path.join(__dirname, '..');
const { server } = require(path.join(root, 'server.js'));
app.whenReady().then(async () => {
  if (!server.listening) await new Promise(r => server.once('listening', r));
  const [W, H] = (process.env.SIZE || '1280x720').split('x').map(Number);
  const win = new BrowserWindow({
    width: W, height: H, show: true, backgroundColor: '#070a12',
    webPreferences: { backgroundThrottling: false, contextIsolation: false, sandbox: false, preload: path.join(__dirname, 'bench-preload.js') }
  });
  win.webContents.on('console-message', (e, lvl, msg) => {
    if (lvl >= 2) console.log('PAGE', (lvl === 2 ? 'WARN' : 'ERR'), String(msg).slice(0, 400));
  });
  await win.loadURL(`http://127.0.0.1:${server.address().port}/`);
});
