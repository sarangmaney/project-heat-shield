// Project Heat Shield: the live display. Engine: steps, tweens, the camera, labels, loading.
// Every step waits for the presenter. Right arrow, space or a click goes on; left arrow goes back.
(function () {
  'use strict';
  const W = window.World, $ = s => document.querySelector(s);
  const G = window.G = {
    steps: [], scenes: {}, i: -1, now: 0, t: 0, tweens: [], timers: [], instant: false, labels: [], groups: new Set(),
    cam: { lon: 150, lat: 8, la: Math.log(7), pitch: 0, bearing: 0, ox: 0, oy: 0, sway: 0, roam: 0 },
    v: { world: 1 }, pics: {}, lang: new URLSearchParams(location.search).get('lang') === 'mr' ? 'mr' : 'en'
  };
  const EASE = G.ease = {
    lin: x => x, io: x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, out: x => 1 - Math.pow(1 - x, 3), in: x => x * x * x,
    io2: x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2, io5: x => x < .5 ? 16 * x * x * x * x * x : 1 - Math.pow(-2 * x + 2, 5) / 2,
    out5: x => 1 - Math.pow(1 - x, 5)
  };
  // ---- tweens and timers --------------------------------------------------
  G.tw = function (o, props, dur, ease, delay) {
    dur = dur == null ? 1 : dur; delay = delay || 0;
    if (G.instant || (dur <= 0 && !delay)) { Object.assign(o, props); return; }
    G.tweens.push({ o, to: Object.assign({}, props), from: null, t0: G.now + delay, dur: Math.max(dur, 1e-4), e: EASE[ease || 'io'] });
  };
  G.after = function (delay, fn) { if (G.instant || delay <= 0) { fn(); return; } G.timers.push({ t: G.now + delay, fn }); };
  function stepTweens() {
    if (G.timers.length) { G.timers.sort((a, b) => a.t - b.t); while (G.timers.length && G.timers[0].t <= G.now) G.timers.shift().fn(); }
    const L = G.tweens;
    for (let i = 0; i < L.length; i++) {
      const w = L[i]; if (G.now < w.t0) continue;
      if (!w.from) { w.from = {}; for (const k in w.to) w.from[k] = w.o[k];
        for (let j = 0; j < i; j++) if (L[j].o === w.o && L[j].from) for (const k in w.to) delete L[j].to[k]; }
      const x = Math.min(1, (G.now - w.t0) / w.dur), e = w.e(x);
      for (const k in w.to) w.o[k] = w.from[k] + (w.to[k] - w.from[k]) * e;
      if (x >= 1) w.done = true;
    }
    G.tweens = L.filter(w => !w.done);
  }
  // finish everything still moving (before every press)
  G.flush = function () {
    let guard = 0;
    while ((G.timers.length || G.tweens.length) && guard++ < 200) {
      const T = G.timers; G.timers = []; const Wt = G.tweens; G.tweens = [];
      const ev = Wt.map(w => ({ t: w.t0 + w.dur, w })).concat(T.map(t => ({ t: t.t, fn: t.fn }))).sort((a, b) => a.t - b.t);
      G.instant = true; for (const e of ev) { if (e.w) Object.assign(e.w.o, e.w.to); else e.fn(); } G.instant = false;
    }
  };
  // ---- numbers that count up ----------------------------------------------
  G.fmt = function (v, dec, pre, suf) { const neg = v < 0, s = Math.abs(v).toFixed(dec || 0); return (pre || '') + (neg ? '−' : '') + s + (suf || ''); };
  G.count = function (el, delay) {
    const to = parseFloat(el.dataset.n), dec = +(el.dataset.dec || 0), pre = el.dataset.pre || '', suf = el.dataset.suf || '', from = parseFloat(el.dataset.from || 0);
    const set = v => { el.firstChild ? el.firstChild.nodeValue = G.fmt(v, dec, pre, suf) : el.textContent = G.fmt(v, dec, pre, suf); };
    if (G.instant) { set(to); return; }
    const o = { v: from }; set(from); el._c = o;
    G.tweens.push({ o, to: { v: to }, from: null, t0: G.now + (delay || 0), dur: +(el.dataset.dur || 1.5), e: EASE.out5 });
    const tick = () => { if (el._c !== o) return; set(o.v); if (o.v !== to) requestAnimationFrame(tick); else set(to); };
    requestAnimationFrame(tick);
  };
  // ---- scenes and steps -----------------------------------------------------
  G.scene = function (name, def) {
    const el = document.createElement('section'); el.className = 'scn ' + (def.cls || ''); el.innerHTML = def.html || ''; $('#scenes').appendChild(el);
    def.el = el; def.name = name; def.k = -1;
    def.ons = [...el.querySelectorAll('[data-on]')].map(n => { const m = /^(=)?(\d+)(?:-(\d+))?$/.exec(n.dataset.on); return { n, a: +m[2], b: m[1] ? +m[2] : m[3] ? +m[3] : 99 }; });
    G.scenes[name] = def; if (def.init) def.init(el, def); return def;
  };
  // a block of large figures at the lower left: [[figure, line under it, class, count-up attributes]]
  G.bigs = function (on, items, d0) {
    return '<div class="bgs">' + items.map((b, i) => '<div class="bg rv ' + (b[2] || '') + '" data-on="' + on + '" style="--d:' + ((d0 == null ? .5 : d0) + i * .35) + 's"><div class="n"' + (b[3] || '') + '>' + b[0] + '</div><div class="l">' + b[1] + '</div></div>').join('') + '</div>';
  };
  G.use = function (list, tex) { G.photos = (G.photos || []).concat(list); if (tex) G.tex = (G.tex || []).concat(list.map(p => Array.isArray(p) ? p[0] : p)); };
  G.add = function (st) { st.idx = G.steps.length; G.steps.push(st); return st; };
  function setK(sc, k) {
    sc.ons.forEach(o => {
      const on = k >= o.a && k <= o.b, was = o.n.classList.contains('on');
      if (on !== was) {
        o.n.classList.toggle('on', on);
        if (on) (o.n.matches('[data-n]') ? [o.n] : [...o.n.querySelectorAll('[data-n]')]).forEach(c => { if (!c.closest('[data-on]') || c.closest('[data-on]') === o.n) G.count(c, parseFloat(getComputedStyle(o.n).getPropertyValue('--d')) || 0); });
      }
    });
    if (sc.k !== k) { sc.el.classList.remove('k' + sc.k); sc.el.classList.add('k' + k); }
    sc.k = k;
  }
  let picTop = 0;
  function showPic(n) {
    const a = $('#pics').children, cur = a[picTop], nxt = a[1 - picTop];
    if (n == null) { cur.classList.remove('on'); cur.classList.add('out'); return; }
    if (cur.classList.contains('on') && cur.dataset.n == n) return;
    nxt.classList.remove('out', 'on'); nxt.src = G.pics[n] || ''; nxt.dataset.n = n; void nxt.offsetWidth;
    nxt.classList.add('on'); cur.classList.remove('on'); cur.classList.add('out'); picTop = 1 - picTop;
  }
  G.go = function (i, opt) {
    opt = opt || {}; i = Math.max(0, Math.min(G.steps.length - 1, i));
    G.flush();
    const st = G.steps[i], prev = G.steps[G.i], back = G.i > i, inst = !!opt.instant;
    const stage = $('#stage');
    if (inst) { stage.classList.add('inst'); G.instant = true; }
    const ctx = { instant: inst, back, prev, st, first: G.i < 0 };
    // the world
    const fly = inst ? 0 : (back ? Math.min(st.fly || 2, 1.6) : (st.fly == null ? 2.4 : st.fly));
    if (st.cam) {
      const c = Object.assign({ ox: 0, oy: 0, sway: 1, roam: 0 }, st.cam);
      if (c.z != null) { c.la = W.zoomToLa(c.z, c.lat); delete c.z; }
      if (st.path && !back && !inst) st.path(c, fly, ctx); else G.tw(G.cam, c, fly, st.camEase || 'io');
    }
    if (st.w) { const w = Object.assign({ sunLon: -38 }, st.w); if (w.hi != null) { W.p.hi = w.hi; delete w.hi; } st._w = w; }
    if (st.w) G.tw(W.p, st._w, inst ? 0 : (st.wDur == null ? Math.min(fly, 1.6) : st.wDur), 'io2');
    G.tw(G.v, { world: st.pic ? 0 : (st.world == null ? 1 : st.world) }, inst ? 0 : (st.pic ? .9 : 1.2), 'io2');
    showPic(st.pic ? st.n : null);
    const P = G.photo;
    if (P) { if (st.photo) P.show(st.photo, inst ? 0 : (st.photoDur || 1.4)); else G.tw(P.s, { a: 0 }, inst ? 0 : 1, 'io2');
      G.tw(P.s, Object.assign({ x0: 0, y0: 0, x1: 1, y1: 1, sway: .6, shim: 0, dim: 0, sat: 1, warm: 0, rays: 0 }, st.p || {}), inst || P.s.a < .01 ? 0 : (st.pDur || 1.6), 'io2'); }
    // words
    ['left', 'low', 'full', 'wide', 'night', 'deep', 'right', 'dark'].forEach(v => $('#veil .' + v).classList.toggle('on', st.veil === v));
    const old = prev && prev.scene !== st.scene ? G.scenes[prev.scene] : null;
    if (old) { old.el.classList.remove('live'); if (old.leave) old.leave(ctx); const o = old; G.after(.8, () => { if (G.steps[G.i].scene !== o.name) setK(o, -1); }); }
    const sc = st.scene ? G.scenes[st.scene] : null;
    if (sc) { sc.el.classList.add('live'); const pk = sc.k; if (sc.pre) sc.pre(st.k || 0, ctx); setK(sc, st.k || 0); if (sc.step) sc.step(st.k || 0, Object.assign({ prevK: pk }, ctx)); }
    G.groups = new Set(st.labels || []);
    const ch = $('#chrome'); ch.classList.toggle('bare', !!st.pic || !!st.bare); ch.classList.toggle('framed', !!st.framed);
    ch.querySelector('.kick').textContent = st.q || ''; const tg = ch.querySelector('.tag');
    tg.textContent = st.tag || ''; tg.className = 'tag ' + (st.tag || '').toLowerCase().split(' ')[0]; ch.classList.toggle('notag', !st.tag); tg.style.display = st.tag ? '' : 'none';
    ch.querySelector('.src').innerHTML = st.src || ''; ch.querySelector('.hud').textContent = st.id;
    $('#prog').style.width = (100 * (i + 1) / G.steps.length) + '%';
    if (st.run) st.run(ctx);
    G.i = i;
    try { history.replaceState(null, '', '#' + (i + 1)); } catch (e) { }
    if (inst) { G.instant = false; requestAnimationFrame(() => requestAnimationFrame(() => stage.classList.remove('inst'))); }
  };
  G.next = () => { if (G.i < G.steps.length - 1) G.go(G.i + 1); else G.flush(); };
  G.prev = () => { if (G.i > 0) G.go(G.i - 1, { instant: false }); };
  // ---- labels that follow the camera ------------------------------------------
  G.label = function (grp, lon, lat, html, cls, h) {
    const d = document.createElement('div'); d.className = 'lab ' + (cls || ''); d.innerHTML = html; $('#labels').appendChild(d);
    const L = { grp, lon, lat, h: h || 0, d, on: false, near: /city|geo/.test(cls || '') }; G.labels.push(L); return L;
  };
  function placeLabels() {
    const show = G.v.world > .5, near = G.cam.la < -1.2, wide = G.steps[G.i] && G.steps[G.i].veil === 'left' ? 640 : 40;
    for (const L of G.labels) {
      const want = show && G.groups.has(L.grp) && (near || !L.near);
      if (!want && !L.on) continue;
      const p = W.project(L.lon, L.lat, L.h), on = want && p[2] && p[0] > (L.near ? wide : 40) && p[0] < 1900 && p[1] > 96 && p[1] < 1010;
      if (on) L.d.style.transform = 'translate(' + p[0].toFixed(1) + 'px,' + p[1].toFixed(1) + 'px) translate(0,-50%)';
      if (on !== L.on) { L.d.style.opacity = on ? 1 : 0; L.on = on; }
    }
  }
  // ---- the clock ----------------------------------------------------------------
  let last = 0;
  function frame(ms) {
    const now = ms / 1000; G.dt = Math.min(.1, now - last); last = now; G.now = now; G.t += G.dt;
    stepTweens();
    const c = G.cam, t = G.t, wc = W.cam;
    wc.lon = c.lon + Math.sin(t * .045) * 5 * c.roam + Math.sin(t * .09) * .05 * c.sway; wc.lat = c.lat + Math.sin(t * .06 + 1) * 1.5 * c.roam;
    wc.la = c.la + Math.sin(t * .13) * .012 * c.sway; wc.pitch = Math.max(0, c.pitch + Math.sin(t * .083 + 1) * .7 * c.sway * (c.pitch > 5 ? 1 : 0));
    wc.bearing = c.bearing + Math.sin(t * .071) * 1.6 * c.sway; wc.ox = c.ox; wc.oy = c.oy;
    const wv = $('#world');
    if (G.v.world > .004) { W.draw(t); wv.style.opacity = G.v.world; } else if (wv.style.opacity !== '0') wv.style.opacity = '0';
    if (G.photo && G.photo.gl) G.photo.draw(t);
    placeLabels();
    const st = G.steps[G.i], sc = st && st.scene && G.scenes[st.scene];
    if (sc && sc.frame) sc.frame(t, st.k || 0);
    requestAnimationFrame(frame);
  }
  function fit() { const s = Math.min(innerWidth / 1920, innerHeight / 1080); $('#stage').style.transform = 'translate(' + (innerWidth - 1920 * s) / 2 + 'px,' + (innerHeight - 1080 * s) / 2 + 'px) scale(' + s + ')'; }
  // ---- keys ----------------------------------------------------------------------
  function keys() {
    let buf = '', bt = 0;
    addEventListener('keydown', e => {
      const k = e.key;
      if (k === 'ArrowRight' || k === ' ' || k === 'PageDown' || k === 'Enter') { e.preventDefault(); G.next(); }
      else if (k === 'ArrowLeft' || k === 'PageUp' || k === 'Backspace') { e.preventDefault(); G.prev(); }
      else if (k === 'Home') G.go(0, { instant: true }); else if (k === 'End') G.go(G.steps.length - 1, { instant: true });
      else if (k === 'f' || k === 'F') { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => { }); }
      else if (/^\d$/.test(k)) { buf += k; clearTimeout(bt); bt = setTimeout(() => { const n = +buf; buf = ''; if (n >= 1 && n <= G.steps.length) G.go(n - 1, { instant: true }); }, 600); }
    });
    $('#stage').addEventListener('click', e => { if (!e.target.closest('#ctl')) G.next(); });
    $('#ctl-back').onclick = () => G.prev(); $('#ctl-next').onclick = () => G.next();
    addEventListener('resize', fit);
  }
  // ---- loading: everything arrives before anything is shown ----------------------
  G.start = async function () {
    fit();
    let done = 0, total = 1; const bar = $('#bar');
    const tick = () => { done++; bar.style.width = Math.min(100, 100 * done / total) + '%'; };
    const json = u => fetch(u).then(r => { if (!r.ok) throw new Error(u); return r.json(); });
    const need = G.steps.filter(s => s.pic).map(s => s.n);
    const photos = G.photos || [];
    total = 4 + 79 + need.length + photos.length;
    const pic = (key, url) => fetch(url).then(r => r.blob()).then(b => new Promise(res => { const u = URL.createObjectURL(b), im = new Image(); im.onload = () => { (im.decode ? im.decode() : Promise.resolve()).catch(() => { }).then(() => { G.pics[key] = u; G.imgs = G.imgs || {}; G.imgs[key] = im; tick(); res(); }); }; im.onerror = () => { tick(); res(); }; im.src = u; })).catch(() => { tick(); });
    try {
      const scale = Math.max(1, Math.min(1.5, (window.devicePixelRatio || 1) * Math.min(innerWidth / 1920, innerHeight / 1080)));
      W.init($('#world'), +new URLSearchParams(location.search).get('q') || scale);
      const [world, districts, hex, inset] = await Promise.all([json('../assets/geo/world.json'), json('../assets/geo/mh_districts.json'), json('data/hex.json'), json('data/inset.json')].map(p => p.then(x => { tick(); return x; })));
      G.geo = { world, districts, hex, inset };
      const pre = Promise.all(need.map(n => pic(n, '../' + G.lang + '/slides/' + String(n).padStart(2, '0') + '.jpg')).concat(photos.map(p => Array.isArray(p) ? pic(p[0], p[1]) : pic(p, '../assets/img/' + p + '.webp'))));
      await Promise.all([W.load(G.geo, tick), pre].concat(G.waits || []));
    } catch (e) { $('#loading .lt').textContent = 'Could not start: ' + e.message; window.err = e.message; return; }
    if (G.photo) { G.photo.init($('#photo'), 1); (G.tex || []).forEach(k => { if (G.imgs[k]) G.photo.add(k, G.imgs[k]); }); }
    Object.values(G.scenes).forEach(s => { if (s.ready) s.ready(s.el, s); });
    keys();
    const m = /^#(\d+)$/.exec(location.hash), first = m ? Math.max(0, Math.min(G.steps.length - 1, +m[1] - 1)) : 0;
    requestAnimationFrame(ms => { last = ms / 1000; G.now = last; G.go(first, { instant: first > 0 }); requestAnimationFrame(frame);
      const ld = $('#loading'); ld.style.opacity = 0; setTimeout(() => ld.remove(), 1300); window.done = true; });
  };
})();
