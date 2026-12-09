// Scenes 1 to 4: the problem, the spray, and how it cools.
(function () {
  const HS = window.HS, tw = HS.tw, after = HS.after, P = HS.photo, G = HS.globe, M = HS.map, T = HS.text;
  const Q1 = 'What problem are we solving?', Q2 = 'How are we solving it? Plant cooling';

  // ---------- shared: procedural soil, used by scenes 2 and 6 --------------
  HS.soilTex = function (w, h, seed) {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const c = cv.getContext('2d'), r = HS.rnd(seed);
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#6b4d36'); g.addColorStop(.35, '#553b29'); g.addColorStop(1, '#38261a');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let i = 0; i < w * h / 26; i++) {
      const x = r() * w, y = r() * h, s = 0.6 + r() * 2.4, l = r();
      c.fillStyle = l > .5 ? 'rgba(255,225,185,' + (0.05 + r() * 0.12) + ')' : 'rgba(15,8,4,' + (0.08 + r() * 0.2) + ')';
      c.beginPath(); c.ellipse(x, y, s, s * (0.5 + r() * 0.6), r() * 3, 0, 7); c.fill();
    }
    for (let i = 0; i < w * h / 9000; i++) {
      const x = r() * w, y = r() * h, s = 4 + r() * 9;
      const gg = c.createRadialGradient(x - s * .3, y - s * .3, 1, x, y, s);
      gg.addColorStop(0, 'rgba(150,135,118,.9)'); gg.addColorStop(1, 'rgba(60,48,38,.9)');
      c.fillStyle = gg; c.beginPath(); c.ellipse(x, y, s, s * (0.6 + r() * 0.3), r() * 3, 0, 7); c.fill();
    }
    return cv;
  };
  HS.roots = function (x0, x1, n, depth, seed) {
    const r = HS.rnd(seed), out = [];
    for (let i = 0; i < n; i++) {
      const bx = x0 + (i + .5) * (x1 - x0) / n + (r() - .5) * 30;
      for (let m = 0; m < 3; m++) {
        const pts = []; let x = bx, y = 0, dx = (m - 1) * 0.5 + (r() - .5) * .3;
        const d = depth * (0.55 + r() * 0.45);
        while (y < d) { pts.push([x, y]); y += 9; dx += (r() - .5) * .22; dx *= .96; x += dx * 9; }
        out.push({ pts, w: m === 1 ? 2.4 : 1.5 });
        for (let k = 0; k < 4; k++) {
          const st = pts[Math.floor((0.2 + r() * 0.7) * (pts.length - 1))]; if (!st) continue;
          const lp = []; let lx = st[0], ly = st[1], dir = r() > .5 ? 1 : -1, len = 30 + r() * 70;
          for (let q = 0; q < len; q += 7) { lp.push([lx, ly]); lx += dir * 6 + (r() - .5) * 3; ly += 3 + r() * 4; }
          out.push({ pts: lp, w: 0.9 });
        }
      }
    }
    return out;
  };

  // =====================================================================
  // Scene 1 · Earth to leaf
  // =====================================================================
  HS.scenes.push({
    id: 1, q: Q1, title: 'Earth to leaf',
    local() { return { call: 0, grid: 0, gridA: 0, leg: 0 }; },
    steps: [
      { // 1.1 the Pacific
        info: { big: [['+2.5 °C', 'Sea surface of the central Pacific, above normal', 'heat']], tag: 'Measured', src: 'NOAA Climate Prediction Center, El Niño advisory, 12 November 2026' },
        run(L) { Object.assign(G.s, { lon: -150, lat: 4, r: 400, spin: 1 }); tw(G.s, { a: 1 }, 2.2, 'io2'); tw(G.s, { warm: 1 }, 2.4, 'io2', 1.0); tw(L, { call: 1 }, 1.2, 'io2', 2.2); }
      },
      { // 1.2 Maharashtra: the globe turns to India and the State comes forward
        info: { big: [['−19%', 'Maharashtra, monsoon rainfall'], ['−40%', 'Marathwada', 'heat']], tag: 'Measured', src: 'IMD seasonal rainfall figures, as reported 1 October 2026' },
        run(L) {
          tw(L, { call: 0 }, .5); tw(G.s, { warm: 0 }, 1.6, 'io2', .4);
          tw(G.s, { lon: 77, lat: 19, spin: 0, india: 1 }, 2.6, 'io'); tw(G.s, { r: 1500 }, 2.6, 'io'); tw(G.s, { r: 3200 }, 1.2, 'in', 2.6);
          tw(G.s, { a: 0 }, 1.1, 'io2', 2.7);
          Object.assign(M.s, { k: 84, lon: 76.78, lat: 18.82, land: 1 });
          tw(M.s, { a: 1 }, 1.1, 'io2', 2.7); tw(M.s, { k: 128 }, 2.2, 'out', 2.7);
          tw(M.s, { state: 1 }, 1.0, 'io2', 3.1); tw(M.s, { dist: .45 }, 1.0, 'io2', 3.6); tw(M.s, { marath: 1 }, 1.2, 'io2', 4.2);
        }
      },
      { // 1.3 the State as Tāraṇ sees it: one hexagon at a time
        info: { big: [['310 <small>of 358</small>', 'talukas declared drought-hit', 'heat'], ['27%', 'of the rabi area sown by 23 November']], tag: 'Measured',
          src: 'State drought declaration, 19 November 2026 · State sowing report, 24 November 2026 · Hexagons: TĀRAṆ rainfall index (SPI-3, CHIRPS), July to September 2026, an estimate' },
        run(L) {
          tw(M.s, { lon: 78.35 }, 1.4, 'io'); tw(M.s, { marath: 0, dist: .0 }, 1.0, 'io2'); tw(M.s, { hex: 1 }, 3.4, 'lin', .5); tw(M.s, { dist: .3 }, 1.2, 'io2', 3.6);
          tw(L, { gridA: 1 }, .8, 'io2', .3); tw(L, { grid: 310 }, 3.0, 'io2', .6); tw(L, { leg: 1 }, .8, 'io2', 3.4);
        }
      }
    ],
    draw(c, L, t) {
      if (L.call > 0.01) {
        const p = G.project(-140, 0);
        if (p) {
          c.globalAlpha = L.call; c.strokeStyle = '#f3efe6'; c.lineWidth = 1.5;
          c.beginPath(); c.arc(p[0], p[1], 9, 0, 7); c.stroke();
          c.beginPath(); c.moveTo(p[0] + 8, p[1] - 8); c.lineTo(p[0] + 150, p[1] - 150); c.lineTo(p[0] + 190, p[1] - 150); c.stroke();
          T(c, 'Equatorial Pacific', p[0] + 202, p[1] - 143, { size: 26, w: 600 });
        }
      }
      if (L.gridA > 0.01) {
        const x0 = 1340, y0 = 268, cols = 20, cs = 20, gp = 5, n = 358, f = Math.floor(L.grid);
        c.globalAlpha = L.gridA;
        T(c, '358 talukas', x0, y0 - 22, { size: 21, w: 600, color: 'rgba(243,239,230,.62)', ls: '3px' });
        for (let i = 0; i < n; i++) {
          const x = x0 + (i % cols) * (cs + gp), y = y0 + Math.floor(i / cols) * (cs + gp);
          if (i < f) { c.fillStyle = '#d9502f'; c.globalAlpha = L.gridA * (0.86 + 0.14 * Math.sin(t * 1.1 + i * .37)); }
          else { c.fillStyle = 'rgba(243,239,230,.16)'; c.globalAlpha = L.gridA; }
          c.fillRect(x, y, cs, cs);
        }
      }
      if (L.leg > 0.01) {       // what the hexagon colours mean
        const x0 = 1340, y0 = 760;
        c.globalAlpha = L.leg;
        T(c, 'TĀRAṆ · rainfall, July to September 2026', x0, y0, { size: 21, w: 600, color: 'rgba(243,239,230,.62)', ls: '2px' });
        const g = c.createLinearGradient(x0, 0, x0 + 420, 0);
        ['#a8202a', '#e5484d', '#f2a531', '#f3f1ec', '#8cc3f5', '#3d6cf4'].forEach((k, i) => g.addColorStop(i / 5, k));
        c.fillStyle = g; c.fillRect(x0, y0 + 16, 420, 12);
        T(c, 'Drier than normal', x0, y0 + 56, { size: 20, color: 'rgba(243,239,230,.7)' }); T(c, 'Wetter', x0 + 420, y0 + 56, { size: 20, align: 'right', color: 'rgba(243,239,230,.7)' });
        c.globalAlpha = 1;
      }
    }
  });

  // =====================================================================
  // Scene 2 · Inside the drying field (illustration over a real photograph)
  // =====================================================================
  const CX = 150, CY = 70, CW = 760, PH = 588, SY = CY + PH, SH = 382;
  let soil = null, roots = null, cells = null;
  const stoma = [[-120, -90], [60, -130], [150, -10], [-40, 20], [-150, 100], [40, 130], [130, 120]];
  HS.scenes.push({
    id: 2, q: Q1, title: 'Inside the drying field',
    build() {
      soil = HS.soilTex(CW, SH, 7); roots = HS.roots(40, CW - 40, 6, 330, 11);
      const r = HS.rnd(5); cells = [];
      for (let y = -260; y < 260; y += 34) for (let x = -260; x < 260; x += 58) cells.push([x + ((y / 34) & 1) * 29 + (r() - .5) * 8, y + (r() - .5) * 6, 24 + r() * 6, 13 + r() * 3]);
    },
    local() { return { a: 0, soil: 0, rays: 0, vap: 0, flow: 0, dry: 0, pore: 1, heat: 0, inset: 0, inz: 0, dimcol: 0, tl: 0, tlA: 0 }; },
    steps: [
      { info: { big: [['Sunlight in, water out', 'An open leaf stays near the temperature of the air', 'txt']], tag: 'Illustration', src: 'Illustration over a photograph of the Phase 0 field. Not to scale.' },
        run(L) { tw(P.s, { a: 0 }, 1.0, 'io2'); tw(M.s, { a: 0 }, 1.0, 'io2'); tw(L, { a: 1 }, 1.2, 'io2', .4); tw(L, { soil: 1 }, 1.4, 'out', 1.0); tw(L, { rays: 1, vap: 1, flow: 1 }, 1.2, 'io2', 1.6); tw(L, { inset: 1 }, 1.0, 'io2', 2.0); } },
      { info: { big: [['The soil dries from the top', 'Less water reaches the roots', 'txt']], tag: 'Illustration', src: 'Illustration. Not to scale.' },
        run(L) { tw(L, { dry: .8 }, 3.2, 'io2'); tw(L, { flow: .22 }, 3.2, 'io2'); tw(L, { vap: .6 }, 3); } },
      { info: { big: [['The pores close', 'The plant saves water, and loses its cooling', 'txt']], tag: 'Illustration', src: 'Illustration. Not to scale.' },
        run(L) { tw(L, { inz: 1 }, 1.2, 'io'); tw(L, { pore: 0 }, 2.0, 'io2', .8); tw(L, { vap: .07 }, 2.0, 'io2', .8); } },
      { info: { big: [['The leaf heats', 'With its cooling stopped, sunlight becomes heat', 'txt heat']], tag: 'Illustration', src: 'Illustration. The colour is not a thermal image.' },
        run(L) { tw(L, { inz: 0 }, 1.2, 'io'); tw(L, { heat: 1 }, 2.4, 'io2', .5); } },
      { info: { big: [['39%', 'yield loss reported in हरभरा at 35 °C and above', 'heat']], tag: 'Published', src: 'Published heat-stress studies on chickpea, as cited in the Phase 0 report' },
        run(L) { tw(L, { dimcol: .55 }, 1.0); } },
      { info: { big: [['Help arrives after the loss', '13.90 lakh ha of रब्बी ज्वारी and 29.06 lakh ha of हरभरा', 'txt']], tag: 'Illustration', src: 'Crop areas: State figures for 2025–26, as given in the Phase 0 report · The background image is AI-generated, not a photograph' },
        run(L) {
          tw(L, { a: 0 }, .9, 'io2'); P.slots('farmer_ai', { x: .5, y: .62, z: 1.0 }, null); Object.assign(P.s, { m: 0, sway: 0, shim: .5, dim: .1, ta: 0, tb: 0, dusk: 0, split: 0 });
          tw(P.s, { a: 1 }, 1.2, 'io2', .3); tw(P.s, { dim: .62 }, 1.6, 'io2', 1.6); tw(P.s, { az: 1.08 }, 9, 'out', .3);
          tw(L, { tlA: 1 }, .6, 'io2', 1.0); tw(L, { tl: 1 }, 2.6, 'io2', 1.1);
        } }
    ],
    draw(c, L, t) {
      const im = HS.img.field_sun;
      if (L.a > 0.01 && im) {
        c.save(); c.globalAlpha = L.a;
        // the column of field: real photograph above the ground
        c.drawImage(im, 0, im.height * .22, im.width, im.height * .58, CX, CY, CW, PH);
        if (L.heat > 0) {
          c.globalCompositeOperation = 'soft-light';
          const g = c.createLinearGradient(0, CY + 300, 0, SY); g.addColorStop(0, 'rgba(255,120,30,0)'); g.addColorStop(1, 'rgba(255,90,20,' + (0.85 * L.heat) + ')');
          c.fillStyle = g; c.fillRect(CX, CY + 300, CW, PH - 300); c.globalCompositeOperation = 'source-over';
          c.fillStyle = 'rgba(240,110,30,' + (0.16 * L.heat) + ')'; c.fillRect(CX, CY + 380, CW, PH - 380);
        }
        // sunlight
        if (L.rays > 0) {
          const sx = CX + .42 * CW, sy = CY + (0.30 - 0.22) / 0.58 * PH;
          c.lineCap = 'round';
          for (let i = 0; i < 9; i++) {
            const tx = CX + 60 + i * (CW - 120) / 8, ty = CY + 470 + ((i * 53) % 90);
            const g = c.createLinearGradient(sx, sy, tx, ty); g.addColorStop(0, 'rgba(255,236,170,0)'); g.addColorStop(.35, 'rgba(255,226,150,.55)'); g.addColorStop(1, 'rgba(255,200,110,.0)');
            c.strokeStyle = g; c.lineWidth = 3; c.setLineDash([46, 70]); c.lineDashOffset = -(t * 150 + i * 31);
            c.globalAlpha = L.a * L.rays * .9; c.beginPath(); c.moveTo(sx, sy); c.lineTo(tx, ty); c.stroke();
          }
          c.setLineDash([]); c.globalAlpha = L.a;
        }
        // water vapour leaving the canopy
        if (L.vap > 0) {
          for (let i = 0; i < 70; i++) {
            const life = ((t * 0.22 + i * 0.137) % 1), x = CX + 30 + ((i * 97) % (CW - 60)) + Math.sin(t * .8 + i) * 8, y = CY + 430 + ((i * 41) % 130) - life * 190;
            if (i / 70 > L.vap) continue;
            c.globalAlpha = L.a * Math.sin(life * Math.PI) * .75; c.fillStyle = '#8fd0f5';
            c.beginPath(); c.arc(x, y, 3.2 + life * 2.5, 0, 7); c.fill();
          }
          c.globalAlpha = L.a;
        }
        // heat shimmer
        if (L.heat > 0) {
          c.strokeStyle = 'rgba(255,170,90,.5)'; c.lineWidth = 2;
          for (let i = 0; i < 16; i++) {
            const life = ((t * 0.16 + i * 0.21) % 1), x = CX + 40 + ((i * 173) % (CW - 80)), y = CY + 520 - life * 170;
            c.globalAlpha = L.a * L.heat * Math.sin(life * Math.PI) * .7;
            c.beginPath(); for (let k = 0; k <= 5; k++) { const yy = y - k * 12; c.lineTo(x + Math.sin(k * 1.3 + t * 2 + i) * 7, yy); } c.stroke();
          }
          c.globalAlpha = L.a;
        }
        // the soil, cut open
        if (L.soil > 0) {
          c.save(); c.beginPath(); c.rect(CX, SY, CW, SH); c.clip();
          const off = (1 - L.soil) * SH;
          c.translate(CX, SY + off);
          c.drawImage(soil, 0, 0);
          const front = L.dry * SH * .86;
          // moist below the drying front, pale and dry above it
          let g = c.createLinearGradient(0, front - 40, 0, front + 70); g.addColorStop(0, 'rgba(18,30,48,0)'); g.addColorStop(1, 'rgba(18,30,48,.5)');
          c.fillStyle = g; c.fillRect(0, Math.max(0, front - 40), CW, SH);
          g = c.createLinearGradient(0, front - 60, 0, front + 30); g.addColorStop(0, 'rgba(226,202,160,.5)'); g.addColorStop(1, 'rgba(226,202,160,0)');
          c.fillStyle = g; c.fillRect(0, 0, CW, front + 30);
          if (L.dry > .3) { // surface cracks
            c.strokeStyle = 'rgba(30,18,10,' + (0.7 * (L.dry - .3) / .5) + ')'; c.lineWidth = 2;
            const r = HS.rnd(3);
            for (let i = 0; i < 11; i++) { let x = 30 + i * 68 + r() * 20, y = 0; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - .5) * 16; y += 6 + r() * 9 * L.dry; c.lineTo(x, y); } c.stroke(); }
          }
          // roots and the water moving up them
          c.lineCap = 'round'; c.lineJoin = 'round';
          roots.forEach((rt, ri) => {
            c.strokeStyle = 'rgba(232,214,180,.8)'; c.lineWidth = rt.w; c.beginPath();
            rt.pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke();
            if (L.flow > 0 && rt.pts.length > 4) {
              const nD = rt.w > 2 ? 4 : 2;
              for (let d = 0; d < nD; d++) {
                if ((d + ri * .37) % 1 > L.flow && d / nD > L.flow) continue;
                const u = 1 - ((t * (0.10 + 0.16 * L.flow) + d / nD + ri * .173) % 1), fi = u * (rt.pts.length - 1), i0 = Math.floor(fi), p = rt.pts[i0], q = rt.pts[Math.min(rt.pts.length - 1, i0 + 1)], f = fi - i0;
                c.fillStyle = 'rgba(120,200,250,' + (0.9 * Math.min(1, L.flow * 2)) + ')';
                c.beginPath(); c.arc(p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, rt.w > 2 ? 3.4 : 2.4, 0, 7); c.fill();
              }
            }
          });
          c.restore();
          c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(CX, SY - 2, CW, 4);
        }
        c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 1; c.strokeRect(CX + .5, CY + .5, CW - 1, PH + SH - 1);
        if (L.dimcol > 0) { c.fillStyle = 'rgba(7,9,12,' + L.dimcol + ')'; c.fillRect(CX - 2, CY - 2, CW + 4, PH + SH + 4); }

        // magnified leaf surface
        if (L.inset > 0.01) {
          const R = 215 + 60 * L.inz, ix = 1420 - 60 * L.inz, iy = 400;
          c.globalAlpha = L.a * L.inset * (1 - L.dimcol);
          c.strokeStyle = 'rgba(243,239,230,.5)'; c.lineWidth = 1.5;
          c.beginPath(); c.moveTo(CX + 560, CY + 500); c.lineTo(ix - R * .86, iy + R * .5); c.stroke();
          c.beginPath(); c.arc(CX + 560, CY + 500, 7, 0, 7); c.stroke();
          c.save(); c.beginPath(); c.arc(ix, iy, R, 0, 7); c.clip();
          const g = c.createRadialGradient(ix - 60, iy - 80, 30, ix, iy, R * 1.1); g.addColorStop(0, '#5d9443'); g.addColorStop(1, '#2a4f22');
          c.fillStyle = g; c.fillRect(ix - R, iy - R, R * 2, R * 2);
          const sc = R / 215;
          c.strokeStyle = 'rgba(205,235,170,.2)'; c.lineWidth = 1.3;
          cells.forEach(q => { c.beginPath(); c.ellipse(ix + q[0] * sc, iy + q[1] * sc, q[2] * sc, q[3] * sc, 0, 0, 7); c.stroke(); });
          stoma.forEach((q, i) => {
            const x = ix + q[0] * sc, y = iy + q[1] * sc, op = L.pore;
            c.fillStyle = '#a9d977'; c.strokeStyle = 'rgba(30,60,20,.7)'; c.lineWidth = 1.5;
            c.beginPath(); c.ellipse(x, y, 30 * sc, 17 * sc, 0, 0, 7); c.fill(); c.stroke();
            c.fillStyle = '#0c1a0a'; c.beginPath(); c.ellipse(x, y, 19 * sc, (1.2 + 7.5 * op) * sc, 0, 0, 7); c.fill();
            if (op > .05) for (let k = 0; k < 3; k++) {
              const life = ((t * .5 + k / 3 + i * .29) % 1);
              c.globalAlpha = L.a * L.inset * op * (1 - life) * .7; c.strokeStyle = '#9bd8fa'; c.lineWidth = 2;
              c.beginPath(); c.arc(x, y, (8 + life * 34) * sc, 0, 7); c.stroke();
            }
            c.globalAlpha = L.a * L.inset * (1 - L.dimcol);
          });
          if (L.heat > 0) { c.fillStyle = 'rgba(245,110,30,' + (0.42 * L.heat * (0.9 + 0.1 * Math.sin(t * 1.4))) + ')'; c.fillRect(ix - R, iy - R, R * 2, R * 2); }
          c.restore();
          c.strokeStyle = '#f3efe6'; c.lineWidth = 2.5; c.beginPath(); c.arc(ix, iy, R, 0, 7); c.stroke();
          T(c, 'Leaf surface, magnified', ix, iy + R + 40, { size: 22, w: 600, align: 'center', color: 'rgba(243,239,230,.62)', ls: '2px' });
          // leaf against air, without numbers
          const bx = 1180, by = 760 + 40 * L.inz;
          T(c, 'Air', bx, by, { size: 24, color: 'rgba(243,239,230,.7)' }); T(c, 'Leaf', bx, by + 46, { size: 24, color: 'rgba(243,239,230,.7)' });
          c.fillStyle = 'rgba(243,239,230,.55)'; c.fillRect(bx + 80, by - 15, 300, 9);
          c.fillStyle = L.heat > .02 ? 'rgb(' + Math.round(243 - 3 * L.heat) + ',' + Math.round(239 - 110 * L.heat) + ',' + Math.round(230 - 180 * L.heat) + ')' : 'rgba(243,239,230,.9)';
          c.fillRect(bx + 80, by + 31, 300 + 150 * L.heat, 9);
          T(c, 'temperature', bx + 80, by + 78, { size: 18, color: 'rgba(243,239,230,.4)', ls: '2px' });
        }
        c.restore();
      }
      // 2.6 the time line
      if (L.tlA > 0.01) {
        c.save(); c.globalAlpha = L.tlA;
        const y = 500, x0 = 200, x1 = 1720, pr = L.tl, X = u => x0 + (x1 - x0) * u;
        const N = [[.04, 'Sowing'], [.34, 'Heat and dryness arrive'], [.56, 'The crop is lost'], [.72, 'Tankers'], [.85, 'Relief'], [.97, 'Insurance']];
        c.strokeStyle = 'rgba(243,239,230,.8)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x0, y); c.lineTo(X(pr), y); c.stroke();
        // the empty space before the loss
        if (pr > .56) {
          const a = HS.clamp((pr - .56) * 6) * (0.55 + 0.25 * Math.sin(t * 1.2));
          const g = c.createLinearGradient(X(.34), 0, X(.56), 0); g.addColorStop(0, 'rgba(242,160,61,0)'); g.addColorStop(.5, 'rgba(242,160,61,' + (a * .5) + ')'); g.addColorStop(1, 'rgba(242,160,61,0)');
          c.fillStyle = g; c.fillRect(X(.34), y - 70, X(.56) - X(.34), 140);
          c.globalAlpha = L.tlA * HS.clamp((pr - .6) * 5);
          T(c, 'Nothing a farmer can apply here', X(.45), y - 92, { size: 30, w: 600, align: 'center', color: '#f2a03d' });
          c.globalAlpha = L.tlA;
        }
        N.forEach((n, i) => {
          const a = HS.clamp((pr - n[0]) * 9 + .2); if (pr < n[0] - .02) return;
          c.globalAlpha = L.tlA * a;
          const loss = i === 2; c.fillStyle = loss ? '#e4572e' : '#f3efe6';
          c.beginPath(); c.arc(X(n[0]), y, loss ? 13 : 8, 0, 7); c.fill();
          T(c, n[1], X(n[0]), y + 58, { size: loss ? 32 : 27, w: loss ? 600 : 500, align: 'center', color: loss ? '#ff8c66' : '#f3efe6' });
        });
        c.restore();
      }
    }
  });

  // =====================================================================
  // Scene 3 · The spray (animation on a drawn leaf; real photographs only as evidence)
  // =====================================================================
  const Lf = HS.leaf;
  const KAOLIN = { fr: .97, fg: .97, fb: .95 }, MULTANI = { fr: .74, fg: .62, fb: .44 }, MIXED = { fr: .93, fg: .90, fb: .82 };
  HS.scenes.push({
    id: 3, q: Q2, title: 'The spray',
    build(d) {
      this.mix = HS.el(d, 'p card', '<img src="' + HS.src(HS.img.materials ? 'materials' : 'rep_mix') + '"><div class="cap">Weighing and mixing the suspension<small>Phase 0 field record</small></div>', 'left:150px;top:210px;width:470px;height:568px');
      this.rec = HS.el(d, 'p list', ['<b>300 g</b> मुलतानी माती', '<b>200 g</b> calcium carbonate', '<b>5 mL</b> sticker', '<b>10 L</b> water'].map(s => '<div class="it">' + s + '</div>').join('') + '<div class="it"><small>A 5% spray. Clay to calcium carbonate, 60 : 40.</small></div>', 'left:720px;top:236px;width:760px;font-size:54px');
      // two ways to apply it: the pump used in the trial, and a drone (still to be finalised)
      this.spray = HS.el(d, 'p', '<div class="card ap" style="left:0;width:494px"><img class="kb" src="' + HS.src('rep_spray') + '"><div class="cap"><span class="pill" style="color:#a9d977">Used in the trial</span><div class="apt">Pump</div><small>Knapsack spraying on the trial plot, Latur</small></div></div>' +
        '<div class="card ap" style="left:554px;width:846px"><img class="kb" src="' + HS.src('drone_field') + '"><div class="cap"><span class="pill" style="color:#c9a7e8">In development</span><div class="apt">Drone</div><small>Needs less water. A few tests will finalise the exact combination.</small></div></div>', 'left:260px;top:120px;width:1400px;height:600px');
      const st = document.createElement('style'); st.textContent = '.ap{position:absolute;top:0;height:600px}.ap .cap{padding:90px 26px 20px}.ap .apt{font-size:44px;font-weight:600;margin-top:12px;line-height:1.15}.ap .cap small{font-size:23px;margin-top:6px;color:rgba(243,239,230,.86)}.kb{animation:kb 14s ease-in-out infinite alternate}@keyframes kb{from{transform:scale(1)}to{transform:scale(1.07) translate(-1.5%,-1%)}}'; document.head.appendChild(st);
    },
    local() { return { rays: 0, refl: 1, mist: 0, vap: 0 }; },
    steps: [
      { // 3.1 what the world uses
        info: { big: [['The world’s answer: kaolin', 'A white clay, चिनी माती, sprayed on crops as a film against heat', 'txt']], tag: 'Published', src: 'Kaolin particle film is a published, commercial practice. It is the benchmark in the Phase 0 protocol. The picture is a drawing.' },
        run(L) {
          tw(P.s, { a: 0 }, 1.2, 'io2'); tw(M.s, { a: 0 }, .6);
          Object.assign(Lf.s, Lf.fresh(), KAOLIN, { z: .72 });
          tw(Lf.s, { a: 1 }, 1.2, 'io2', .3); tw(Lf.s, { z: 1.0 }, 6, 'out', .3); tw(Lf.s, { film: 1 }, 1.8, 'io2', 1.5);
          L.refl = 1; tw(L, { rays: 1 }, 1, 'io2', 2.6);
        } },
      { // 3.2 the local clay
        info: { big: [['Costly, and hard to find here', 'So the same idea, with a clay from here: मुलतानी माती', 'txt']], tag: 'Illustration', src: 'The presenter’s account. Drawing, not a photograph.' },
        run(L) { tw(Lf.s, MULTANI, 2.2, 'io2'); tw(L, { refl: .38 }, 2.2, 'io2'); tw(Lf.s, { z: 1.22, x: 1.16 }, 5, 'io2'); } },
      { // 3.3 made brighter
        info: { big: [['The first sprays cooled less', 'Calcium carbonate was added to make the film brighter', 'txt']], tag: 'Illustration', src: 'The presenter’s account of the first sprays. No reading is claimed for them.' },
        run(L) { tw(Lf.s, MIXED, 2.2, 'io2'); tw(L, { refl: .85 }, 2.2, 'io2'); tw(Lf.s, { z: 1.42, x: 1.3 }, 5, 'io2'); } },
      { // 3.4 the recipe
        info: { src: 'Phase 0 report: formulation as sprayed on the trial plots' },
        run(L, S) {
          tw(L, { rays: 0 }, .6); tw(Lf.s, { dim: .8 }, 1.0, 'io2');
          HS.on(S.mix, 1, .5); HS.on(S.rec, 1, .7);
          S.rec.querySelectorAll('.it').forEach((n, i) => HS.on(n, 1, .9 + i * .28));
        } },
      { // 3.5 the pump
        info: { big: [['Sprayed by pump or by drone', 'The pump is what the trial used. The drone needs a few tests first.', 'txt']], tag: 'Photograph', src: 'Pump: Phase 0 field record, Latur, November 2026 · Drone: a representative photograph, not from the trial' },
        run(L, S) { HS.on(S.mix, 0); HS.on(S.rec, 0); S.rec.querySelectorAll('.it').forEach(n => HS.on(n, 0)); HS.on(S.spray, 1, .5); tw(Lf.s, { dim: .55 }, 1.0, 'io2'); } },
      { // 3.6 the spray lands
        info: { big: [['The spray lands', 'Fine droplets of water carrying the clay', 'txt']], tag: 'Illustration', src: 'Drawing. Not to scale.' },
        run(L, S) {
          HS.on(S.spray, 0); tw(Lf.s, { film: 0 }, .5, 'lin');
          tw(Lf.s, { dim: 0 }, 1.0, 'io2', .5); tw(Lf.s, { z: 1.5, x: 1.28, y: 0 }, 7, 'out', .4);
          tw(L, { mist: 1 }, .8, 'io2', 1.0); tw(Lf.s, { wet: 1 }, 4.6, 'lin', 1.5); tw(L, { mist: 0 }, 1.4, 'io2', 5.6);
        } },
      { // 3.7 the water dries
        info: { big: [['The water dries. A thin white layer stays.', 'A thin layer over the whole leaf, with brighter white spots where the droplets dried', 'txt']], tag: 'Illustration', src: 'Drawing. Not to scale.' },
        run(L) {
          tw(L, { mist: 0 }, .3); tw(L, { vap: 1 }, 1, 'io2', .3); tw(Lf.s, { dry: 1 }, 6.5, 'lin', .4); tw(L, { vap: 0 }, 1.6, 'io2', 5.6);
          tw(Lf.s, { z: 1.85, x: 1.2, y: .04 }, 8, 'io2');
        } },
      { // 3.8 the real leaf
        info: { big: [['The real leaf', 'Sprayed ज्वारी, Latur', 'txt']], tag: 'Photograph', src: 'Photograph: Phase 0 field record, Latur, November 2026' },
        run(L) {
          tw(L, { vap: 0, mist: 0 }, .3);
          P.slots('leaf_real', { x: .5, y: .43, z: 1.0 }, null); Object.assign(P.s, { m: 0, a: 1, dim: 0, sway: .4, shim: 0, dusk: 0, split: 0, ta: 0, tb: 0 });
          tw(Lf.s, { a: 0 }, 1.8, 'io2'); tw(P.s, { az: 1.22 }, 7, 'out');
        } },
      { // 3.9 sprayed beside unsprayed
        info: { big: [['Sprayed in front. Unsprayed behind.', 'Two halves of one plot, Latur', 'txt']], tag: 'Photograph', src: 'Photograph: Phase 0 field record, Latur, November 2026' },
        run(L) { P.to('rows_real', { x: .5, y: .5, z: 1.0 }, 1.6); P.cam({ z: 1.12 }, 7, 'out'); } }
    ],
    draw(c, L, t) {
      Lf.rays(c, t, { a: L.rays * (1 - Lf.s.dim) * Lf.s.a, refl: L.refl });
      Lf.mist(c, t, L.mist * Lf.s.a); Lf.splashes(c); Lf.vapour(c, t, L.vap * Lf.s.a);
    }
  });

  // =====================================================================
  // Scene 4 · How it cools: two reasons (animation on the drawn leaf)
  // =====================================================================
  HS.scenes.push({
    id: 4, q: Q2, title: 'How it cools',
    local() { return { rays: 0, refl: .85, vap: 0, seep: 0, lab: 0 }; },
    steps: [
      { info: { big: [['Untreated leaf', 'Sunlight arrives, sinks in and becomes heat', 'txt heat']], tag: 'Illustration', src: 'Drawing. The warm colour is not a thermal image.' },
        run(L) {
          Object.assign(Lf.s, Lf.fresh(), MIXED, { x: 1.5, y: -.02, z: 1.2 });
          tw(Lf.s, { a: 1 }, 1.4, 'io2'); tw(P.s, { a: 0 }, .1, 'lin', 1.5);
          tw(L, { rays: 1 }, 1, 'io2', 1.2); tw(Lf.s, { heat: .9 }, 5, 'io2', 1.6); tw(Lf.s, { z: 1.42 }, 7, 'out');
        } },
      { info: { big: [['One: the film sends sunlight back', 'Light that leaves the leaf does not become heat', 'txt']], tag: 'Illustration', src: 'Drawing. How much light the film returns is measured in the laboratory phase.' },
        run(L) { L.refl = .85; tw(Lf.s, { film: 1 }, 1.8, 'io2'); tw(Lf.s, { heat: .3 }, 3.5, 'io2', 1.0); } },
      { info: { big: [['Two: moisture', 'The spray’s water evaporates and carries heat away. The leaf takes some of it in.', 'txt water']], tag: 'Illustration', src: 'The presenter’s explanation, drawn. The water-only comparison in the trial measures how much each of the two contributes.' },
        run(L) {
          tw(L, { rays: .3 }, 1); tw(Lf.s, { wet: 1 }, 1.8, 'io2'); tw(L, { vap: 1, seep: 1 }, 1.2, 'io2', 1.3);
          tw(Lf.s, { cool: .9, heat: 0 }, 3.5, 'io2', 1.4); tw(Lf.s, { z: 1.9, x: 1.42 }, 6, 'io2');
        } },
      { info: { big: [['The treated leaf runs cooler', 'How much cooler was measured in Latur', 'txt']], tag: 'Illustration', src: 'Drawing. The warm and cool colours are not a thermal image.' },
        run(L) {
          tw(L, { vap: 0, seep: 0 }, .8); tw(Lf.s, { dry: 1 }, 2.2, 'lin'); tw(Lf.s, { z: 1.22, x: 1.5 }, 2.4, 'io2');
          tw(Lf.s, { split: 1 }, 1.0, 'io2', 1.4); tw(Lf.s, { heat: .9, cool: .8 }, 2.2, 'io2', 1.6); tw(L, { rays: 1 }, 1, 'io2', 1.8); tw(L, { lab: 1 }, .8, 'io2', 2.0);
        } },
      { info: { big: [['After sunset the two read the same', 'No sunlight, no difference', 'txt']], tag: 'Illustration', src: 'Drawing. The measured evening readings follow.' },
        run(L) { tw(L, { rays: 0 }, 1.6, 'io2'); tw(Lf.s, { dusk: .85, sun: .55, heat: 0, cool: 0 }, 3, 'io2'); } }
    ],
    draw(c, L, t) {
      if (L.lab > 0.01) {
        c.globalAlpha = L.lab;
        T(c, 'UNTREATED', 480, 190, { size: 26, w: 600, align: 'center', ls: '5px' });
        T(c, 'TREATED', 1440, 190, { size: 26, w: 600, align: 'center', ls: '5px' });
        c.globalAlpha = 1;
      }
      Lf.rays(c, t, { a: L.rays * Lf.s.a, refl: L.refl });
      Lf.vapour(c, t, L.vap * Lf.s.a);
      if (L.seep > 0.01) {          // moisture drawn into the leaf around each droplet
        const k = Lf.px(); c.save(); c.strokeStyle = '#8fd0f5';
        Lf.visible(8).forEach((v, i) => {
          for (let j = 0; j < 2; j++) {
            const life = ((t * 0.28 + i * 0.31 + j * .5) % 1), R = v.d.r * k * (1.9 - life * 1.0);
            c.globalAlpha = L.seep * Lf.s.a * Math.sin(life * Math.PI) * .55; c.lineWidth = 1.5 + 2 * life;
            c.beginPath(); c.ellipse(v.x, v.y, R * v.d.el, R, v.d.rot - Lf.s.ang, 0, 7); c.stroke();
          }
        });
        c.restore();
      }
    }
  });
})();
