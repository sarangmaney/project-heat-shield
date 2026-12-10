// Steps 2.1 to 2.6 (inside the drying field) and 6.1 (two more levers). Words exactly as approved.
(function () {
  'use strict';
  const G = window.G;
  const Q1 = 'What problem are we solving?', Q2 = 'How are we solving it? Plant cooling';
  const rnd = seed => () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  G.use(['field_sun', 'farmer_ai'], true);

  function soilTex(w, h, seed) {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'), r = rnd(seed);
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#6b4d36'); g.addColorStop(.35, '#553b29'); g.addColorStop(1, '#38261a'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let i = 0; i < w * h / 26; i++) { const x = r() * w, y = r() * h, s = .6 + r() * 2.4, l = r();
      c.fillStyle = l > .5 ? 'rgba(255,225,185,' + (.05 + r() * .12) + ')' : 'rgba(15,8,4,' + (.08 + r() * .2) + ')'; c.beginPath(); c.ellipse(x, y, s, s * (.5 + r() * .6), r() * 3, 0, 7); c.fill(); }
    for (let i = 0; i < w * h / 9000; i++) { const x = r() * w, y = r() * h, s = 4 + r() * 9, gg = c.createRadialGradient(x - s * .3, y - s * .3, 1, x, y, s);
      gg.addColorStop(0, 'rgba(150,135,118,.9)'); gg.addColorStop(1, 'rgba(60,48,38,.9)'); c.fillStyle = gg; c.beginPath(); c.ellipse(x, y, s, s * (.6 + r() * .3), r() * 3, 0, 7); c.fill(); }
    return cv;
  }
  function roots(x0, x1, n, depth, seed) {
    const r = rnd(seed), out = [];
    for (let i = 0; i < n; i++) { const bx = x0 + (i + .5) * (x1 - x0) / n + (r() - .5) * 30;
      for (let m = 0; m < 3; m++) { const pts = []; let x = bx, y = 0, dx = (m - 1) * .5 + (r() - .5) * .3; const d = depth * (.55 + r() * .45);
        while (y < d) { pts.push([x, y]); y += 9; dx += (r() - .5) * .22; dx *= .96; x += dx * 9; }
        out.push({ pts, w: m === 1 ? 2.4 : 1.5 });
        for (let k = 0; k < 4; k++) { const st = pts[Math.floor((.2 + r() * .7) * (pts.length - 1))]; if (!st) continue;
          const lp = []; let lx = st[0], ly = st[1]; const dir = r() > .5 ? 1 : -1, len = 30 + r() * 70;
          for (let q = 0; q < len; q += 7) { lp.push([lx, ly]); lx += dir * 6 + (r() - .5) * 3; ly += 3 + r() * 4; }
          out.push({ pts: lp, w: .9 }); } } }
    return out;
  }

  // ---------- 2.1 to 2.5 ----------
  const PX0 = 150, PX1 = 900, PY0 = 104, PY1 = 600, SH = 410;   // the photograph, and the soil cut under it
  const BIG = [['Sunlight in, water out', 'An open leaf stays near the temperature of the air', 'txt'], ['The soil dries from the top', 'Less water reaches the roots', 'txt'],
    ['The pores close', 'The plant saves water, and loses its cooling', 'txt'], ['The leaf heats', 'With its cooling stopped, sunlight becomes heat', 'txt heat'],
    ['<span data-n="39" data-suf="%" data-dur="1.8">0%</span>', 'yield loss reported in हरभरा at 35 °C and above', 'heat']];
  const SRC = ['Illustration over a photograph of the Phase 0 field. Not to scale.', 'Illustration. Not to scale.', 'Illustration. Not to scale.', 'Illustration. The colour is not a thermal image.', 'Published heat-stress studies on chickpea, as cited in the Phase 0 report'];
  let S, L = { tr: 1, dry: 0, heat: 0, dim: 0, show: 0 }, soil, rts, lens, wat = [], drops = [];
  G.scene('leaf', {
    cls: 'leafs',
    html: '<canvas class="soil" width="750" height="' + SH + '" style="left:' + PX0 + 'px;top:' + PY1 + 'px"></canvas><canvas class="air" width="750" height="' + (PY1 - PY0) + '" style="left:' + PX0 + 'px;top:' + PY0 + 'px"></canvas>' +
      '<svg class="tie" viewBox="0 0 1920 1080"><path id="lft" pathLength="1" data-on="0" style="--d:1.6s" d="M640 470 L1205 388"/></svg>' +
      '<canvas class="lens" id="lens"></canvas><div class="lcap fd" data-on="0" style="--d:2s">Leaf surface, magnified</div>' +
      '<div class="bars rv" data-on="0" style="--d:2.4s"><div class="br"><span>Air</span><i class="a"></i></div><div class="br"><span>Leaf</span><i class="l" id="lfbar"></i></div><em>temperature</em></div>' +
      BIG.map((b, i) => G.bigs('=' + i, [b], i ? .4 : 1.2)).join(''),
    ready(el) {
      S = this; soil = soilTex(750, SH, 31); rts = roots(30, 720, 6, 330, 23); lens = G.leafSurface(document.getElementById('lens'));
      const r = rnd(5); for (let i = 0; i < 70; i++) wat.push({ x: 20 + r() * 710, y: 20 + r() * (SH - 60), ph: r(), s: 2 + r() * 3 });
      for (let i = 0; i < 30; i++) drops.push({ x: 40 + r() * 670, ph: r(), sp: .5 + r() * .6, sw: 6 + r() * 14 });
      this.sc = el.querySelector('.soil').getContext('2d'); this.ac = el.querySelector('.air').getContext('2d');
    },
    step(k, ctx) {
      const to = { tr: k === 0 ? 1 : k === 1 ? .45 : 0, dry: k === 0 ? 0 : k === 1 ? .5 : .62, heat: k >= 3 ? 1 : 0, dim: k === 4 ? 1 : 0, show: 1 };
      G.tw(L, to, ctx.instant ? 0 : 2.2, 'io2', ctx.first || ctx.prev && ctx.prev.scene !== 'leaf' ? .6 : 0);
      this.el.classList.toggle('big', k === 2); this.el.classList.toggle('hot', k >= 3); this.el.classList.toggle('dimmed', k === 4);
      lens.tgt = { open: k <= 1 ? 1 : 0, heat: k >= 3 ? 1 : 0 };
    },
    leave() { G.tw(L, { show: 0 }, .6); },
    frame(t) {
      // the magnified leaf: pores open and close, the tissue warms
      const f = 1 - Math.exp(-G.dt * 2.2), st = lens.st, tg = lens.tgt || st; st.open += (tg.open - st.open) * f; st.heat += (tg.heat - st.heat) * f; lens.draw(t);
      // the soil under the field
      const c = this.sc, W = 750; c.clearRect(0, 0, W, SH); c.globalAlpha = 1; c.drawImage(soil, 0, 0);
      const front = L.dry * SH;
      c.fillStyle = 'rgba(20,34,56,.34)'; c.fillRect(0, front, W, SH - front);              // moist soil below the drying front
      if (front > 2) { const g = c.createLinearGradient(0, 0, 0, front); g.addColorStop(0, 'rgba(226,196,150,.42)'); g.addColorStop(1, 'rgba(226,196,150,.08)'); c.fillStyle = g; c.fillRect(0, 0, W, front);
        c.strokeStyle = 'rgba(30,18,10,.55)'; c.lineWidth = 1.4; for (let i = 0; i < 16; i++) { const x = 20 + i * 47 + Math.sin(i * 7) * 12, d = Math.min(front * .8, 30 + (i * 37) % 90); c.beginPath(); c.moveTo(x, 0); c.lineTo(x + Math.sin(i) * 9, d * .5); c.lineTo(x + Math.sin(i * 3) * 14, d); c.stroke(); } }
      c.lineCap = 'round'; c.lineJoin = 'round';
      rts.forEach(rt => { c.strokeStyle = 'rgba(236,220,188,.8)'; c.lineWidth = rt.w; c.beginPath(); rt.pts.forEach((q, n) => n ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke(); });
      wat.forEach(w => { if (w.y < front + 8) return; const a = (.45 + .55 * Math.sin(t * 1.1 + w.ph * 6.28)) * (1 - L.dry * .5);
        const g = c.createRadialGradient(w.x - 1, w.y - 1, 0, w.x, w.y, w.s * 2.2); g.addColorStop(0, 'rgba(210,238,255,' + a + ')'); g.addColorStop(1, 'rgba(110,190,245,0)'); c.fillStyle = g; c.fillRect(w.x - 12, w.y - 12, 24, 24); });
      c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(0, 0, W, 3);
      const sh = c.createLinearGradient(0, SH - 150, 0, SH); sh.addColorStop(0, 'rgba(7,9,12,0)'); sh.addColorStop(1, 'rgba(7,9,12,1)'); c.fillStyle = sh; c.fillRect(0, SH - 150, W, 150);
      // water leaving the crop into the air
      const a = this.ac, H = PY1 - PY0; a.clearRect(0, 0, W, H);
      if (L.tr > .02) drops.forEach((d, i) => { if (i / drops.length > L.tr) return; const u = (t * .11 * d.sp + d.ph) % 1, y = H * .78 - u * H * .62, x = d.x + Math.sin(u * 6 + d.ph * 9) * d.sw, al = Math.sin(u * Math.PI) * .9;
        const g = a.createRadialGradient(x, y, 0, x, y, 9); g.addColorStop(0, 'rgba(200,236,255,' + al + ')'); g.addColorStop(.4, 'rgba(140,205,250,' + al * .5 + ')'); g.addColorStop(1, 'rgba(140,205,250,0)'); a.fillStyle = g; a.fillRect(x - 10, y - 10, 20, 20); });
      this.el.style.setProperty('--show', L.show);
    }
  });
  for (let k = 0; k < 5; k++) G.add({ id: '2.' + (k + 1), n: 4 + k, q: Q1, tag: k === 4 ? 'Published' : 'Illustration', scene: 'leaf', k, world: 0, veil: 'low',
    photo: { n: 'field_sun', x: .5, y: .43, z: 1 }, p: { x0: PX0 / 1920, x1: PX1 / 1920, y0: PY0 / 1080, y1: PY1 / 1080, sway: .9, rays: k < 4 ? 1 : .3, shim: k >= 3 ? 1 : 0, warm: k >= 3 ? 1 : 0, dim: k === 4 ? .55 : 0 }, pDur: 2.4, src: SRC[k] });

  // ---------- 2.6 help arrives after the loss ----------
  const TL = [['Sowing', 259], ['Heat and dryness arrive', 716], ['The crop is lost', 1049, 'lost'], ['Tankers', 1293], ['Relief', 1490], ['Insurance', 1673, 'dimd']];
  G.scene('help', { cls: 'help', html: '<div class="tl"><i class="ln gx" data-on="0" style="--d:1.2s"></i><i class="gap fd" data-on="0" style="--d:3.4s"></i>' +
    TL.map((n, i) => '<div class="nd ' + (n[2] || '') + ' rv" data-on="0" style="left:' + n[1] + 'px;--d:' + (1.5 + i * .42) + 's"><b></b><span>' + n[0] + '</span></div>').join('') +
    '<div class="no rv" data-on="0" style="--d:4.1s">Nothing a farmer can apply here</div></div>' +
    G.bigs('=0', [['Help arrives after the loss', '13.90 lakh ha of रब्बी ज्वारी and 29.06 lakh ha of हरभरा', 'txt']], 4.8) });
  G.add({ id: '2.6', n: 9, q: Q1, tag: 'Illustration', scene: 'help', k: 0, world: 0, veil: 'low', photo: { n: 'farmer_ai', x: .5, y: .38, z: 1 }, p: { dim: .5, sway: .15, shim: .5, warm: .3 }, photoDur: 2,
    src: 'Crop areas: State figures for 2025–26, as given in the Phase 0 report · The background image is AI-generated, not a photograph' });

  // ---------- 6.1 two more levers ----------
  let soil6, roots6, char6 = [], c6, m6;
  G.scene('lev', {
    cls: 'lev',
    html: '<canvas class="bio" width="956" height="1080"></canvas><canvas class="mist" width="964" height="1080"></canvas><i class="split"></i>' +
      '<div class="hd rv" data-on="0" style="left:72px;--d:1s"><b>Biochar in the soil</b><span>holds water near the roots</span></div><div class="hd rv" data-on="0" style="left:1036px;--d:1.5s"><b>A timed mist</b><span>cools the air above the crop</span></div>' +
      G.bigs('=0', [['Two more levers', 'Biochar and a timed mist. Proposed, not tested in our fields.', 'txt']], 2.2),
    ready(el) {
      soil6 = soilTex(956, 780, 31); roots6 = roots(60, 900, 5, 420, 23); const r = rnd(9);
      for (let i = 0; i < 46; i++) { const n = 6 + Math.floor(r() * 4), s = 12 + r() * 22, pts = []; for (let k = 0; k < n; k++) { const a = k / n * 6.283, rr = s * (.65 + r() * .5); pts.push([Math.cos(a) * rr, Math.sin(a) * rr * .8]); } char6.push({ x: 40 + r() * 880, y: 70 + r() * 380, pts, ph: r() }); }
      c6 = el.querySelector('.bio').getContext('2d'); m6 = el.querySelector('.mist').getContext('2d');
    },
    frame(t) {
      const c = c6, top = 300; c.clearRect(0, 0, 956, 1080); c.fillStyle = '#0a0d11'; c.fillRect(0, 0, 956, 1080);
      const sky = c.createLinearGradient(0, 150, 0, top); sky.addColorStop(0, '#0d1218'); sky.addColorStop(1, '#1a2026'); c.fillStyle = sky; c.fillRect(0, 150, 956, top - 150);
      c.drawImage(soil6, 0, top); c.fillStyle = 'rgba(18,30,48,.30)'; c.fillRect(0, top + 90, 956, 700);
      c.save(); c.translate(0, top); c.lineCap = 'round'; c.lineJoin = 'round';
      roots6.forEach(rt => { c.strokeStyle = 'rgba(232,214,180,.75)'; c.lineWidth = rt.w; c.beginPath(); rt.pts.forEach((q, n) => n ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke(); }); c.restore();
      c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(0, top - 2, 956, 4);
      char6.forEach(k => { c.save(); c.translate(k.x, top + 40 + k.y * 1.2 + Math.sin(t * .5 + k.ph * 6) * 1.5);
        const g = c.createLinearGradient(-20, -20, 20, 20); g.addColorStop(0, '#2b2a2c'); g.addColorStop(.45, '#0d0c0d'); g.addColorStop(1, '#050505');
        c.fillStyle = g; c.strokeStyle = 'rgba(120,118,124,.55)'; c.lineWidth = 1; c.beginPath(); k.pts.forEach((p, j) => j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = 'rgba(0,0,0,.9)'; for (let j = 0; j < k.pts.length; j++) { const p = k.pts[j]; c.beginPath(); c.ellipse(p[0] * .5, p[1] * .5, 2.6, 1.6, j, 0, 7); c.fill(); }
        const gl = .45 + .55 * Math.sin(t * .8 + k.ph * 6.28);
        for (let j = 0; j < 3; j++) { const p = k.pts[(j * 2) % k.pts.length], x = p[0] * 1.1, y = p[1] * 1.1, w = c.createRadialGradient(x - 1, y - 1, 0, x, y, 5); w.addColorStop(0, 'rgba(225,245,255,.95)'); w.addColorStop(1, 'rgba(110,190,245,.25)');
          c.globalAlpha = gl; c.fillStyle = w; c.beginPath(); c.arc(x, y, 4.2, 0, 7); c.fill(); }
        c.restore(); c.globalAlpha = 1; });
      const m = m6; m.clearRect(0, 0, 964, 1080);
      for (let i = 0; i < 30; i++) { const u = (t * .02 + i * .137) % 1, x = -160 + u * 1250, y = 520 + ((i * 71) % 260) + Math.sin(t * .3 + i) * 14, R = 130 + ((i * 37) % 130), a = .22 * Math.sin(u * Math.PI);
        const g = m.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, 'rgba(235,242,246,' + a + ')'); g.addColorStop(1, 'rgba(235,242,246,0)'); m.fillStyle = g; m.beginPath(); m.arc(x, y, R, 0, 7); m.fill(); }
    }
  });
  G.add({ id: '6.1', n: 22, q: Q2, tag: 'Proposed', scene: 'lev', k: 0, world: 0, veil: 'low', photo: { n: 'field_sun', x: .5, y: .715, z: 1.5 }, p: { x0: 964 / 1920, x1: 1, y0: 0, y1: 1, sway: .8, dim: .42, sat: .85 },
    src: 'Concept view. Published evidence for both exists in other soils and crops.' });
})();
