// Steps 5.1 to 5.6: what Latur showed. The camera comes down on the trial plots; words and figures exactly as approved.
(function () {
  'use strict';
  const G = window.G, W = window.World;
  const Q = 'How are we solving it? Plant cooling';
  const PLOTS = [
    { id: 'S-1', place: 'Gondri', crop: 'ज्वारी', lat: 18.3040053, lon: 76.6590501, img: 'plot_1' },
    { id: 'S-2', place: 'Gondri', crop: 'ज्वारी', lat: 18.3038359, lon: 76.6594383, img: 'plot_2' },
    { id: 'S-3', place: 'Lodga', crop: 'ज्वारी', lat: 18.2987441, lon: 76.6665506, img: 'plot_3' },
    { id: 'C-1', place: 'Shivani Bk.', crop: 'हरभरा', lat: 18.3296520, lon: 76.6846400, img: 'plot_4' }];
  G.use(['plot_1', 'plot_2', 'plot_3', 'plot_4', 'chart_s1', 'chart_s2', 'chart_s3', 'chickpea_film']);
  const LIM = [['Three plots, a few days.', 'A short first look, on farmers’ plots in one district.'], ['November, not March.', 'The heat of the late season has not been tested.'],
    ['No water-only spray beside it.', 'Water alone also cools a leaf for a while.'], ['Yield was not measured.', 'A cooler leaf is a signal. It is not yet more grain.']];
  const html = '<div class="hs">' +
    '<svg class="tie" viewBox="0 0 1920 1080"><path id="tie0"/><path id="tie1"/><path id="tie2"/><path id="tie3"/><circle id="tiec" r="9"/></svg>' +
    PLOTS.map((p, i) => '<div class="card pc pc' + i + '" id="pc' + i + '"><img data-img="' + p.img + '" alt=""><div class="cap">' + p.id + ' · ' + p.place + ' · ' + p.crop + '<small>' + p.lat.toFixed(7) + ' N, ' + p.lon.toFixed(7) + ' E</small></div></div>').join('') +
    ['chart_s1', 'chart_s2', 'chart_s3'].map((n, i) => '<div class="card rc" id="rc' + i + '" style="left:' + (790 + (i % 2) * 520) + 'px;top:' + (150 + Math.floor(i / 2) * 310) + 'px;width:500px;height:290px;--i:' + i + '"><img data-img="' + n + '" alt="" style="object-fit:contain;background:#fff"></div>').join('') +
    '<div class="card chick cl" data-on="=3" style="left:150px;top:130px;width:470px;height:600px;--d:.5s"><img data-img="chickpea_film" alt=""><div class="cap">C-1 · Shivani Bk. · हरभरा with the film<small>Phase 0 field record</small></div></div>' +
    '<div class="lim"><div class="lbl rv" data-on="=5" style="--d:.5s">What this test does not show yet</div>' + LIM.map((s, i) => '<div class="it rv" data-on="=5" style="--d:' + (.8 + i * .45) + 's"><b>' + s[0] + '</b><small>' + s[1] + '</small></div>').join('') + '</div>' +
    G.bigs('=0', [['Four farmers’ plots', 'Gondri, Lodga and Shivani Bk., Latur district', 'txt']], 2.6) +
    G.bigs('=1', [['Readings on five days', '21, 22, 24, 25 and 26 November', 'txt']], .9) +
    G.bigs('=2', [['<span data-n="2.38" data-dec="2" data-dur="1.8">0.00</span> °C', 'cooler in sunlight · ज्वारी · 31 pairs', 'leaf'], ['<span data-n="2.56" data-dec="2" data-dur="1.8">0.00</span> °C', 'at midday, 11:00 to 15:00', ''], ['<span data-n="4.1" data-dec="1" data-dur="1.8">0.0</span> °C', 'highest difference', '']], .3) +
    G.bigs('=3', [['<span data-n="2.2" data-dec="1" data-dur="1.6">0.0</span> °C', 'cooler · हरभरा · one plot, a first reading', 'leaf']], 1.1) +
    G.bigs('=4', [['After sunset: no difference', 'Soil temperature alike (+0.1 °C)', 'txt']], 1.4) + '</div>';
  G.scene('lat', {
    cls: 'lat', html,
    ready(el) { el.querySelectorAll('img[data-img]').forEach(im => { im.src = G.pics[im.dataset.img] || '../assets/img/' + im.dataset.img + '.webp'; }); G.label('latur', 76.56, 18.409, 'Latur', 'city', 20000); },
    step(k, ctx) {
      const el = this.el, cards = k <= 2 || k === 4, charts = k === 1 || k === 2 || k === 4;
      el.classList.toggle('small', k >= 1);
      for (let i = 0; i < 4; i++) { const c = document.getElementById('pc' + i); c.style.transitionDelay = ctx.instant ? '0s' : (cards ? (k === 0 ? 2.2 + i * .22 : .1 + i * .06) : 0) + 's'; c.classList.toggle('on', cards); }
      for (let i = 0; i < 3; i++) { const c = document.getElementById('rc' + i); c.style.transitionDelay = ctx.instant ? '0s' : (charts ? (k === 1 ? .9 + i * .6 : .3) : 0) + 's'; c.classList.toggle('on', charts); }
    },
    frame(t, k) {
      // a thin line from each plot photograph to its place on the ground
      const g = W.project(76.667, 18.308, 8000), show = k === 0 && G.v.world > .5;
      for (let i = 0; i < 4; i++) { const c = document.getElementById('pc' + i), on = show && c.classList.contains('on'), x = 320 + i * 426, y = 300, p = document.getElementById('tie' + i);
        p.setAttribute('d', 'M' + x + ' ' + y + ' Q' + x + ' ' + (g[1] + 10) + ' ' + g[0].toFixed(1) + ' ' + g[1].toFixed(1)); p.style.opacity = on ? .7 : 0; }
      const cc = document.getElementById('tiec'); cc.setAttribute('cx', g[0]); cc.setAttribute('cy', g[1]); cc.style.opacity = show ? 1 : 0;
    }
  });
  const CAM = { lon: 76.67, lat: 18.02, z: 8.5, pitch: 56, bearing: -8 }, DAY = { warm: 0, layer: 0, rise: 1, hexA: 1, hi: 2, sunLon: -38 };
  const st = (k, n, tag, src, extra) => G.add(Object.assign({ id: '5.' + (k === 5 ? 7 : k + 1), n, q: Q, tag, scene: 'lat', k, veil: 'low', fly: 3, cam: CAM, w: Object.assign({}, DAY, { hiA: .7, dim: .1 }), src }, extra || {}));
  st(0, 16, 'Measured', 'Phase 0 report: plots pinned by GPS · Imagery: Google Maps. <b>Screen:</b> TĀRAṆ Maharashtra map, rainfall index (SPI-3), September 2026, shown as the background.', { fly: 4.2, labels: ['latur'], cam: Object.assign({}, CAM, { oy: -.2 }) });
  st(1, 17, 'Measured and modelled', 'Charts from the Phase 0 report, 7 December 2026. Solid points measured; hollow points and curves modelled.', { w: Object.assign({}, DAY, { hiA: .7, dim: .5 }) });
  st(2, 18, 'Measured and modelled', 'Phase 0 report, 7 December 2026. The 31 pairs include modelled readings for 21 and 22 November.', { w: Object.assign({}, DAY, { hiA: .7, dim: .5 }) });
  st(3, 19, 'Measured', 'Phase 0 report: chickpea value from one plot, a separate reading', { cam: { lon: 76.3, lat: 18.1, z: 8.2, pitch: 56, bearing: 6 }, w: Object.assign({}, DAY, { hiA: .7, dim: .2 }) });
  st(4, 20, 'Measured', 'Phase 0 report, 7 December 2026', { w: Object.assign({}, DAY, { hiA: .4, dim: .35, sunLon: -97 }), wDur: 3.5 });
  // the field video, added on the presenter's word, 10 December: it plays once and holds its last frame
  let vd;
  G.scene('fvid', { cls: 'fvid', html: '<div class="scr"><video id="fvid" playsinline preload="auto"></video></div>',
    init(el) { vd = el.querySelector('video'); (G.waits = G.waits || []).push(fetch(/novid=/.test(location.search) ? 'video/none' : 'video/field_landscape.mp4').then(r => { if (!r.ok) throw 0; return r.blob(); }).catch(() => Promise.all(Array.from({ length: 7 }, (_, i) => fetch((/novid=2/.test(location.search) ? 'video/none' : 'video/web.part') + String(i).padStart(2, '0')).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }))).then(p => new Blob(p, { type: 'video/mp4' }))).then(b => new Promise(res => { vd.src = URL.createObjectURL(b); vd.addEventListener('loadeddata', res, { once: true }); setTimeout(res, 15000); })).catch(() => { const i = G.steps.findIndex(s => s.scene === 'fvid'); if (i >= 0) G.steps.splice(i, 1); })); },
    step(k, ctx) { try { vd.currentTime = 0; } catch (e) { } if (ctx.instant) return; setTimeout(() => { const p = vd.play(); if (p && p.catch) p.catch(() => { vd.muted = true; vd.play().catch(() => { }); }); }, 900); },
    leave() { vd.pause(); } });
  G.add({ id: '5.6', n: 20.5, q: Q, tag: 'Field video', scene: 'fvid', k: 0, world: 0,
    src: 'Field video from the presenter. Surface temperature by infrared thermometer. These readings from the dried-up plants were not recorded in our trial book.' });
  // The limits page (old 5.7) was removed on the presenter's word, 10 December.
  (G.removed = G.removed || []).push(21);
  // st(5, 21, 'Measured', 'Limits as stated in the Phase 0 report', { veil: 'dark', cam: { lon: 76.67, lat: 18.3, z: 7.6, pitch: 40, bearing: 10 }, w: Object.assign({}, DAY, { hiA: .5, dim: .3 }) });
})();
