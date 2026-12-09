// Reloj virtual: el tiempo de la página solo avanza cuando lo pedimos (para grabar a 30 fps sin tirones)
window.__vt = (function () {
  const vt = { t: 0 }, base = Date.now(), timers = new Map(); let id = 1, raf = [];
  const RD = Date;
  function FD(...a) { return a.length ? new RD(...a) : new RD(base + vt.t); }
  FD.prototype = RD.prototype; FD.now = () => base + vt.t; FD.parse = RD.parse; FD.UTC = RD.UTC;
  window.Date = FD;
  performance.now = () => vt.t;
  window.setTimeout = (fn, d, ...a) => { const i = id++; timers.set(i, { at: vt.t + (+d || 0), fn, a, rep: 0 }); return i; };
  window.setInterval = (fn, d, ...a) => { const i = id++; timers.set(i, { at: vt.t + Math.max(+d || 0, 4), fn, a, rep: Math.max(+d || 0, 4) }); return i; };
  window.clearTimeout = window.clearInterval = (i) => timers.delete(i);
  window.requestAnimationFrame = (fn) => { const i = id++; raf.push([i, fn]); return i; };
  window.cancelAnimationFrame = (i) => { raf = raf.filter((x) => x[0] !== i); };
  const seen = new WeakMap();
  const svgs = new WeakMap();
  function smil() {
    let l = []; try { l = document.querySelectorAll('svg'); } catch (e) { return; }
    for (const s of l) { if (s.ownerSVGElement || !s.querySelector('animate,animateTransform,animateMotion,set')) continue;
      let k = svgs.get(s); if (!k) { k = { t0: vt.t, s0: s.getCurrentTime() }; svgs.set(s, k); }
      try { s.pauseAnimations(); s.setCurrentTime(k.s0 + (vt.t - k.t0) / 1000); } catch (e) { /* */ } }
  }
  function anims() {
    smil();
    let list = []; try { list = document.getAnimations(); } catch (e) { /* */ }
    for (const a of list) {
      let s = seen.get(a);
      if (!s) { s = { t0: vt.t, c0: a.currentTime || 0 }; seen.set(a, s); }
      const ct = s.c0 + (vt.t - s.t0) * (a.playbackRate || 1);
      const end = a.effect ? a.effect.getComputedTiming().endTime : 0;
      try { if (end !== Infinity && ct >= end) a.finish(); else { if (a.playState !== 'paused') a.pause(); a.currentTime = ct; } } catch (e) { /* */ }
    }
  }
  vt.advance = function (dt) {
    const target = vt.t + dt; let guard = 0;
    for (;;) {
      let next = null;
      for (const [i, x] of timers) if (x.at <= target && (!next || x.at < next[1].at)) next = [i, x];
      if (!next || guard++ > 5000) break;
      const [i, x] = next; vt.t = Math.max(vt.t, x.at);
      if (x.rep) x.at += x.rep; else timers.delete(i);
      try { typeof x.fn === 'function' ? x.fn(...x.a) : eval(x.fn); } catch (e) { console.error(e); }
      anims();
    }
    vt.t = target;
    const r = raf; raf = []; for (const [, fn] of r) { try { fn(vt.t); } catch (e) { console.error(e); } }
    anims();
  };
  vt.anims = anims;
  return vt;
})();
