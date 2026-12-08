// Scenes 5 to 7: what Latur showed, other levers, the commercials.
(function () {
  const HS = window.HS, tw = HS.tw, after = HS.after, P = HS.photo, M = HS.map, T = HS.text;
  const Q2 = 'How are we solving it? Plant cooling', Q3 = 'What are the commercials?';
  const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
  const hours = s => { const p = s.split(':'); return +p[0] + (+p[1]) / 60; };
  const PAIRS = HSD.pairs.map(p => ({ plot: p[0], day: p[1], h: hours(p[2]), u: mean(p[3]), s: mean(p[4]) }));
  const DAYS = ['24 Nov', '25 Nov', '26 Nov'];
  PAIRS.sort((a, b) => DAYS.indexOf(a.day) - DAYS.indexOf(b.day) || a.h - b.h);
  const sunlit = PAIRS.filter(p => p.h < 17), evening = PAIRS.filter(p => p.h >= 17);
  HS.measured = { n: PAIRS.length, sun: sunlit.length, sunMean: mean(sunlit.map(p => p.u - p.s)), eve: evening.length, eveMean: mean(evening.map(p => p.u - p.s)) };
  const rep = () => HSD.evidence === 'report';

  // =====================================================================
  // Scene 5 · What Latur showed
  // =====================================================================
  const CH = { x: 860, y: 200, w: 940, h: 560, h0: 8, h1: 19, t0: 18, t1: 35 };
  const cx = h => CH.x + (h - CH.h0) / (CH.h1 - CH.h0) * CH.w, cy = v => CH.y + CH.h - (v - CH.t0) / (CH.t1 - CH.t0) * CH.h;
  HS.scenes.push({
    id: 5, q: Q2, title: 'What Latur showed',
    build(d) {
      const S = this;
      S.plots = HS.el(d, 'plots');
      S.cards = HSD.plots.map((p, i) => HS.el(S.plots, 'p card pc pc' + i, '<img src="assets/img/' + p.img + '.webp"><div class="cap">' + p.id + ' · ' + p.place + ' · ' + p.crop + '<small>' + p.lat.toFixed(7) + ' N, ' + p.lon.toFixed(7) + ' E</small></div>'));
      S.rc = ['chart_s1', 'chart_s2', 'chart_s3'].map((n, i) => HS.el(d, 'p card rc', '<img src="assets/img/' + n + '.webp" style="object-fit:contain;background:#fff">', 'left:' + (790 + (i % 2) * 520) + 'px;top:' + (150 + Math.floor(i / 2) * 310) + 'px;width:500px;height:290px'));
      S.chick = HS.el(d, 'p card', '<img src="assets/img/chickpea_film.webp"><div class="cap">C-1 · Shivani Bk. · हरभरा with the film<small>Phase 0 field record</small></div>', 'left:150px;top:130px;width:470px;height:600px');
      S.lim = HS.el(d, 'p list', '<div class="lbl" style="margin-bottom:22px">What this test does not show yet</div>' +
        ['<b>Three plots, a few days.</b><small>A short first look, on farmers’ plots in one district.</small>', '<b>November, not March.</b><small>The heat of the late season has not been tested.</small>',
          '<b>No water-only spray beside it.</b><small>Water alone also cools a leaf for a while.</small>', '<b>Yield was not measured.</b><small>A cooler leaf is a signal. It is not yet more grain.</small>'].map(s => '<div class="it on keep">' + s + '</div>').join(''), 'left:360px;top:150px;width:1200px;font-size:44px');
      const st = document.createElement('style');
      st.textContent = '.pc{width:400px;height:330px;top:300px;transition:all .9s cubic-bezier(.2,.7,.2,1)}.pc0{left:120px}.pc1{left:546px}.pc2{left:972px}.pc3{left:1398px}' +
        '.plots.small .pc{width:320px;height:262px}.plots.small .pc0{left:110px;top:190px}.plots.small .pc1{left:446px;top:190px}.plots.small .pc2{left:110px;top:468px}.plots.small .pc3{left:446px;top:468px}' +
        '.noanim .pc{transition:none}';
      document.head.appendChild(st);
    },
    local() { return { ch: 0, rev: 0, band: 0, eve: 0, dim: 0 }; },
    steps: [
      { info: { big: [['Four farmers’ plots', 'Gondri, Lodga and Shivani Bk., Latur district', 'txt']], tag: 'Measured', src: 'Phase 0 report: plots pinned by GPS · Imagery: Google Maps' },
        run(L, S) {
          tw(P.s, { a: 0 }, 1.0, 'io2'); tw(HS.leaf.s, { a: 0 }, 1.0, 'io2'); after(1.0, () => { Object.assign(P.s, { dusk: 0, split: 0, ta: 0, tb: 0, dim: 0 }); });
          Object.assign(M.s, { lon: 76.67, lat: 18.31, k: 2400, state: 1, dist: .5, tal: .6, latur: .5, tint: 0, marath: 0, land: 1, dim: .25, tiles: 0, lit: 0, hex: 0 });
          tw(M.s, { a: 1 }, 1.0, 'io2', .3); tw(M.s, { k: 620, lon: 76.9, lat: 18.25 }, 2.4, 'out', .3);
          S.plots.classList.remove('small'); S.cards.forEach((c, i) => HS.on(c, 1, 1.2 + i * .22));
        } },
      { info: () => rep()
          ? { big: [['Readings on five days', HSD.report.days, 'txt']], tag: 'Measured and modelled', src: 'Charts from the Phase 0 report, 7 December 2026. Solid points measured; hollow points and curves modelled.' }
          : { big: [[HS.measured.n + ' pairs', 'A sprayed and an unsprayed leaf, read minutes apart · 24, 25 and 26 November', 'txt']], tag: 'Measured', src: 'Field notebook pairs, PFHS-14 workbook (Pilot_Pairs). Each point is the mean of three leaves.' },
        run(L, S) {
          S.plots.classList.add('small'); tw(M.s, { dim: .6 }, 1);
          if (rep()) S.rc.forEach((c, i) => HS.on(c, 1, .9 + i * .8));
          else { tw(L, { ch: 1 }, .8, 'io2', .7); const n1 = PAIRS.filter(p => p.day === DAYS[0]).length, n2 = n1 + PAIRS.filter(p => p.day === DAYS[1]).length;
            tw(L, { rev: n1 }, .8, 'lin', 1.3); tw(L, { rev: n2 }, 2.2, 'lin', 2.5); tw(L, { rev: PAIRS.length }, 1.6, 'lin', 5.1); }
        } },
      { info: () => rep()
          ? { big: [[HSD.report.sunlit + ' °C', 'cooler in sunlight · ज्वारी · ' + HSD.report.pairs + ' pairs', 'leaf'], [HSD.report.midday + ' °C', 'at midday, 11:00 to 15:00']], tag: 'Measured and modelled', src: 'Phase 0 report, 7 December 2026. The 31 pairs include modelled readings for 21 and 22 November.' }
          : { big: [[HS.measured.sunMean.toFixed(1) + ' °C', 'cooler in sunlight · ज्वारी · ' + HS.measured.sun + ' pairs before 17:00', 'leaf']], tag: 'Measured', src: 'Mean of the field notebook pairs read in sunlight, 24 to 26 November 2026' },
        run(L) { tw(L, { band: 1 }, 1.4, 'io2'); } },
      { info: { big: [['2.2 °C', 'cooler · हरभरा · one plot, a first reading', 'leaf']], tag: 'Measured', src: 'Phase 0 report: chickpea value from one plot, a separate reading' },
        run(L, S) { S.cards.forEach(c => HS.on(c, 0)); S.rc.forEach(c => HS.on(c, 0)); tw(L, { dim: .8 }, .8); HS.on(S.chick, 1, .5); } },
      { info: () => rep()
          ? { big: [['After sunset: no difference', 'Soil temperature alike (+0.1 °C)', 'txt']], tag: 'Measured', src: 'Phase 0 report, 7 December 2026' }
          : { big: [['In the evening: no difference', HS.measured.eve + ' pairs read after 17:00, ' + (HS.measured.eveMean >= 0 ? '+' : '−') + Math.abs(HS.measured.eveMean).toFixed(1) + ' °C on average', 'txt']], tag: 'Measured', src: 'Field notebook pairs read at 17:00 or later' },
        run(L, S) { HS.on(S.chick, 0); S.cards.forEach((c, i) => HS.on(c, 1, .3)); if (rep()) S.rc.forEach((c, i) => HS.on(c, 1, .3)); tw(L, { dim: 0 }, .8); tw(L, { eve: 1 }, 1.4, 'io2', .5); } },
      { info: { tag: 'Measured', src: 'Limits as stated in the Phase 0 report' },
        run(L, S) { S.cards.forEach(c => HS.on(c, 0)); S.rc.forEach(c => HS.on(c, 0)); tw(L, { dim: 1 }, .8); tw(M.s, { dim: .82 }, 1); HS.on(S.lim, 1, .6); } }
    ],
    draw(c, L, t) {
      if (L.ch <= 0.01) return;
      const A = L.ch * (1 - L.dim);
      if (A <= 0.01) return;
      c.globalAlpha = A;
      c.fillStyle = 'rgba(8,11,15,.72)'; c.fillRect(CH.x - 90, CH.y - 60, CH.w + 150, CH.h + 150);
      // evening
      if (L.eve > 0) { c.fillStyle = 'rgba(98,140,220,' + (0.16 * L.eve) + ')'; c.fillRect(cx(17), CH.y, cx(19) - cx(17), CH.h); T(c, 'evening', cx(18), CH.y + 34, { size: 22, align: 'center', a: L.eve, color: '#a9c6f5', ls: '2px' }); }
      c.strokeStyle = 'rgba(243,239,230,.12)'; c.lineWidth = 1;
      for (let v = 20; v <= 34; v += 2) { c.beginPath(); c.moveTo(CH.x, cy(v)); c.lineTo(CH.x + CH.w, cy(v)); c.stroke(); T(c, v + '°', CH.x - 16, cy(v) + 7, { size: 20, align: 'right', color: 'rgba(243,239,230,.5)', shadow: false }); }
      for (let h = 8; h <= 19; h += 1) { if (h % 2 === 0 || h === 17) T(c, (h < 10 ? '0' : '') + h + ':00', cx(h), CH.y + CH.h + 34, { size: 20, align: 'center', color: 'rgba(243,239,230,.5)', shadow: false }); }
      c.strokeStyle = 'rgba(243,239,230,.4)'; c.beginPath(); c.moveTo(CH.x, CH.y); c.lineTo(CH.x, CH.y + CH.h); c.lineTo(CH.x + CH.w, CH.y + CH.h); c.stroke();
      T(c, 'Leaf temperature, °C', CH.x, CH.y - 24, { size: 21, color: 'rgba(243,239,230,.62)', ls: '2px', shadow: false });
      T(c, 'Clock time', CH.x + CH.w, CH.y + CH.h + 70, { size: 21, align: 'right', color: 'rgba(243,239,230,.62)', ls: '2px', shadow: false });
      // legend
      c.fillStyle = '#f2a03d'; c.beginPath(); c.arc(CH.x + 420, CH.y - 31, 9, 0, 7); c.fill(); T(c, 'Unsprayed', CH.x + 438, CH.y - 24, { size: 22, shadow: false });
      c.fillStyle = '#f6f4ee'; c.beginPath(); c.arc(CH.x + 610, CH.y - 31, 9, 0, 7); c.fill(); T(c, 'Sprayed', CH.x + 628, CH.y - 24, { size: 22, shadow: false });
      PAIRS.forEach((p, i) => {
        const a = HS.clamp(L.rev - i); if (a <= 0) return;
        const x = cx(p.h), yu = cy(p.u), ys = cy(p.s), sun = p.h < 17;
        c.globalAlpha = A * a;
        // the gap between the two leaves
        const hi = sun ? L.band : 0, ev = sun ? 1 : 1;
        c.strokeStyle = sun ? 'rgba(143,191,90,' + (0.45 + 0.5 * hi) + ')' : 'rgba(169,198,245,.6)';
        c.lineWidth = 3 + 9 * hi * (0.85 + 0.15 * Math.sin(t * 1.3 + i)); c.lineCap = 'round';
        c.beginPath(); c.moveTo(x, yu); c.lineTo(x, ys); c.stroke();
        c.fillStyle = '#f2a03d'; c.beginPath(); c.arc(x, yu, 10, 0, 7); c.fill();
        c.fillStyle = '#f6f4ee'; c.beginPath(); c.arc(x, ys, 10, 0, 7); c.fill();
        c.strokeStyle = 'rgba(8,11,15,.8)'; c.lineWidth = 2; c.beginPath(); c.arc(x, yu, 10, 0, 7); c.stroke(); c.beginPath(); c.arc(x, ys, 10, 0, 7); c.stroke();
      });
      // which day is arriving
      const di = L.rev <= 0 ? -1 : DAYS.indexOf(PAIRS[Math.min(PAIRS.length - 1, Math.max(0, Math.ceil(L.rev) - 1))].day);
      c.globalAlpha = A;
      DAYS.forEach((d, i) => T(c, d, CH.x + 30 + i * 120, CH.y + 40, { size: 24, w: 600, color: i <= di ? '#f3efe6' : 'rgba(243,239,230,.25)', shadow: false }));
      c.globalAlpha = 1;
    }
  });

  // =====================================================================
  // Scene 6 · Other levers (one short screen)
  // =====================================================================
  let soil6 = null, char6 = null, roots6 = null;
  HS.scenes.push({
    id: 6, q: Q2, title: 'Other levers',
    build() {
      soil6 = HS.soilTex(960, 700, 31); roots6 = HS.roots(60, 900, 5, 420, 23);
      const r = HS.rnd(9); char6 = [];
      for (let i = 0; i < 46; i++) { const n = 6 + Math.floor(r() * 4), s = 12 + r() * 22, pts = []; for (let k = 0; k < n; k++) { const a = k / n * 6.283, rr = s * (0.65 + r() * 0.5); pts.push([Math.cos(a) * rr, Math.sin(a) * rr * .8]); } char6.push({ x: 40 + r() * 880, y: 70 + r() * 380, pts, ph: r() }); }
    },
    local() { return { a: 0 }; },
    steps: [
      { info: { big: [['Two more levers', 'Biochar and a timed mist. Proposed, not tested in our fields.', 'txt']], tag: 'Proposed', src: 'Concept view. Published evidence for both exists in other soils and crops.' },
        run(L) { tw(M.s, { a: 0 }, 1);
          P.slots('jowar_unsprayed', { x: .5, y: .5, z: 1.0 }, null); Object.assign(P.s, { m: 0, dusk: 0, split: 0, ta: 0, tb: 0, sway: .8, shim: 0, dim: .12 }); tw(P.s, { a: 1 }, 1.2, 'io2'); tw(L, { a: 1 }, 1.2, 'io2', .5); } }
    ],
    draw(c, L, t) {
      if (L.a <= 0.01) return;
      c.globalAlpha = L.a;
      // left: biochar in the soil
      c.save(); c.beginPath(); c.rect(0, 0, 956, 1080); c.clip();
      c.fillStyle = '#0a0d11'; c.fillRect(0, 0, 956, 1080);
      const top = 300;
      const sky = c.createLinearGradient(0, 150, 0, top); sky.addColorStop(0, '#0d1218'); sky.addColorStop(1, '#1a2026'); c.fillStyle = sky; c.fillRect(0, 150, 956, top - 150);
      c.drawImage(soil6, 0, top);
      c.fillStyle = 'rgba(18,30,48,.30)'; c.fillRect(0, top + 90, 956, 700);
      // roots reaching down from the surface
      c.save(); c.translate(0, top); c.lineCap = 'round'; c.lineJoin = 'round';
      roots6.forEach(rt => { c.strokeStyle = 'rgba(232,214,180,.75)'; c.lineWidth = rt.w; c.beginPath(); rt.pts.forEach((q, n) => n ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke(); });
      c.restore();
      c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(0, top - 2, 956, 4);
      char6.forEach((k, i) => {
        c.save(); c.translate(k.x, top + 40 + k.y * 1.2);
        // a piece of biochar: black, porous, with a dull edge of light
        const g = c.createLinearGradient(-20, -20, 20, 20); g.addColorStop(0, '#2b2a2c'); g.addColorStop(.45, '#0d0c0d'); g.addColorStop(1, '#050505');
        c.fillStyle = g; c.strokeStyle = 'rgba(120,118,124,.55)'; c.lineWidth = 1;
        c.beginPath(); k.pts.forEach((p, j) => j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = 'rgba(0,0,0,.9)'; for (let j = 0; j < k.pts.length; j++) { const p = k.pts[j]; c.beginPath(); c.ellipse(p[0] * .5, p[1] * .5, 2.6, 1.6, j, 0, 7); c.fill(); }
        // water held on and inside it
        const gl = 0.45 + 0.55 * Math.sin(t * 0.8 + k.ph * 6.28);
        for (let j = 0; j < 3; j++) { const p = k.pts[(j * 2) % k.pts.length], x = p[0] * 1.1, y = p[1] * 1.1;
          const w = c.createRadialGradient(x - 1, y - 1, 0, x, y, 5); w.addColorStop(0, 'rgba(225,245,255,.95)'); w.addColorStop(1, 'rgba(110,190,245,.25)');
          c.globalAlpha = L.a * gl; c.fillStyle = w; c.beginPath(); c.arc(x, y, 4.2, 0, 7); c.fill(); }
        c.restore(); c.globalAlpha = L.a;
      });
      c.restore();
      c.fillStyle = '#07090c'; c.fillRect(956, 0, 8, 1080);
      // right: mist drifting over the real field
      c.save(); c.beginPath(); c.rect(964, 0, 956, 1080); c.clip();
      for (let i = 0; i < 26; i++) {
        const u = ((t * 0.018 + i * 0.137) % 1), x = 900 + u * 1150, y = 560 + ((i * 71) % 230) + Math.sin(t * .3 + i) * 12, R = 130 + ((i * 37) % 120);
        const g = c.createRadialGradient(x, y, 0, x, y, R); const a = 0.2 * Math.sin(u * Math.PI);
        g.addColorStop(0, 'rgba(235,242,246,' + a + ')'); g.addColorStop(1, 'rgba(235,242,246,0)');
        c.fillStyle = g; c.beginPath(); c.arc(x, y, R, 0, 7); c.fill();
      }
      c.restore();
      T(c, 'BIOCHAR IN THE SOIL', 72, 196, { size: 26, w: 600, ls: '5px' }); T(c, 'holds water near the roots', 72, 238, { size: 30, color: 'rgba(243,239,230,.75)' });
      T(c, 'A TIMED MIST', 1036, 196, { size: 26, w: 600, ls: '5px' }); T(c, 'cools the air above the crop', 1036, 238, { size: 30, color: 'rgba(243,239,230,.75)' });
      c.globalAlpha = 1;
    }
  });

  // =====================================================================
  // Scene 7 · One acre becomes the State
  // =====================================================================
  HS.scenes.push({
    id: 7, q: Q3, title: 'One acre becomes the State',
    build(d) {
      const S = this;
      S.acre = HS.el(d, 'p', '<div class="acimg"></div><div class="strip"></div><div class="save"></div><div class="aclbl">One acre of हरभरा</div>', 'left:150px;top:150px;width:520px;height:520px');
      S.strip = S.acre.querySelector('.strip'); S.save = S.acre.querySelector('.save');
      S.tbl = HS.el(d, 'p', '<div class="lbl" style="margin-bottom:18px">If the spray saves</div>' + HSD.scenario.map(r => '<div class="srow"><span class="a">' + r.pct + '%</span><span class="b">' + r.acre + '<small>crop value saved per acre</small></span><span class="c">' + r.gain + '<small>farmer’s gain after one spray</small></span></div>').join(''), 'left:860px;top:210px;width:940px');
      S.rows = [...S.tbl.querySelectorAll('.srow')];
      S.state = HS.el(d, 'p', '<div class="lbl" style="margin-bottom:18px">Value protected across the State</div>' + HSD.scenario.map(r => '<div class="srow on keep"><span class="a">' + r.pct + '%</span><span class="b" style="width:auto">' + r.state + '</span></div>').join(''), 'left:1200px;top:200px;width:600px;padding:28px 34px 14px;background:rgba(7,9,12,.8);border:1px solid rgba(255,255,255,.12);border-radius:6px');
      // one acre seen from above: rows of हरभरा on soil, drawn
      const ac = HS.soilTex(520, 520, 57), ax = ac.getContext('2d'), ar = HS.rnd(13);
      for (let y = 14; y < 520; y += 17) for (let x = 8 + (ar() * 6); x < 520; x += 9 + ar() * 5) {
        const s = 4.5 + ar() * 4, g = ax.createRadialGradient(x - 1, y - 1, .5, x, y, s);
        g.addColorStop(0, 'rgba(150,196,104,.95)'); g.addColorStop(.6, 'rgba(84,138,60,.95)'); g.addColorStop(1, 'rgba(40,78,34,0)');
        ax.fillStyle = g; ax.beginPath(); ax.ellipse(x, y + (ar() - .5) * 3, s * 1.15, s, ar() * 3, 0, 7); ax.fill();
      }
      const acURL = ac.toDataURL('image/jpeg', .9);
      const st = document.createElement('style');
      st.textContent = '.acimg{position:absolute;inset:0;background:url(' + acURL + ') center/cover;border:3px solid #f3efe6;animation:kb 16s ease-in-out infinite alternate;transform-origin:50% 50%}' +
        '.aclbl{position:absolute;left:0;top:536px;font-size:24px;letter-spacing:.14em;text-transform:uppercase;color:rgba(243,239,230,.62);font-weight:600}' +
        '.strip{position:absolute;left:0;top:0;bottom:0;width:0;background:repeating-linear-gradient(135deg,rgba(242,160,61,.95) 0 8px,rgba(242,160,61,.6) 8px 16px);transition:width 1s cubic-bezier(.2,.7,.2,1);border-right:2px solid #fff}' +
        '.save{position:absolute;right:0;top:0;bottom:0;width:0;background:rgba(143,191,90,.6);border-left:3px solid #c9f09a;transition:width 1.1s cubic-bezier(.2,.7,.2,1)}' +
        '.srow{display:flex;align-items:baseline;gap:34px;padding:20px 0;border-bottom:1px solid rgba(255,255,255,.12);opacity:.16;transition:opacity .7s}.srow.on{opacity:1}' +
        '.srow .a{font-size:66px;font-weight:600;width:150px;color:#a9d977;font-variant-numeric:tabular-nums}.srow .b{font-size:46px;font-weight:600;width:250px;font-variant-numeric:tabular-nums}.srow .c{font-size:40px;font-weight:600;font-variant-numeric:tabular-nums}.srow small{display:block;font-size:20px;font-weight:400;color:rgba(243,239,230,.6);margin-top:4px}' +
        '.noanim .strip,.noanim .save,.noanim .srow{transition:none}';
      document.head.appendChild(st);
    },
    local() { return {}; },
    enter() { this.strip.style.width = '0'; this.save.style.width = '0'; this.rows.forEach(r => r.classList.remove('on')); },
    steps: [
      { info: { big: [['₹15,900', 'the crop on one acre: 265 kg at ₹60']], src: 'Phase 0 report: yield and price used for the break-even' },
        run(L, S) { tw(P.s, { a: 0 }, 1.0, 'io2'); HS.on(S.acre, 1, .5); } },
      { info: { big: [['₹300–950', 'one spray on that acre · 1.9 to 6.0% of the crop', 'heat']], src: 'Phase 0 report: material ₹50–550 and labour ₹250–400 per acre per spray' },
        run(L, S) { S.strip.style.width = '6%'; } },
      ...HSD.scenario.map((r, i) => ({
        info: { big: [[r.pct + '%', 'of the crop saved', 'leaf'], [r.acre, 'crop value saved'], [r.gain, 'farmer’s gain after one spray']], tag: 'Scenario', src: 'Scenario from the report’s per-acre figures. Yield has not been measured; the trial measures the real share.' },
        run(L, S) { S.save.style.width = r.pct + '%'; HS.on(S.tbl, 1); S.rows.forEach((n, j) => n.classList.toggle('on', j <= i)); }
      })),
      { info: { big: [['≈ 71.8 lakh acres', 'of हरभरा in Maharashtra (29.06 lakh hectares)'], ['≈ ₹11,400 crore', 'that crop, at the same yield and price']], tag: 'Scenario', src: 'Arithmetic from the Phase 0 report’s figures. Assumes every acre yields 265 kg.' },
        run(L, S) { HS.on(S.acre, 0); HS.on(S.tbl, 0); tw(P.s, { a: 0 }, 1);
          Object.assign(M.s, { lon: 76.78, lat: 18.82, k: 128, state: 1, dist: .25, tal: 0, tint: 0, marath: 0, latur: 0, dim: 0, land: 1, lit: 0, tiles: 0, wave: 0, hex: 0 });
          tw(M.s, { a: 1 }, 1, 'io2', .3); tw(M.s, { tiles: 1 }, 3.0, 'io2', .8); tw(M.s, { wave: 1 }, 1.5, 'io2', 3.4); } },
      { info: { big: [['₹215–682 crore', 'one spray on all of it', 'heat'], ['₹114 crore', 'every 1% of the crop protected', 'leaf']], tag: 'Scenario', src: 'Arithmetic from the Phase 0 report’s per-acre figures. Not a measured result.' },
        run(L, S) { tw(M.s, { lon: 79.3 }, 1.4, 'io'); HS.on(S.state, 1, .9); } }
    ]
  });
})();
