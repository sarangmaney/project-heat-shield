// Core: stage scaling, clock, tweens, timers, info layer, helpers.
(function () {
  const HS = window.HS = {
    W: 1920, H: 1080, now: 0, t: 0, frozen: false, instant: false,
    scenes: [], si: 0, ki: -1, tweens: [], timers: [], img: {}, geo: {},
    prevScene: null, prevA: { v: 0 }
  };
  const $ = HS.$ = (s) => document.querySelector(s);
  const EASE = {
    lin: x => x,
    io: x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2,
    out: x => 1 - Math.pow(1 - x, 3),
    in: x => x * x * x,
    io2: x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2
  };
  HS.ease = EASE;

  // ---- tweens -------------------------------------------------------------
  HS.tw = function (o, props, dur, ease, delay) {
    dur = dur == null ? 1 : dur; delay = delay || 0;
    if (HS.instant || dur <= 0 && !delay) { Object.assign(o, props); return; }
    HS.tweens.push({ o, to: Object.assign({}, props), from: null, t0: HS.now + delay, dur: Math.max(dur, 0.0001), e: EASE[ease || 'io'] });
  };
  HS.after = function (delay, fn) {
    if (HS.instant || delay <= 0) { fn(); return; }
    HS.timers.push({ t: HS.now + delay, fn });
  };
  function stepTweens() {
    // timers first (in time order)
    if (HS.timers.length) {
      HS.timers.sort((a, b) => a.t - b.t);
      while (HS.timers.length && HS.timers[0].t <= HS.now) HS.timers.shift().fn();
    }
    const L = HS.tweens;
    for (let i = 0; i < L.length; i++) {
      const w = L[i];
      if (HS.now < w.t0) continue;
      if (!w.from) {
        w.from = {};
        for (const k in w.to) w.from[k] = w.o[k];
        // a newer tween on the same property wins: drop the property from older tweens
        for (let j = 0; j < i; j++) if (L[j].o === w.o && L[j].from) for (const k in w.to) delete L[j].to[k];
      }
      const x = Math.min(1, (HS.now - w.t0) / w.dur), e = w.e(x);
      for (const k in w.to) w.o[k] = w.from[k] + (w.to[k] - w.from[k]) * e;
      if (x >= 1) w.done = true;
    }
    HS.tweens = L.filter(w => !w.done);
  }
  // Finish everything that is still moving (used before every navigation).
  HS.flush = function () {
    let guard = 0;
    while ((HS.timers.length || HS.tweens.length) && guard++ < 200) {
      HS.timers.sort((a, b) => a.t - b.t);
      const T = HS.timers; HS.timers = [];
      const W = HS.tweens.slice().sort((a, b) => a.t0 - b.t0); HS.tweens = [];
      // merge by time so the final values are right
      const ev = W.map(w => ({ t: w.t0 + w.dur, w })).concat(T.map(t => ({ t: t.t, fn: t.fn }))).sort((a, b) => a.t - b.t);
      HS.instant = true;
      for (const e of ev) { if (e.w) Object.assign(e.w.o, e.w.to); else e.fn(); }
      HS.instant = false;
    }
  };

  // ---- DOM helpers --------------------------------------------------------
  HS.el = function (parent, cls, html, style) {
    const d = document.createElement('div');
    if (cls) d.className = cls;
    if (html != null) d.innerHTML = html;
    if (style) d.style.cssText = style;
    parent.appendChild(d); return d;
  };
  HS.on = function (node, on, delay) {
    if (!node) return;
    const f = () => node.classList.toggle('on', !!on);
    if (delay && !HS.instant) HS.after(delay, f); else f();
  };
  HS.sceneDom = function (id) {
    const d = HS.el($('#dom'), 'sc'); d.id = 'sc' + id; d.style.display = 'none'; return d;
  };

  // ---- info layer ---------------------------------------------------------
  let lastInfo = '';
  HS.lastInfoReset = function () { lastInfo = '\u0000'; };
  HS.info = function (inf, q) {
    inf = inf || {};
    $('#kicker').innerHTML = q ? q : '';
    const tag = $('#tag');
    if (inf.tag) { tag.textContent = inf.tag; tag.className = 'on ' + inf.tag.toLowerCase().split(' ')[0]; }
    else tag.className = '';
    const key = JSON.stringify(inf.big || []);
    if (key !== lastInfo) {
      lastInfo = key;
      const b = $('#bigs'); b.innerHTML = '';
      (inf.big || []).forEach((x, i) => {
        const d = HS.el(b, 'big ' + (x[2] || ''), '<div class="n">' + x[0] + '</div>' + (x[1] ? '<div class="l">' + x[1] + '</div>' : ''));
        if (HS.jumping) d.style.cssText = 'animation:none;opacity:1;transform:none';   // after a jump the numbers are simply there
        else d.style.animationDelay = (0.25 + i * 0.22) + 's';
      });
    }
    $('#source').textContent = inf.src || '';
    $('#scrim').style.opacity = inf.noscrim ? 0 : 1;
  };

  // ---- loading ------------------------------------------------------------
  // the address of a picture that the loader has already fetched
  HS.src = n => (window.HSPRE && window.HSPRE.src[n]) || ('assets/img/' + n + '.webp');
  HS.loadImage = function (name, src) {
    return new Promise(res => {
      const im = new Image();
      im.onload = () => { HS.img[name] = im; res(im); };
      im.onerror = () => { res(null); };
      im.src = src;
    });
  };
  HS.loadJSON = function (name, src) {
    return fetch(src).then(r => r.json()).then(j => { HS.geo[name] = j; return j; }).catch(() => null);
  };

  // ---- drawing helpers for the fx canvas ----------------------------------
  HS.rnd = function (seed) { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; };
  HS.lerp = (a, b, x) => a + (b - a) * x;
  HS.clamp = (x, a, b) => Math.max(a == null ? 0 : a, Math.min(b == null ? 1 : b, x));
  HS.smooth = (a, b, x) => { x = HS.clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  HS.text = function (c, s, x, y, o) {
    o = o || {};
    c.save();
    c.font = (o.w || 500) + ' ' + (o.size || 26) + 'px "SF Pro Display","Helvetica Neue",system-ui,"Kohinoor Devanagari",sans-serif';
    c.textAlign = o.align || 'left'; c.textBaseline = o.base || 'alphabetic';
    c.globalAlpha *= (o.a == null ? 1 : o.a);
    if (o.ls) { try { c.letterSpacing = o.ls; } catch (e) { } }
    if (o.shadow !== false) { c.shadowColor = 'rgba(0,0,0,.75)'; c.shadowBlur = 14; }
    c.fillStyle = o.color || '#f3efe6';
    c.fillText(s, x, y);
    c.restore();
  };

  // ---- stage scaling and clock --------------------------------------------
  function fit() {
    const s = Math.min(innerWidth / HS.W, innerHeight / HS.H);
    const st = $('#stage');
    st.style.transform = 'translate(' + (innerWidth - HS.W * s) / 2 + 'px,' + (innerHeight - HS.H * s) / 2 + 'px) scale(' + s + ')';
  }
  addEventListener('resize', fit);
  HS.fit = fit;

  let last = 0;
  HS.frame = function (ms) {
    const now = ms / 1000; let dt = Math.min(0.1, now - last); last = now;
    HS.now = now; HS.dt = dt;
    if (!HS.frozen) HS.t += dt;
    stepTweens();
    if (HS.render) HS.render(dt);
    requestAnimationFrame(HS.frame);
  };
})();
