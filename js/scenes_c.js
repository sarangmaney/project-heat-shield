// Scenes 8 to 11: who gains, how-when-where, TĀRAṆ recording, the ask.
(function () {
  const HS = window.HS, tw = HS.tw, after = HS.after, P = HS.photo, M = HS.map, T = HS.text;
  const Q4 = 'How does it benefit everyone?', Q5 = 'Is it possible? How, when, where', Q6 = 'The ask';

  // =====================================================================
  // Scene 8 · The ripple
  // =====================================================================
  const RING = [
    ['The farmer', 'Something to use before the loss, with a pump already owned'],
    ['Local suppliers and spray operators', 'The material and the work stay local'],
    ['Universities and KVKs', 'Open data from Maharashtra’s own fields'],
    ['The State', 'Evidence before spending, with results published either way'],
    ['The next drought', 'Maharashtra starts from what it has measured']
  ];
  HS.scenes.push({
    id: 8, q: Q4, title: 'The ripple',
    build(d) {
      this.list = HS.el(d, 'p list on keep', RING.map((r, i) => '<div class="it"><b>' + r[0] + '</b><small>' + r[1] + '</small></div>').join(''), 'left:1010px;top:140px;width:800px;font-size:40px');
      this.items = [...this.list.querySelectorAll('.it')];
    },
    local() { return { a: 0, n: 0 }; },
    steps: RING.map((r, i) => ({
      info: { src: i === 0 ? 'What each group gets from the programme. No income gain is claimed: yield has not been measured.' : 'What each group gets from the programme. No income gain is claimed: yield has not been measured.' },
      run(L, S) {
        if (i === 0) {
          tw(M.s, { a: 0 }, 1.2, 'io2');
          P.slots('field_rows', { x: .5, y: .5, z: 1.25 }, null); Object.assign(P.s, { m: 0, dusk: 0, split: 0, ta: 0, tb: 0, sway: 1, shim: 0 });
          tw(P.s, { a: 1, dim: .5 }, 1.2, 'io2'); tw(P.s, { az: 1.0 }, 3, 'out'); tw(L, { a: 1 }, 1, 'io2', .5);
        }
        tw(L, { n: i + 1 }, 1.2, 'out', i === 0 ? .8 : 0); HS.on(S.items[i], 1, i === 0 ? 1.0 : .2);
      }
    })),
    draw(c, L, t) {
      if (L.a <= 0.01) return;
      const X = 500, Y = 560;
      for (let i = 0; i < 5; i++) {
        const a = HS.clamp(L.n - i); if (a <= 0) continue;
        const R = (90 + i * 92) * (0.7 + 0.3 * a);
        c.globalAlpha = L.a * a * (i === Math.ceil(L.n) - 1 ? 1 : .55);
        c.strokeStyle = i === 0 ? '#a9d977' : '#f3efe6'; c.lineWidth = i === Math.ceil(L.n) - 1 ? 3.5 : 2;
        c.beginPath(); c.arc(X, Y, R, 0, 7); c.stroke();
        T(c, String(i + 1), X + R * Math.cos(-0.55) + 16, Y + R * Math.sin(-0.55) - 8, { size: 26, w: 600 });
      }
      // a slow ripple moving outward through the rings already shown
      const maxR = 90 + (Math.max(1, L.n) - 1) * 92;
      for (let k = 0; k < 2; k++) {
        const u = ((t * 0.16 + k * .5) % 1), R = 30 + u * (maxR - 30);
        c.globalAlpha = L.a * Math.sin(u * Math.PI) * .5; c.strokeStyle = '#f2e6c4'; c.lineWidth = 6 * (1 - u) + 1;
        c.beginPath(); c.arc(X, Y, R, 0, 7); c.stroke();
      }
      c.globalAlpha = L.a; c.fillStyle = '#a9d977'; c.beginPath(); c.arc(X, Y, 12, 0, 7); c.fill();
      T(c, 'One field', X, Y + 48, { size: 22, w: 600, align: 'center', ls: '3px' });
      c.globalAlpha = 1;
    }
  });

  // =====================================================================
  // Scene 9 · The map as a timeline
  // =====================================================================
  const SEG = [[.00, .14, 'Dec 2026', 'Laboratory'], [.16, .40, 'Jan – Mar 2027', 'Trial in Latur'], [.46, .60, 'Jul – Sep 2027', 'Setup'], [.62, .86, 'Rabi 2027–28', '90 farms'], [.88, 1.0, 'Jun 2028', 'State report']];
  HS.scenes.push({
    id: 9, q: Q5, title: 'The map as a timeline',
    build(d) {
      const S = this;
      S.rules = HS.el(d, 'p list', '<div class="lbl" style="margin-bottom:22px">Pass rules, fixed before any data comes in</div><div class="it on keep"><b>At least 1.5 °C cooler</b> than a water-only spray, on clear days</div><div class="it on keep"><b>No more than 5%</b> yield loss</div><div class="it on keep"><small>Also in the protocol: at least 70% of kaolin’s cooling at equal or lower cost, and every lot within the metals benchmark.</small></div>', 'left:300px;top:250px;width:1320px;font-size:60px');
      S.lab = HS.el(d, 'p', '<div class="lbl" style="margin-bottom:14px">Every lot of material, tested before use</div>' + ['Clay type', 'Whiteness', 'Particle size', 'Metals', 'Silica'].map((x, i) => '<div class="lt" style="animation-delay:' + (i * .9) + 's"><i></i>' + x + '</div>').join(''), 'left:1210px;top:270px;width:520px;padding:28px 34px 20px;background:rgba(7,9,12,.8);border:1px solid rgba(255,255,255,.12);border-radius:6px');
      S.grid = HS.el(d, 'p', '<div class="lbl" style="margin-bottom:16px">48 plots · six treatments in four blocks, for each crop</div><div class="g2"><div><div class="gl">ज्वारी</div><div class="gg">' + '<i></i>'.repeat(24) + '</div></div><div><div class="gl">हरभरा</div><div class="gg">' + '<i></i>'.repeat(24) + '</div></div></div>', 'left:1000px;top:270px;width:820px;padding:26px 30px 30px;background:rgba(7,9,12,.78);border:1px solid rgba(255,255,255,.12);border-radius:6px');
      S.zones = HS.el(d, 'p on keep', '<div class="lbl" style="margin-bottom:14px">Nine agro-climatic zones · ten farms in each</div>' + HSD.zones.map(z => '<div class="zr"><span>' + z + '</span><b>' + '<i></i>'.repeat(10) + '</b></div>').join(''), 'left:1110px;top:250px;width:720px;opacity:1');
      S.zr = [...S.zones.querySelectorAll('.zr')]; S.zl = S.zones.querySelector('.lbl');
      S.how = HS.el(d, 'p', '<div class="card hw nodr"><div class="cap" style="background:none;position:absolute;top:50%;bottom:auto;transform:translateY(-50%);padding:0 34px"><span class="pill" style="color:#a9d977">Today</span><div style="margin-top:16px;font-size:40px;line-height:1.2">Knapsack spraying</div><small style="font-size:22px;margin-top:12px">The farmer’s own pump, as used on the Phase 0 plots.</small></div></div>' +
        (HS.img.drone ? '<div class="card hw" style="left:520px"><img src="' + HS.src('drone') + '"><div class="cap"><span class="pill" style="color:#c9a7e8">In development</span><div style="margin-top:10px">Drone spraying</div></div></div>'
          : '<div class="card hw nodr" style="left:520px"><div class="cap" style="background:none;position:absolute;top:50%;bottom:auto;transform:translateY(-50%);padding:0 34px"><span class="pill" style="color:#c9a7e8">In development</span><div style="margin-top:16px;font-size:40px;line-height:1.2">Drone spraying</div><small style="font-size:22px;margin-top:12px">Needs less water. A few tests will finalise the exact combination. Three nozzle types are tested in the statewide phase.</small></div></div>'), 'left:440px;top:250px;width:1040px;height:540px');
      const st = document.createElement('style');
      st.textContent = '.g2{display:flex;gap:60px}.gl{font-size:34px;margin-bottom:12px}.gg{display:grid;grid-template-columns:repeat(6,52px);gap:8px}.gg i{height:52px;border:1.5px solid rgba(243,239,230,.55);background:rgba(143,191,90,.16);animation:pl 5s ease-in-out infinite}' +
        Array.from({ length: 24 }, (_, i) => '.gg i:nth-child(' + (i + 1) + '){animation-delay:' + (i * .2) + 's}').join('') + '@keyframes pl{0%,100%{background:rgba(143,191,90,.14)}12%{background:rgba(169,217,119,.75)}30%{background:rgba(143,191,90,.14)}}' +
        '.zr{display:flex;align-items:center;justify-content:space-between;font-size:26px;padding:8px 0;border-bottom:1px solid rgba(255,255,255,.1);opacity:0;transform:translateX(14px);transition:opacity .5s,transform .6s}.zr.on{opacity:1;transform:none}.zr b{display:flex;gap:6px}.zr i{width:13px;height:13px;border-radius:50%;background:#a9d977;animation:tw 4s ease-in-out infinite}' +
        Array.from({ length: 10 }, (_, i) => '.zr i:nth-child(' + (i + 1) + '){animation-delay:' + (i * .37) + 's}').join('') + '@keyframes tw{0%,100%{opacity:.45}50%{opacity:1}}' +
        '.lt{display:flex;align-items:center;gap:18px;font-size:38px;padding:12px 0;border-bottom:1px solid rgba(255,255,255,.1)}.lt i{width:16px;height:16px;border-radius:50%;background:#a9d977;animation:tw 4.5s ease-in-out infinite;animation-delay:inherit}.hw{position:absolute;left:0;top:0;width:480px;height:540px}.nodr{background:rgba(20,24,32,.9)}.noanim .zr{transition:none}';
      document.head.appendChild(st);
    },
    local() { return { tl: 0, seg: 0, gate: 0 }; },
    enter() { this.zr.forEach(z => z.classList.remove('on')); this.zl.style.opacity = 0; },
    steps: [
      { info: { src: 'Phase 0 report: Phase 2 pass rules (Gate B)' },
        run(L, S) { tw(P.s, { a: 0 }, 1.2, 'io2');
          Object.assign(M.s, { lon: 76.78, lat: 18.6, k: 128, state: 1, dist: .4, tal: 0, tint: 0, marath: 0, latur: 0, land: 1, tiles: 0, lit: 0, hex: 0 }); tw(M.s, { a: 1, dim: .72 }, 1.2, 'io2'); HS.on(S.rules, 1, .8); } },
      { info: { big: [['December 2026', 'The laboratory: every lot of material is tested', 'txt']], src: 'Phase 0 report: Phase 1, laboratory and bench (Gate A)' },
        run(L, S) { HS.on(S.rules, 0); tw(M.s, { dim: .3, lon: 78.3 }, 1.2); tw(L, { tl: 1 }, 1.2, 'io2', .3); tw(L, { seg: 1 }, .8, 'io2', 1.2); HS.on(S.lab, 1, .9); } },
      { info: { big: [['48 plots', 'Latur · January to March 2027 · with a water-only spray and a kaolin benchmark']], src: 'Phase 0 report: Phase 2, controlled trial' },
        run(L, S) { HS.on(S.lab, 0); tw(M.s, { latur: 1 }, .8); tw(M.s, { lon: 77.75, lat: 18.05, k: 560 }, 2.4, 'io'); tw(L, { seg: 2 }, .8, 'io2', 1.0); HS.on(S.grid, 1, 1.6); } },
      { info: { big: [['Only if the trial passes', 'The statewide phase waits behind this gate', 'txt heat']], src: 'Phase 0 report: ₹1.35 crore released only if Gate B passes' },
        run(L, S) { tw(L, { gate: 1 }, .9, 'out'); } },
      { info: { big: [['90 farms', 'in all nine agro-climatic zones · rabi 2027–28']], src: 'Phase 0 report: Phase 3. The farms are chosen with the universities and KVKs in July to September 2027.' },
        run(L, S) { HS.on(S.grid, 0); tw(M.s, { lon: 79.9, lat: 18.2, k: 128, latur: .35, lit: 1 }, 2.4, 'io'); tw(L, { seg: 4 }, 1.2, 'io2', .8);
          after(1.2, () => { S.zl.style.opacity = 1; }); S.zr.forEach((z, i) => HS.on(z, 1, 1.4 + i * .28)); } },
      { info: { big: [['June 2028', 'The statewide report: every zone, economics and the legal route', 'txt']], src: 'Phase 0 report: Gates C and D' },
        run(L, S) { tw(L, { seg: 5 }, 1, 'io2'); } },
      { info: { big: [['How it is applied', 'By knapsack today. A drone method is in development.', 'txt']], tag: 'Proposed', src: 'Phase 0 field record · the drone study is part of the statewide phase' },
        run(L, S) { S.zr.forEach(z => HS.on(z, 0)); S.zl.style.opacity = 0; tw(M.s, { dim: .7 }, 1); HS.on(S.how, 1, .5); } }
    ],
    draw(c, L, t) {
      if (L.tl <= 0.01) return;
      const x0 = 150, x1 = 1770, y = 168, W = x1 - x0;
      // a quiet band so the line reads over the map
      const g = c.createLinearGradient(0, 0, 0, y + 80);
      g.addColorStop(0, 'rgba(7,9,12,.94)'); g.addColorStop(.72, 'rgba(7,9,12,.9)'); g.addColorStop(1, 'rgba(7,9,12,0)');
      c.globalAlpha = L.tl; c.fillStyle = g; c.fillRect(0, 0, 1920, y + 80);
      SEG.forEach((s, i) => {
        const on = HS.clamp(L.seg - i), cur = Math.ceil(L.seg) - 1 === i;
        const sx = x0 + s[0] * W, sw = (s[1] - s[0]) * W;
        c.globalAlpha = L.tl;
        c.fillStyle = 'rgba(243,239,230,.24)'; c.fillRect(sx, y + 2, sw, 3);
        if (on > 0) { c.fillStyle = cur ? '#f3efe6' : 'rgba(243,239,230,.66)'; c.fillRect(sx, y, sw * on, 8); }
        T(c, s[2], sx, y - 22, { size: 25, w: 600, color: on > 0 ? '#f3efe6' : 'rgba(243,239,230,.42)' });
        T(c, s[3], sx, y + 42, { size: 22, color: on > 0 ? 'rgba(243,239,230,.8)' : 'rgba(243,239,230,.34)' });
        if (cur && on >= 1) { c.globalAlpha = L.tl * (0.5 + 0.5 * Math.sin(t * 2.2)); c.fillStyle = '#f2a03d'; c.beginPath(); c.arc(sx + sw, y + 4, 9, 0, 7); c.fill(); }
      });
      if (L.gate > 0.01) {
        const gx = x0 + .43 * W;
        c.globalAlpha = L.tl * L.gate; c.strokeStyle = '#f2a03d'; c.lineWidth = 5; c.lineCap = 'butt';
        c.beginPath(); c.moveTo(gx, y + 50 - 104 * L.gate); c.lineTo(gx, y + 50); c.stroke();
        T(c, 'GATE', gx, y - 70, { size: 22, w: 600, align: 'center', color: '#f2a03d', ls: '5px' });
      }
      c.globalAlpha = 1;
    }
  });

  // =====================================================================
  // Scene 10 · TĀRAṆ in execution (the presenter's screen recording)
  // =====================================================================
  HS.scenes.push({
    id: 10, q: Q5, title: 'TĀRAṆ, the recording',
    build(d) {
      const S = this;
      S.wrap = HS.el(d, 'p', '', 'left:0;top:0;width:1920px;height:1080px;background:#000;transform:none');
      S.v = document.createElement('video'); S.v.src = HSD.video; S.v.preload = 'auto'; S.v.playsInline = true; S.v.muted = false;
      S.v.style.cssText = 'position:absolute;left:0;top:0;width:1920px;height:1080px;object-fit:contain;background:#000';
      S.wrap.appendChild(S.v);
      S.ph = HS.el(S.wrap, '', '<img src="' + HS.src('taran_logo') + '" style="width:190px;display:block;margin:0 auto 34px"><div style="font-size:54px;font-weight:600">TĀRAṆ</div><div style="font-size:30px;color:rgba(243,239,230,.62);margin-top:14px">The screen recording plays here.</div><div style="font-size:22px;color:rgba(243,239,230,.4);margin-top:26px">Put the file at assets/video/taran.mp4</div>', 'position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;background:#07090c');
      S.v.addEventListener('loadeddata', () => { S.ph.style.display = 'none'; });
      S.v.addEventListener('error', () => { S.ph.style.display = 'flex'; });
    },
    local() { return {}; },
    leave() { try { this.v.pause(); } catch (e) { } },
    steps: [
      { info: { big: [], src: 'TĀRAṆ: where to act first, and where every trial reading is recorded', noscrim: true },
        run(L, S) { HS.on(S.wrap, 1); if (!HS.instant) { try { S.v.currentTime = 0; S.v.play().catch(() => { }); } catch (e) { } } } }
    ]
  });

  // =====================================================================
  // Scene 11 · Three asks
  // =====================================================================
  const ASK = [
    ['Authorise the test', 'A technical review, an independent scientist, a laboratory, and guidance on the regulatory route'],
    ['Fund it in gates', '₹3.1–11.3 lakh now. ₹1.35 crore in principle, released only if the trial passes'],
    ['Staff it', 'Nine कृषी सहायक for one season and a formulation scientist']
  ];
  HS.scenes.push({
    id: 11, q: Q6, title: 'Three asks',
    build(d) {
      this.list = HS.el(d, 'p list on keep', ASK.map((r, i) => '<div class="it"><b>' + (i + 1) + '&nbsp;&nbsp;' + r[0] + '</b><small style="font-size:30px;margin-left:54px">' + r[1] + '</small></div>').join(''), 'left:150px;top:230px;width:1250px;font-size:64px');
      this.items = [...this.list.querySelectorAll('.it')];
    },
    local() { return {}; },
    steps: ASK.map((r, i) => ({
      info: { src: 'The seven decisions requested in the Phase 0 report, grouped as three' },
      run(L, S) {
        if (i === 0) {
          tw(M.s, { a: 0 }, 1);
          P.slots('film_macro', { x: .5, y: .5, z: 1.0 }, null); Object.assign(P.s, { m: 0, dusk: 0, split: 0, ta: 0, tb: 0, sway: .45, shim: 0, dim: .2 });
          tw(P.s, { a: 1 }, 1.2, 'io2'); tw(P.s, { az: 1.3 }, 3.2, 'out'); tw(P.s, { dim: .66 }, 1.6, 'io2', 1.0);
        }
        HS.on(S.items[i], 1, i === 0 ? 1.6 : .1);
      }
    }))
  });
})();
