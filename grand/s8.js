// Steps 8.1 to 8.5 (the ripple, drawn on the map from one field outward) and 11.1 to 11.3 (the ask).
(function () {
  'use strict';
  const G = window.G, W = window.World;
  const F = [76.6666, 18.2987];   // one of the trial fields, Lodga
  const RING = [
    ['The farmer', 'Something to use before the loss, with a pump already owned'],
    ['Local suppliers and spray operators', 'The material and the work stay local'],
    ['Universities and KVKs', 'Open data from Maharashtra’s own fields'],
    ['The State', 'Evidence before spending, with results published either way'],
    ['This drought', 'It has just begun. Maharashtra acts on what it measures.']
  ];
  const KM = [13, 30, 66, 150, 330], Z = [8.3, 7.95, 7.5, 6.85, 6.25];
  let rs = '';
  for (let i = 0; i < 5; i++) rs += '<path class="rg' + (i ? '' : ' g') + '" id="rg' + i + '" data-on="' + i + '"/>';
  G.scene('rip', {
    cls: 'rip',
    html: '<svg class="rings" viewBox="0 0 1920 1080"><path class="pulse" id="rp0"/><path class="pulse" id="rp1"/>' + rs + '<circle id="rc" r="11"/></svg>' +
      [0, 1, 2, 3, 4].map(i => '<div class="rn fd" id="rn' + i + '" data-on="' + i + '" style="--d:.9s">' + (i + 1) + '</div>').join('') +
      '<div class="rf fd" id="rf" data-on="0" style="--d:1.4s">One field</div>' +
      '<div class="list">' + RING.map((r, i) => '<div class="it rv" data-on="' + i + '" style="--d:' + (i ? .35 : 1.6) + 's"><b>' + r[0] + '</b><small>' + r[1] + '</small></div>').join('') + '</div>',
    init() { this.r = [0, 0, 0, 0, 0]; },
    circle(km, lift) {
      let d = ''; const cl = Math.cos(F[1] * Math.PI / 180); let vis = 0;
      for (let a = 0; a <= 120; a++) { const t = a / 120 * 6.28319, p = W.project(F[0] + km / 111.2 / cl * Math.cos(t), F[1] + km / 111.2 * Math.sin(t), lift || 30000);
        d += (a ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); vis += p[2] ? 1 : 0; }
      return vis > 100 ? d + 'Z' : '';
    },
    step(k, ctx) { for (let i = 0; i < 5; i++) { const on = i <= k; if (ctx.instant) this.r[i] = on ? 1 : 0; else G.tw(this.r, { [i]: on ? 1 : 0 }, on ? 2.2 : .6, 'out5', on && i === k ? (k === 0 ? 1.2 : .25) : 0); }
      this.el.querySelectorAll('.it').forEach((n, i) => n.classList.toggle('now', i === k)); },
    frame(t, k) {
      const $ = id => document.getElementById(id);
      for (let i = 0; i < 5; i++) { const a = this.r[i]; $('rg' + i).setAttribute('d', a > .01 ? this.circle(KM[i] * (.25 + .75 * a)) : ''); $('rg' + i).style.opacity = a * (i === k ? 1 : .5);
        const cl = Math.cos(F[1] * Math.PI / 180), p = W.project(F[0] + KM[i] / 111.2 / cl * .78, F[1] + KM[i] / 111.2 * .62, 30000);
        $('rn' + i).style.transform = 'translate(' + (p[0] + 10).toFixed(1) + 'px,' + (p[1] - 30).toFixed(1) + 'px)'; }
      const big = KM[Math.max(0, k)];
      for (let j = 0; j < 2; j++) { const u = (t * .14 + j * .5) % 1; $('rp' + j).setAttribute('d', this.circle(1 + u * big)); $('rp' + j).style.opacity = Math.sin(u * Math.PI) * .55 * this.r[0]; $('rp' + j).style.strokeWidth = 7 * (1 - u) + 1; }
      const c = W.project(F[0], F[1], 30000); $('rc').setAttribute('cx', c[0]); $('rc').setAttribute('cy', c[1]); $('rc').style.opacity = this.r[0];
      $('rf').style.transform = 'translate(' + c[0].toFixed(1) + 'px,' + (c[1] + 26).toFixed(1) + 'px) translateX(-50%)';
    }
  });
  RING.forEach((r, i) => G.add({ id: '8.' + (i + 1), n: 33 + i, q: 'Does it benefit everyone?', scene: 'rip', k: i, veil: 'right', fly: i ? 2.6 : 3.6,
    cam: { lon: F[0] + [.1, .22, .5, 1.1, 1.3][i], lat: F[1] + [0, 0, .1, .35, .55][i], z: Z[i], pitch: 50, bearing: -14 + i * 3, ox: 0, oy: 0 },
    w: { warm: 0, layer: 0, rise: 1, hexA: 1, hiA: 0, dim: .3 },
    src: 'What each group gets from the programme. No income gain is claimed: yield has not been measured. <b>Screen:</b> TĀRAṆ Maharashtra map, rainfall index (SPI-3), September 2026, shown as the background. Rings are a drawing, not distances.' }));

  // ---------- 11.1 to 11.3 ----------
  const ASK = [
    ['Authorise the test', 'A technical review, an independent scientist, a laboratory, and guidance on the regulatory route'],
    ['Start Phase 1: scaling', 'One district first, immediately. Then five, then all. A survey drone, and a coordinator to plan the financials.'],
    ['Staff and agronomists', 'Nine कृषी सहायक for one season and a formulation scientist']
  ];
  G.use(['film_macro'], true);
  G.scene('ask', { cls: 'ask', html: '<div class="list">' + ASK.map((r, i) => '<div class="it" data-on="' + i + '"><i class="ix">' + (i + 1) + '</i><b class="lr" style="--d:' + (i ? .15 : 1.5) + 's"><em>' + r[0] + '</em></b><small class="rv" data-on="' + i + '" style="--d:' + (i ? .55 : 1.9) + 's">' + r[1] + '</small><u></u></div>').join('') + '</div>' });
  ASK.forEach((r, i) => G.add({ id: '11.' + (i + 1), n: 54 + i, q: 'The ask', scene: 'ask', k: i, world: 0, veil: 'low',
    photo: { n: 'film_macro', x: .5, y: .5, z: 1.08 + i * .05 }, p: { dim: .62, sway: .45 },
    src: 'The presenter’s ask to the Cabinet' }));
})();
