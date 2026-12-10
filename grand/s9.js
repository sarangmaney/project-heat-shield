// Steps 9.1 to 9.5: Day 0. Words exactly as approved; the map behind them is the live Tāraṇ land-temperature layer.
(function () {
  'use strict';
  const G = window.G, W = window.World;
  const Q = 'Possible? How, when, where';
  const LOGO = '../assets/img/taran_logo.webp';
  const STATE = { lon: 75, lat: 19.45, z: 6.52, pitch: 48, bearing: -6 }, LATUR = { lon: 75.7, lat: 19.0, z: 8.15, pitch: 54, bearing: -12 };
  const HEAT = { warm: 0, layer: 1, rise: 1, hexA: 1, hiA: 0, dim: 0 };

  // ---------- 9.1 the mission ----------
  G.scene('d1', { html: '<div class="hs d"><div class="m1"><div class="day rv" data-on="0" style="--d:1.3s">Day 0</div>' +
    '<h1><b class="lr" data-on="0" style="--d:1.6s"><em>We start now.</em></b><b class="lr g" data-on="0" style="--d:2s"><em>ज्वारी and हरभरा first.</em></b></h1>' +
    '<p class="rv" data-on="0" style="--d:2.9s">This drought, this season: the crop standing in the field today.<br>Then every plant under cultivation.</p></div>' +
    '<div class="why"><div class="rv" data-on="0" style="--d:3.6s">13.90 lakh ha of रब्बी ज्वारी and 29.06 lakh ha of हरभरा in the State.</div><div class="rv" data-on="0" style="--d:3.9s">Our Latur plots and the coming trial are on these two crops.</div></div></div>' });
  G.add({ id: '9.1', n: 38, q: Q, tag: 'Proposed', scene: 'd1', k: 0, veil: 'wide', fly: 3.4, cam: Object.assign({ ox: .14 }, STATE), w: HEAT, wDur: 2.6,
    src: 'Proposed line of action. Crop areas: State figures for 2025–26, as given in the Phase 0 report. <b>Screen:</b> TĀRAṆ Maharashtra map · Satellite surface temperature (MODIS land surface temperature, about 1 km) · April 2026 · an estimate, shown as the background. Base image: NASA Blue Marble.' });

  // ---------- 9.2 five problems ----------
  const PR = [['Where is every plant?', 'No single map shows every field: the crop, its stage, its water.'],
    ['Which ones first?', 'Heat, water and crop stage differ by place and by week. We cannot reach all at once.'],
    ['What mix, for which crop?', 'Our readings are from the Latur plots. Every other crop and zone needs its own dose and timing.'],
    ['How do we reach them in time?', 'Clay, pumps, drones and trained hands have to be in the right place before the heat.'],
    ['How do we know it worked?', 'Every sprayed plot needs a reading, before and after, kept in one record.']];
  G.scene('d2', { html: '<div class="hs d"><div class="h2"><div class="day rv" data-on="0" style="--d:.5s">Day 0</div><h2><b class="lr" data-on="0" style="--d:.7s"><em>Five problems</em></b><b class="lr" data-on="0" style="--d:.85s"><em>to solve now</em></b></h2><p class="rv" data-on="0" style="--d:1.3s">to reach every plant this season</p></div>' +
    '<div class="pr">' + PR.map((p, i) => '<div class="row" data-on="' + (i + 1) + '"><div class="ix">0' + (i + 1) + '</div><div class="t"><div class="q">' + p[0] + '</div><div class="a">' + p[1] + '</div></div></div>').join('') + '</div></div>' });
  for (let k = 0; k <= 5; k++) G.add({ id: '9.2', n: 39 + k, q: Q, tag: 'Proposed', scene: 'd2', k, veil: 'full', fly: 3, cam: LATUR, w: HEAT,
    src: 'The presenter’s assessment of what has to be solved. The readings so far: Phase 0 report, Latur, November 2026. Background: TĀRAṆ Maharashtra map, satellite surface temperature, April 2026.' });

  // ---------- 9.3 TĀRAṆ ----------
  const C = [1340, 508], RR = 338, ND = [['Heat', 'land surface, by satellite', -90, 1, 't'], ['Rain and drought', 'against the normal', -38, 1, 'r'], ['Soil', 'of that hexagon', 0, 1, 'r'], ['Greenness', 'of the crop, by satellite', 38, 1, 'r'],
    ['Readings', 'before and after a spray', 90, 0, 'b'], ['Spray record', 'what, when, by whom', 142, 0, 'l'], ['Drone survey', 'pictures of the field', 180, 0, 'l'], ['Crop map', 'crop, stage, water', 218, 0, 'l']];
  const P = (a, r) => { a = a * Math.PI / 180; return [C[0] + Math.cos(a) * r, C[1] + Math.sin(a) * r * .94]; };
  const hexPts = r => { let s = ''; for (let i = 0; i < 6; i++) { const a = (60 * i - 90) * Math.PI / 180; s += (C[0] + Math.cos(a) * r).toFixed(1) + ',' + (C[1] + Math.sin(a) * r).toFixed(1) + ' '; } return s; };
  function graph() {
    let s = '<svg class="g" viewBox="0 0 1920 1080"><defs><radialGradient id="gl"><stop offset="0" stop-color="rgba(242,160,61,.34)"/><stop offset="1" stop-color="rgba(242,160,61,0)"/></radialGradient></defs>';
    s += '<circle class="glow" data-on="1" cx="' + C[0] + '" cy="' + C[1] + '" r="320" fill="url(#gl)"/>';
    [[0, 7], [1, 7], [2, 1], [3, 7], [6, 7], [5, 4], [4, 0], [6, 3], [5, 7]].forEach((e, i) => { const a = P(ND[e[0]][2], RR), b = P(ND[e[1]][2], RR), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, cx = C[0] + (mx - C[0]) * .55, cy = C[1] + (my - C[1]) * .55;
      s += '<path class="lk" data-on="1" pathLength="1" style="--i:' + i + '" d="M' + a[0] + ' ' + a[1] + ' Q' + cx + ' ' + cy + ' ' + b[0] + ' ' + b[1] + '"/>'; });
    ND.forEach((d, i) => { const p = P(d[2], RR), q = P(d[2], 168), col = d[3] ? 'rgba(169,217,119,.85)' : 'rgba(242,160,61,.9)';
      s += '<line class="spk" data-on="1" pathLength="1" style="--i:' + i + '" x1="' + p[0] + '" y1="' + p[1] + '" x2="' + q[0] + '" y2="' + q[1] + '" stroke="' + col + '"/>' +
        '<line class="fl" data-on="1" pathLength="1" style="--i:' + i + '" x1="' + p[0] + '" y1="' + p[1] + '" x2="' + q[0] + '" y2="' + q[1] + '" stroke="' + (d[3] ? '#e6ffc4' : '#ffd9a0') + '"/>'; });
    s += '<polygon class="hexo" points="' + hexPts(164) + '"/><polygon class="hexl" data-on="1" pathLength="1" points="' + hexPts(164) + '"/>';
    ND.forEach((d, i) => { const p = P(d[2], RR);
      s += '<g class="dot" data-on="0" style="--i:' + i + ';transform-origin:' + p[0] + 'px ' + p[1] + 'px">' + (d[3] ? '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="11" fill="#a9d977"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="19" fill="none" stroke="rgba(169,217,119,.4)" stroke-width="1.5"/>'
        : '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="11" fill="#090c10" stroke="#f2a03d" stroke-width="3.5"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="19" fill="none" stroke="rgba(242,160,61,.35)" stroke-width="1.5"/>') + '</g>'; });
    s += '</svg>';
    ND.forEach((d, i) => { const p = P(d[2], RR), o = P(d[2], 170); s += '<div class="nd ' + d[4] + ' pc" data-on="0" style="left:' + p[0] + 'px;top:' + p[1] + 'px;--i:' + i + ';--ox:' + (o[0] - C[0]).toFixed(0) + 'px;--oy:' + (o[1] - C[1]).toFixed(0) + 'px"><span>' + d[0] + '<small>' + d[1] + '</small></span></div>'; });
    s += '<div class="hx fd" data-on="0" style="--d:.6s"><img src="' + LOGO + '" alt=""><b>One hexagon</b><i>about 36 km²</i></div>';
    s += '<div class="lgd fd" data-on="0" style="--d:1.8s"><span><i style="background:#a9d977"></i>Held in TĀRAṆ today</span><span><i style="border:3.5px solid #f2a03d"></i>Added by this programme</span></div>';
    return s;
  }
  G.scene('d3', { html: '<div class="hs d">' + graph() + '<div class="t3"><div class="lg rv" data-on="0" style="--d:.4s"><img src="' + LOGO + '" alt="">TĀRAṆ</div>' +
    '<div class="blk"><h2 class="rv" data-on="=0" style="--d:.6s">Data comes in pieces</h2><p class="rv" data-on="=0" style="--d:.9s">A satellite picture. A soil test. A drone survey. A thermometer reading.</p><p class="rv" data-on="=0" style="--d:1.5s">Each one alone decides nothing.</p></div>' +
    '<div class="blk"><h2 class="rv" data-on="=1" style="--d:.5s">TĀRAṆ ties each piece to its place</h2><p class="rv" data-on="=1" style="--d:.9s">Maharashtra is held as 9,275 hexagons. Every piece sits in its hexagon, linked to every other piece there.</p><p class="dr rv" data-on="=1" style="--d:1.6s">A drone survey is only pictures until it is tied to the crop, the soil, the water and the heat of that place.</p></div></div>' +
    '<div class="out rv" data-on="=1" style="--d:2.6s">That link turns data into a line of action.</div></div>' });
  const SRC3 = 'TĀRAṆ feature record, 19 November 2026: 9,275 hexagons over Maharashtra, about 36 km² each, 12 layers in each. Crop maps, drone surveys, spray records and readings are proposed additions.';
  for (let k = 0; k <= 1; k++) G.add({ id: '9.3', n: 45 + k, q: Q, tag: 'Proposed', scene: 'd3', k, veil: 'night', fly: 4, cam: { lon: 76.6, lat: 18.9, z: 9.1, pitch: 58, bearing: 24 }, w: HEAT, src: SRC3 });

  // ---------- 9.4 the line of action ----------
  const LN = [['Find', 'Where is every plant?', 'Satellite pictures, drone surveys and State records, tied to each hexagon', 'One map of every field and crop'],
    ['Rank', 'Which ones first?', 'Heat, water and crop stage, read together for each hexagon', 'Where to act first, week by week'],
    ['Match', 'What mix, for which crop?', 'Every trial reading, kept against the crop, the place and the weather', 'The mix and timing for each crop'],
    ['Reach', 'How, in time?', 'Clay, pumps, drones and operators, placed against the ranking', 'Spray routes and dates'],
    ['Prove', 'Did it work?', 'Readings before and after, back into the same record', 'Proof, and a sharper next spray']];
  G.scene('d4', { html: '<div class="hs d"><div class="h4"><div class="day rv" data-on="0" style="--d:.4s">From Day 0</div><h2 class="rv" data-on="0" style="--d:.55s">The line of action</h2><p class="rv" data-on="0" style="--d:.8s">Five problems, one platform. It runs this season; each answer feeds the next.</p></div>' +
    '<div class="ln">' + LN.map((c, i) => '<div class="cd" data-on="' + (i + 1) + '"><div class="ix">0' + (i + 1) + '</div><div class="vb">' + c[0] + '</div><div class="qq">' + c[1] + '</div><div class="jn">' + c[2] + '</div><div class="gv"><small>TĀRAṆ gives</small><b>' + c[3] + '</b></div>' + (i < 4 ? '<div class="ar" data-on="' + (i + 2) + '"></div>' : '') + '</div>').join('') + '</div>' +
    '<div class="loop" data-on="5"><svg viewBox="0 0 1776 70" style="position:absolute;inset:0;width:100%;height:100%"><path class="lp" pathLength="1" d="M1596 0 V34 H537 V6" fill="none" stroke="#f2a03d" stroke-width="3"/><path class="lph" d="M527 16 L537 4 L547 16" fill="none" stroke="#f2a03d" stroke-width="3"/></svg><div><span>Every reading sharpens the next spray</span></div></div></div>' });
  for (let k = 0; k <= 5; k++) G.add({ id: '9.4', n: 47 + k, q: Q, tag: 'Proposed', scene: 'd4', k, veil: 'deep', fly: 3.6, cam: { lon: 76.3, lat: 17.4, z: 6.6, pitch: 56, bearing: 4, oy: -.34 }, w: HEAT,
    src: 'Proposed use of TĀRAṆ. None of these five outputs exists yet: each is work that starts on Day 0. Background: TĀRAṆ Maharashtra map, satellite surface temperature, April 2026.' });

  // ---------- 9.5 this drought, this season ----------
  const X0 = 150, X1 = 1770, MW = (X1 - X0) / 4, D0 = X0 + MW * 10 / 31, MO = ['December 2026', 'January 2027', 'February 2027', 'March 2027']; let t = '';
  MO.forEach((m, i) => { t += '<div class="mo fd" data-on="0" style="left:' + (X0 + i * MW) + 'px;width:' + MW + 'px;--d:' + (.7 + i * .12) + 's">' + m + '</div>' + (i ? '<div class="mv fd" data-on="0" style="left:' + (X0 + i * MW) + 'px;--d:' + (.7 + i * .12) + 's"></div>' : ''); });
  t += '<div class="ax gx" data-on="0" style="left:' + X0 + 'px;width:' + (X1 - X0) + 'px;--d:.5s"></div>';
  t += '<div class="d0 gy" data-on="0" style="left:' + D0 + 'px;top:262px;height:520px;--d:1.3s"></div><div class="day rv" data-on="0" style="position:absolute;left:' + (D0 - 112) + 'px;width:98px;text-align:right;top:386px;font-size:21px;--d:1.6s">Day 0</div>';
  t += '<div class="trk rv" data-on="0" style="top:330px;left:' + (D0 + 14) + 'px;--d:1.9s">Measure<small>Phase 0 report</small></div>';
  t += '<div class="rp gx" data-on="0" style="top:374px;left:' + D0 + 'px;width:' + (X0 + MW - D0 - 8) + 'px;--d:2.1s">Laboratory</div><div class="rp gx" data-on="0" style="top:374px;left:' + (X0 + MW) + 'px;width:' + (3 * MW) + 'px;--d:2.4s">Trial in Latur<small>48 plots · ज्वारी and हरभरा</small></div>';
  t += '<div class="trk rv" data-on="0" style="top:452px;left:' + (D0 + 14) + 'px;color:#a9d977;--d:3.1s">Fight<small>proposed · starts on Day 0</small></div>';
  [['Map every field', ''], ['Rank by heat and water', ''], ['The mix for each crop', 'and the drone method'], ['Clay, pumps, drones, operators', '']].forEach((r, i) => { t += '<div class="br gx" data-on="0" style="left:' + D0 + 'px;top:' + (496 + i * 56) + 'px;height:46px;width:900px;--d:' + (3.4 + i * .28) + 's">' + r[0] + (r[1] ? '<small>' + r[1] + '</small>' : '') + '</div>'; });
  t += '<div class="sp gx" data-on="0" style="left:' + D0 + 'px;top:' + (496 + 4 * 56) + 'px;width:' + (X1 - D0) + 'px;--d:4.7s"><span>Spray and measure<small>ज्वारी and हरभरा · the hottest hexagons first · every reading into one record</small></span></div>';
  t += '<div class="aft fd" data-on="0" style="--d:5.6s"><b>After this season</b>Phase 0 report: 90 farms in all nine zones, rabi 2027–28 · State report, June 2028</div>';
  G.scene('d5', { html: '<div class="hs d"><div class="h5"><div class="day rv" data-on="0" style="--d:.3s">From Day 0</div><h2 class="rv" data-on="0" style="--d:.45s">This drought, this season</h2></div>' + t +
    '<div class="bigs" style="bottom:86px"><div class="bigx rv" data-on="0" style="--d:6.1s"><div class="n">We fight this drought while we measure it</div><div class="l">Every sprayed field is also a reading</div></div></div></div>' });
  G.add({ id: '9.5', n: 53, q: Q, tag: 'Proposed', scene: 'd5', k: 0, veil: 'night', fly: 4, cam: { lon: 76.2, lat: 18.6, z: 7.2, pitch: 30, bearing: -30 }, w: HEAT,
    src: 'Laboratory and Latur trial: Phase 0 report. Proposed here, not yet in that report: spraying fields beyond the trial plots this season. The green bars carry no end dates.' });
})();
