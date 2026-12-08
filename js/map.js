// Map layer: Maharashtra drawn from the State, district and taluka boundaries.
(function () {
  const HS = window.HS, COS = Math.cos(19 * Math.PI / 180);
  const M = HS.map = {
    s: null,
    fresh() {
      return {
        a: 0, lon: 76.78, lat: 18.82, k: 128,           // camera: centre and pixels per degree
        land: 1, state: 0, dist: 0, tal: 0, tint: 0, marath: 0, latur: 0, dim: 0,
        tiles: 0, wave: 0, lit: 0,                      // scene 7 tiling, scene 9 district glow
        hex: 0                                          // Tāraṇ hexagons, 0..1 as they arrive
      };
    }
  };
  M.s = M.fresh();
  const path = (feats) => { const p = new Path2D(); feats.forEach(f => f.r.forEach(r => { r.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); p.closePath(); })); return p; };

  M.init = function () {
    M.cv = HS.$('#map'); M.c = M.cv.getContext('2d');
    const g = HS.geo;
    const near = (g.world || []).filter(f => f.r.some(r => r.some(q => q[0] > 55 && q[0] < 100 && q[1] > 2 && q[1] < 40)));
    M.pLand = path(near);
    M.pState = path(g.mh_state || []);
    M.pDist = path(g.mh_districts || []);
    M.pTal = path(g.mh_talukas || []);
    M.pMar = path((g.mh_districts || []).filter(f => HSD.marathwada.includes(f.p.name)));
    M.pLatur = path((g.mh_districts || []).filter(f => f.p.name === 'Latur'));
    // Tāraṇ hexagons, coloured as on the Tāraṇ home page (SPI-3 ramp). Each row: [spi, x1,y1 … x6,y6].
    const STOPS = [[-2.5, [168, 32, 42]], [-1.5, [229, 72, 77]], [-1, [242, 165, 49]], [0, [243, 241, 236]], [1, [140, 195, 245]], [2.5, [61, 108, 244]]];
    const ramp = v => { if (v == null) return [120, 126, 150]; if (v <= STOPS[0][0]) return STOPS[0][1];
      for (let i = 1; i < STOPS.length; i++) if (v <= STOPS[i][0]) { const a = STOPS[i - 1], b = STOPS[i], f = (v - a[0]) / (b[0] - a[0]); return a[1].map((x, k) => Math.round(x + (b[1][k] - x) * f)); }
      return STOPS[STOPS.length - 1][1]; };
    const rnd = HS.rnd(41);
    // the file stores whole numbers: rainfall index x100, then each corner as a step from the one before (x1000)
    let hx0 = 0, hy0 = 0;
    const hexRows = (g.mh_hex || []).map(r => {
      let x = hx0 += r[1], y = hy0 += r[2]; const o = [r[0] == null ? null : r[0] / 100, x / 1000, y / 1000];
      for (let i = 3; i < 13; i += 2) { x += r[i]; y += r[i + 1]; o.push(x / 1000, y / 1000); }
      return o;
    });
    M.hex = hexRows.map(h => {
      let cx = 0, cy = 0; for (let i = 1; i < 13; i += 2) { cx += h[i]; cy += h[i + 1]; } cx /= 6; cy /= 6;
      const q = h[0] == null ? null : Math.max(-2.5, Math.min(2.5, Math.round(h[0] * 4) / 4));     // colour in steps of 0.25
      return { v: h[0], q, col: 'rgb(' + ramp(q).join(',') + ')', pts: h.slice(1), cx, cy,
        o: Math.min(1, Math.hypot((cx - 76.4) * COS, cy - 18.6) / 5.2) * .9 + rnd() * .1 };          // arrives outward from Marathwada
    });
    const bins = new Map();
    M.hex.forEach(h => { if (!bins.has(h.col)) bins.set(h.col, { col: h.col, q: h.q, p: new Path2D() }); const p = bins.get(h.col).p;
      for (let i = 0; i < 12; i += 2) i ? p.lineTo(h.pts[i], h.pts[i + 1]) : p.moveTo(h.pts[i], h.pts[i + 1]); p.closePath(); });
    M.hexBins = [...bins.values()];
  };
  M.project = function (lon, lat) {
    const s = M.s; return [960 + (lon - s.lon) * COS * s.k, 540 - (lat - s.lat) * s.k];
  };
  M.draw = function () {
    const s = M.s, c = M.c;
    M.cv.style.opacity = s.a <= 0.001 ? 0 : s.a;
    if (s.a <= 0.001) return;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, 1920, 1080);
    const g = c.createRadialGradient(960, 520, 100, 960, 540, 1100);
    g.addColorStop(0, '#0f1620'); g.addColorStop(1, '#06080b');
    c.fillStyle = g; c.fillRect(0, 0, 1920, 1080);
    const k = s.k;
    c.setTransform(k * COS, 0, 0, -k, 960 - s.lon * COS * k, 540 + s.lat * k);
    const px = 1 / k;
    c.lineJoin = 'round';
    if (s.land > 0) { c.globalAlpha = s.land; c.fillStyle = '#111a22'; c.fill(M.pLand); c.strokeStyle = 'rgba(160,190,215,.16)'; c.lineWidth = 1.2 * px; c.stroke(M.pLand); }
    if (s.state > 0) {
      c.globalAlpha = s.state;
      c.fillStyle = '#1b2732'; c.fill(M.pState);
      if (s.tint > 0) { c.globalAlpha = s.state * s.tint * (0.50 + 0.07 * Math.sin(HS.t * 0.9)); c.fillStyle = '#c2452a'; c.fill(M.pState); }
      if (s.lit > 0) { c.globalAlpha = s.state * s.lit * 0.5; c.fillStyle = '#3d5f49'; c.fill(M.pState); }
      if (s.marath > 0) { c.globalAlpha = s.state * s.marath * (0.62 + 0.1 * Math.sin(HS.t * 1.3)); c.fillStyle = '#e4572e'; c.fill(M.pMar); }
      if (s.latur > 0) { c.globalAlpha = s.state * s.latur * (0.8 + 0.12 * Math.sin(HS.t * 1.5)); c.fillStyle = '#f2a03d'; c.fill(M.pLatur); }
    }
    if (s.hex > 0 && M.hex.length) {
      if (s.hex >= 0.999) {
        // settled: one fill per colour; the driest hexagons breathe very slowly
        M.hexBins.forEach(b => { c.globalAlpha = s.state * (b.q != null && b.q <= -1.5 ? 0.84 + 0.16 * Math.sin(HS.t * 0.8 + b.q * 3) : 0.95); c.fillStyle = b.col; c.fill(b.p); });
        c.globalAlpha = s.state * 0.5; c.strokeStyle = '#0a0d11'; c.lineWidth = 0.9 * px; M.hexBins.forEach(b => c.stroke(b.p));
      } else {
        const T = s.hex * 1.22;
        for (let i = 0; i < M.hex.length; i++) {
          const h = M.hex[i], a = (T - h.o) * 7; if (a <= 0) continue;
          const e = a >= 1 ? 1 : 1 - (1 - a) * (1 - a), pt = h.pts, sc = 0.25 + 0.75 * e;
          c.globalAlpha = s.state * e * 0.95; c.fillStyle = a < 1 ? '#fff4d6' : h.col;
          c.beginPath();
          for (let j = 0; j < 12; j += 2) { const x = h.cx + (pt[j] - h.cx) * sc, y = h.cy + (pt[j + 1] - h.cy) * sc; j ? c.lineTo(x, y) : c.moveTo(x, y); }
          c.closePath(); c.fill();
        }
      }
    }
    if (s.tal > 0) { c.globalAlpha = s.tal * 0.55; c.strokeStyle = 'rgba(235,225,205,.5)'; c.lineWidth = 0.7 * px; c.stroke(M.pTal); }
    if (s.dist > 0) { c.globalAlpha = s.dist; c.strokeStyle = 'rgba(240,232,215,.5)'; c.lineWidth = 1.2 * px; c.stroke(M.pDist); }
    if (s.state > 0) { c.globalAlpha = s.state; c.strokeStyle = '#f3efe6'; c.lineWidth = 2.6 * px; c.stroke(M.pState); }
    // scene 7: the acre repeated across the State
    if (s.tiles > 0) {
      c.save(); c.clip(M.pState);
      c.setTransform(1, 0, 0, 1, 0, 0);
      const step = 13, im = HS.img.chickpea_film;
      const total = Math.ceil(1920 / step) * Math.ceil(1080 / step);
      let i = 0;
      for (let y = 0; y < 1080; y += step) for (let x = 0; x < 1920; x += step) {
        const d = Math.hypot(x - 960, y - 540) / 1100;
        const on = HS.clamp((s.tiles * 1.25 - d) * 5);
        if (on <= 0) continue;
        const wv = 0.5 + 0.5 * Math.sin(HS.t * 0.9 - (x + y) * 0.012);
        c.globalAlpha = on * (0.55 + 0.4 * wv * s.wave + 0.45 * (1 - s.wave));
        c.fillStyle = ((x / step + y / step) & 1) ? '#5f8a4a' : '#6f9a55';
        c.fillRect(x + 1, y + 1, step - 2, step - 2);
        i++;
      }
      c.restore();
    }
    c.setTransform(1, 0, 0, 1, 0, 0);
    if (s.dim > 0) { c.globalAlpha = s.dim; c.fillStyle = '#06080b'; c.fillRect(0, 0, 1920, 1080); }
    c.globalAlpha = 1;
  };
})();
