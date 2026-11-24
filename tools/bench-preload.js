// bench only: deterministic Math.random so runs place the same props/bots; optional settings override
const { webFrame } = require('electron');
const set = process.env.BENCH_SETTINGS || '{}', q = process.env.BENCH_Q || 'extreme';
webFrame.executeJavaScript(`(() => { let s = 1234567; Math.random = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  localStorage.setItem('boomRealismGen', '3'); localStorage.setItem('boomQualGen16', '1'); if ('${process.env.BENCH_MAP || ''}') localStorage.setItem('boomMap', '${process.env.BENCH_MAP || ''}'); localStorage.setItem('boomQuality', '${q}');
  localStorage.setItem('boomSettings', JSON.stringify(Object.assign(JSON.parse(localStorage.getItem('boomSettings') || '{}'), ${set}))); })()`);
