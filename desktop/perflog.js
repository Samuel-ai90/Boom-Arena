// Injected by the perf-log mode (desktop/main.js, BOOM_PERFLOG): measures a live match for `secs` seconds while the
// view turns slowly (turn = 1), then a few seconds with a GPU sync after every frame. Returns a JSON string.
// force >= 0 pins that preset (and k > 0 a render-scale factor) with automatic quality switched off.
function perflogRun(secs, turn, force, k, expr) {
  if (force >= 0) { window.trackPerf = () => {}; frameCap = 0; applyPreset(force); if (k > 0 && typeof DRS !== 'undefined') { DRS.k = k; pixelRatio = drsPr(PRESETS[preset].pr); applyPixelRatio(); } }
  let exprOut = null; if (expr) try { exprOut = String((0, eval)(expr)); } catch (e) { exprOut = 'error: ' + e.message; }
  return new Promise(done => {
    const gl = renderer.getContext(), tq = gl.getExtension('EXT_disjoint_timer_query_webgl2');
    const fences = [], lag = [], inflight = []; let frameT0 = 0;
    const iv = [], cpu = [], gpu = [], sync = [], calls = [], tris = [], pend = [];
    let longTasks = 0, longMs = 0, last = 0, phase = 'run';
    try { new PerformanceObserver(l => { for (const e of l.getEntries()) { longTasks++; longMs += e.duration; } }).observe({ entryTypes: ['longtask'] }); } catch (e) {}
    const rf = window.renderFrame, of = window.frame;
    window.renderFrame = function (dt) {
      const t = performance.now(); if (last) iv.push(t - last); last = t;
      if (turn && running) { yaw += dt*.8; pitch = Math.sin(t/1700)*.12; }
      let q = null; if (tq && phase === 'run' && pend.length < 6) { q = gl.createQuery(); gl.beginQuery(tq.TIME_ELAPSED_EXT, q); }
      rf.apply(this, arguments);
      if (q) { gl.endQuery(tq.TIME_ELAPSED_EXT); pend.push(q); }
      // GPU lag: from the start of this frame (when the mouse movement was read) to the GPU finishing it
      // frames still in flight on the GPU when this one starts (2+ means a queue: the screen trails the mouse)
      for (let i = fences.length - 1; i >= 0; i--) { const f = fences[i]; if (gl.getSyncParameter(f.s, gl.SYNC_STATUS) === gl.SIGNALED) { if (phase === 'run') lag.push(t - f.t0); gl.deleteSync(f.s); fences.splice(i, 1); } }
      if (phase === 'run') inflight.push(fences.length);
      if (fences.length < 8) fences.push({ s: gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0), t0: frameT0 || t });
      for (let i = pend.length - 1; i >= 0; i--) { const p = pend[i]; if (gl.getQueryParameter(p, gl.QUERY_RESULT_AVAILABLE)) { if (!gl.getParameter(tq.GPU_DISJOINT_EXT)) gpu.push(gl.getQueryParameter(p, gl.QUERY_RESULT)/1e6); gl.deleteQuery(p); pend.splice(i, 1); } }
      if (phase === 'sync') { const a = performance.now(); gl.finish(); sync.push(performance.now() - t); }
      calls.push(perfCalls); tris.push(perfTris);
    };
    window.frame = function (t, u) { const a = performance.now(); frameT0 = a; of.apply(this, arguments); if (phase === 'run') cpu.push(performance.now() - a); };
    const pct = (a, p) => { if (!a.length) return null; const s = a.slice().sort((x, y) => x - y); return +s[Math.min(s.length - 1, Math.floor(s.length*p))].toFixed(2); };
    const avg = a => a.length ? +(a.reduce((x, y) => x + y, 0)/a.length).toFixed(2) : null;
    setTimeout(() => {
      const runIv = iv.slice(), runCalls = calls.slice(), runTris = tris.slice();
      phase = 'sync';
      setTimeout(() => {
        window.renderFrame = rf; window.frame = of;
        const P = PRESETS[preset] || {};
        done(JSON.stringify({
          gpuName: GPU_NAME, screen: [screen.width, screen.height, devicePixelRatio], buf: [renderer.domElement.width, renderer.domElement.height],
          preset: P.name, presetPr: P.pr, pixelRatio, drsK: typeof DRS !== 'undefined' ? +DRS.k.toFixed(3) : null, targetFps, frameCap, fpsLimit: S.fpsLimit, quality: QUALITY, post: !!P.post, shadow: P.shadow,
          running, net: !!NET.on, expr: expr || undefined, exprOut, bench: benchResults, presets: PRESETS.map(p => p.name + '@' + p.pr), map: MAP_ID, secs,
          fps: +(1000/avg(runIv)).toFixed(1), frameMs: { p50: pct(runIv, .5), p90: pct(runIv, .9), p99: pct(runIv, .99), max: pct(runIv, 1) },
          over20ms: runIv.filter(x => x > 20).length, frames: runIv.length,
          cpuMs: { p50: pct(cpu, .5), p90: pct(cpu, .9), p99: pct(cpu, .99) },
          gpuMs: tq ? { p50: pct(gpu, .5), p90: pct(gpu, .9), n: gpu.length } : 'no timer query',
          gpuLagMs: { p50: pct(lag, .5), p90: pct(lag, .9), n: lag.length }, inflight: { avg: avg(inflight), p90: pct(inflight, .9), max: pct(inflight, 1) }, gateSkips: typeof LAT !== 'undefined' ? LAT.skipped : null, syncFrameMs: { p50: pct(sync, .5), p90: pct(sync, .9), n: sync.length },
          draws: avg(runCalls), tris: avg(runTris), longTasks, longMs: Math.round(longMs),
          heapMB: performance.memory ? Math.round(performance.memory.usedJSHeapSize/1048576) : null,
          texMem: renderer.info.memory,
        }));
      }, 4000);
    }, secs*1000);
  });
}
