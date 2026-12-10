// Steps 1.1 to 1.3: the Pacific, the flight to Maharashtra, Marathwada. Words and figures exactly as approved.
(function () {
  'use strict';
  const G = window.G, W = window.World;
  const Q1 = 'What problem are we solving?';
  const SPIREF = '<b>Screen:</b> TĀRAṆ Maharashtra map · Rainfall drought (SPI-3) from CHIRPS v2.0, about 5.5 km, 1991–2020 reference · September 2026, covering July to September · an estimate. ';
  const BASE = ' Base image: NASA Blue Marble.';

  function chart() {
    const v = [5.8, 4.6, 11.1, 17.5, 20.8, 151.9, 391.3, 97.7, 116.5, 6.5, null, null], m = 'JFMAMJJASOND'; let s = '';
    for (let i = 0; i < 12; i++) {
      const x = 8 + i * 38, h = v[i] == null ? 0 : Math.max(2, v[i] / 391.3 * 58), mon = i >= 5 && i <= 8;
      s += '<rect class="bar" style="--i:' + i + '" x="' + x + '" y="' + (78 - h) + '" width="26" height="' + h + '" fill="' + (mon ? '#f3efe6' : 'rgba(243,239,230,.38)') + '"/>' +
        '<text x="' + (x + 13) + '" y="97" text-anchor="middle" font-size="13" fill="rgba(243,239,230,.6)">' + m.charAt(i) + '</text>' +
        (mon ? '<text class="bl" style="--i:' + i + '" x="' + (x + 13) + '" y="' + (73 - h) + '" text-anchor="middle" font-size="13" fill="#f3efe6">' + Math.round(v[i]) + '</text>' : '');
    }
    return '<div class="box rv" data-on="=1" style="--d:calc(var(--b) + 1.5s)"><h5>Rainfall by month, 2026 · mm</h5><svg viewBox="0 0 464 100" style="display:block;width:100%;font-family:inherit;--d:calc(var(--b) + 1.9s)"><line x1="0" y1="78.5" x2="464" y2="78.5" stroke="rgba(243,239,230,.4)"/>' + s + '</svg><div class="nt">Mean of all hexagons. November, December: not published yet.</div></div>';
  }
  let tk = ''; for (let i = 0; i < 358; i++) tk += '<i></i>';

  const html =
    // 1.1
    '<div class="pac rv" data-on="=0" style="--d:1.6s"><div class="n" data-n="2.5" data-dec="1" data-pre="+" data-suf=" °C" data-dur="2.4">+0.0 °C</div><div class="l">Sea surface of the central Pacific, above normal</div></div>' +
    '<div class="call fd" data-on="=0" style="--d:2.6s" id="s1call">Equatorial Pacific</div>' +
    // 1.2
    '<div class="col"><h2 class="ttl" data-on="=1" style="--d:calc(var(--b) + .1s)"><span class="lr"><span>The monsoon fell</span></span><span class="lr" style="--d:calc(var(--b) + .22s)"><span>short</span></span></h2>' +
    '<p class="std rv" data-on="=1" style="--d:calc(var(--b) + .5s)">Rain from July to September 2026, set against the thirty-year normal, in 9,275 hexagons.</p>' +
    '<div class="nums"><div class="num rv" data-on="=1" style="--d:calc(var(--b) + .9s)"><div class="n" data-n="-19" data-suf="%" data-dur="1.6">0%</div><div class="l">Maharashtra, monsoon rainfall</div></div>' +
    '<div class="num hot rv" data-on="=1" style="--d:calc(var(--b) + 1.25s)"><div class="n" data-n="-40" data-suf="%" data-dur="2">0%</div><div class="l">Marathwada</div></div></div>' +
    '<div class="grow"></div>' + chart() + '</div>' +
    // 1.3
    '<div class="col"><h2 class="ttl" data-on="=2" style="--d:calc(var(--b) + .1s)"><span class="lr"><span>Drought, declared</span></span></h2>' +
    '<p class="std rv" data-on="=2" style="--d:calc(var(--b) + .45s)">The State declared drought on 19 November 2026. By 23 November a little over a quarter of the rabi area was sown.</p>' +
    '<div class="nums"><div class="num hot rv" data-on="=2" style="--d:calc(var(--b) + .8s)"><div class="n"><span data-n="310" data-dur="2.2">0</span><small>of 358</small></div><div class="l">talukas declared drought-hit</div></div></div>' +
    '<div class="grow"></div><div class="nums rv" data-on="=2" style="--d:calc(var(--b) + 1.5s);margin:0 0 10px"><div class="num"><div class="n" data-n="27" data-suf="%" data-dur="1.8">0%</div><div class="l">of the rabi area sown by 23 November</div></div></div></div>' +
    // the key and the locator stay for both
    '<div class="row rv" data-on="1-2" style="position:absolute;left:72px;bottom:92px;width:520px;--d:calc(var(--b) + 1.9s)"><div class="box"><h5>Rainfall index, SPI-3</h5><div class="ramp"></div><div class="ends"><span>−3 · far drier</span><span>+3 · wetter</span></div><div class="nt">Normal is 0.</div></div>' +
    '<div class="box ins"><svg viewBox="0 0 170 170" fill="none"><path id="s1india" stroke="rgba(243,239,230,.6)" stroke-width="1.2" fill="rgba(243,239,230,.07)"/><path id="s1mh" fill="#f08a4b" stroke="#f08a4b" stroke-width=".6"/>' +
    '<path d="M58 132 L45 86 M58 132 L80 88" stroke="rgba(243,239,230,.8)" stroke-width="1"/><circle cx="58" cy="133" r="3.2" fill="#f3efe6"/></svg><div class="c">Direction of view</div></div></div>' +
    // notes on the map
    '<svg class="an" viewBox="0 0 1920 1080"><path id="a0" pathLength="1" data-on="=0" style="--d:2.4s;stroke-width:1.6"/>' +
    '<path id="a1" pathLength="1" data-on="=1" style="--d:calc(var(--b) + 2.5s)"/><path id="a1h" class="hd" data-on="=1" style="--d:calc(var(--b) + 2.5s)"/>' +
    '<path id="a2" pathLength="1" data-on="=1" style="--d:calc(var(--b) + 3.1s)"/><path id="a2h" class="hd" data-on="=1" style="--d:calc(var(--b) + 3.1s)"/>' +
    '<path id="a3" pathLength="1" data-on="=2" style="--d:calc(var(--b) + 1.6s)"/><path id="a3h" class="hd" data-on="=2" style="--d:calc(var(--b) + 1.6s)"/></svg>' +
    '<div class="lb hot rv" data-on="=1" style="left:1212px;top:214px;--d:calc(var(--b) + 2.3s)">Marathwada <b>−40%</b><small>The driest belt</small></div>' +
    '<div class="lb rv" data-on="=1" style="left:1520px;top:652px;--d:calc(var(--b) + 2.9s)">Eastern Vidarbha<small>Near or above normal</small></div>' +
    '<div class="lb rv" data-on="=2" style="left:1500px;top:880px;--d:calc(var(--b) + 1.4s)">Marathwada<small>The driest belt</small></div>' +
    '<div class="pan box rv" data-on="=2" style="--d:calc(var(--b) + 1s)"><h5>358 talukas · 310 declared</h5><div class="tk">' + tk + '</div></div>';

  const $ = id => document.getElementById(id);
  // an arrow from a fixed point on the screen to a place on the map
  function arrow(id, x1, y1, cx, cy, lon, lat, h) {
    const p = W.project(lon, lat, h), x2 = p[0], y2 = p[1];
    $(id).setAttribute('d', 'M' + x1 + ' ' + y1 + ' Q' + cx + ' ' + cy + ' ' + x2.toFixed(1) + ' ' + y2.toFixed(1));
    const a = Math.atan2(y2 - cy, x2 - cx), L = 15, s = .5;
    $(id + 'h').setAttribute('d', 'M' + (x2 - L * Math.cos(a - s)).toFixed(1) + ' ' + (y2 - L * Math.sin(a - s)).toFixed(1) + ' L' + x2.toFixed(1) + ' ' + y2.toFixed(1) + ' L' + (x2 - L * Math.cos(a + s)).toFixed(1) + ' ' + (y2 - L * Math.sin(a + s)).toFixed(1));
  }
  let lit = [];
  G.scene('s1', {
    cls: 's1', html,
    ready(el) {
      $('s1india').setAttribute('d', G.geo.inset.india); $('s1mh').setAttribute('d', G.geo.inset.mh);
      [['Mumbai', 19.076, 72.878], ['Pune', 18.520, 73.857], ['Nashik', 19.998, 73.790], ['Nagpur', 21.146, 79.088], ['Amravati', 20.937, 77.780], ['Chhatrapati Sambhajinagar', 19.876, 75.343],
        ['Nanded', 19.138, 77.321], ['Latur', 18.409, 76.560], ['Solapur', 17.660, 75.906], ['Kolhapur', 16.705, 74.243]].forEach(c => G.label('cities', c[2], c[1], c[0], 'city', 34000));
      [['Gujarat', 22.7, 71.6], ['Chhattisgarh', 21.6, 81.9], ['Telangana', 17.6, 79.2], ['Karnataka', 15.0, 75.9], ['Arabian Sea', 17.6, 70.2]].forEach(c => G.label('regions', c[2], c[1], c[0], 'geo'));
    },
    pre(k, ctx) { this.el.style.setProperty('--b', ctx.instant ? '0s' : k === 1 ? (ctx.back ? '.5s' : '3.4s') : k === 2 ? (ctx.back ? '.2s' : '1.1s') : '0s'); },
    step(k, ctx) {
      const el = this.el;
      lit.forEach(clearTimeout); lit = [];
      const cells = el.querySelectorAll('.tk i');
      if (k === 2) {
        if (ctx.instant) cells.forEach((c, i) => c.classList.toggle('lit', i < 310));
        else cells.forEach((c, i) => { if (i < 310) lit.push(setTimeout(() => c.classList.add('lit'), 2300 + i * 6)); });
      } else cells.forEach(c => c.classList.remove('lit'));
      if (k === 1 && !ctx.back && !ctx.instant) {
        W.p.rise = 0; G.tw(W.p, { rise: 1 }, 2.9, 'lin', 3.1);
        // the driest belt stands out for a moment as its figure arrives
        G.after(6.2, () => { W.p.hi = 1; G.tw(W.p, { hiA: .8 }, .9, 'io2'); G.tw(W.p, { hiA: 0 }, 1.6, 'io2', 2.2); });
      } else if (k >= 1) G.tw(W.p, { rise: 1 }, .6);
      if (k === 0) G.tw(W.p, { rise: 0 }, .8);
    },
    frame(t, k) {
      if (k === 0) {
        const p = W.project(214, 1.5, 0), q = W.project(232, 17, 0), c = $('s1call');
        c.style.transform = 'translate(' + (q[0] + 14).toFixed(1) + 'px,' + (q[1] - 18).toFixed(1) + 'px)'; c.style.left = '0'; c.style.top = '0';
        $('a0').setAttribute('d', 'M' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ' L' + q[0].toFixed(1) + ' ' + q[1].toFixed(1));
      } else if (k === 1) { arrow('a1', 1190, 262, 1110, 380, 76.15, 19.45, 14000); arrow('a2', 1668, 640, 1700, 560, 79.75, 20.55, 20000); }
      else if (k === 2) arrow('a3', 1570, 872, 1470, 730, 76.7, 19.3, 12000);
    }
  });

  G.add({ id: '1.1', n: 1, q: Q1, tag: 'Measured', scene: 's1', k: 0, veil: 'low', fly: 4.6, camEase: 'out5',
    cam: { lon: 208, lat: 3, la: Math.log(2.95), pitch: 0, bearing: 0, ox: .17, oy: .04, roam: 1, sway: 0 },
    w: { warm: 1, hiA: 0, layer: 0, dim: 0, hexA: 1 }, wDur: 3.2,
    src: 'NOAA Climate Prediction Center: El Niño advisory, 12 November 2026' });
  G.add({ id: '1.2', n: 2, q: Q1, tag: 'Measured', scene: 's1', k: 1, veil: 'left', framed: true, labels: ['cities', 'regions'], fly: 5.6,
    cam: { lon: 75, lat: 19.45, z: 6.52, pitch: 48, bearing: -6 },
    path(c) { G.tw(G.cam, { lon: c.lon, lat: c.lat, ox: 0, oy: 0, roam: 0 }, 4.7, 'io'); G.tw(G.cam, { la: c.la }, 4.5, 'io', .9); G.tw(G.cam, { pitch: c.pitch, bearing: c.bearing, sway: 1 }, 3, 'io', 2.6); },
    w: { warm: 0, layer: 0, dim: 0, hexA: 1 }, wDur: 1.8,
    src: SPIREF + '<b>Figures:</b> IMD seasonal rainfall, as reported 1 October 2026. <b>Chart:</b> TĀRAṆ, CHIRPS monthly totals.' + BASE });
  G.add({ id: '1.3', n: 3, q: Q1, tag: 'Measured', scene: 's1', k: 2, veil: 'left', framed: true, labels: ['cities'], fly: 3.2,
    cam: { lon: 75.15, lat: 19.35, z: 7.45, pitch: 52, bearing: -10 },
    w: { warm: 0, layer: 0, dim: 0, hexA: 1, hiA: 0 },
    src: SPIREF + '<b>Figures:</b> State drought declaration, 19 November 2026 · State sowing report, 24 November 2026.' + BASE });
})();
