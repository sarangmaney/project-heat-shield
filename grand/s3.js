// Steps 3.1 and its click (kaolin around the world, on the real Earth), then 3.4, 3.5, 3.6 and the cooling animation.
(function () {
  'use strict';
  const G = window.G, W = window.World;
  const Q = 'How are we solving it? Plant cooling';
  G.use([['kaolin', 'img/kaolin.jpg']]);
  const PINS = [['United States', 'apples', -120.3, 47.4, 'r'], ['Chile', 'apples', -70.7, -33.45, 'l'], ['Brazil', 'coffee', -44, -20, 'r'],
    ['South Africa', 'apples', 19, -33.9, 'b'], ['Italy', 'grapevines', 16, 41, 'l'], ['Egypt', 'citrus', 31, 30, 'b'], ['Iran', 'pomegranate', 54, 32, 'r'],
    ['Australia', 'apples', 145, -37, 'l'], ['New Zealand', 'apples', 176.8, -39.6, 'tl']];
  G.scene('kao', {
    cls: 'kao',
    html: '<div class="hs k">' + G.bigs('=0', [['The world’s answer: kaolin', 'A white clay, चिनी माती, sprayed on crops as a film against heat', 'txt wide']], 1.2) +
      '<div class="card cl" data-on="1" style="--d:.5s"><img id="kaoimg" alt=""></div>' +
      '<div class="capn"><div class="lbl rv" data-on="1" style="--d:1s">The world’s answer</div><div class="nm rv" data-on="1" style="--d:1.15s">Kaolin <span>· चिनी माती</span></div><div class="ds rv" data-on="1" style="--d:1.3s">A white clay, sprayed on crops as a film against heat</div></div>' +
      '<div class="prob"><div class="lbl rv" data-on="1" style="--d:1.9s">The problem here</div>' +
      '<div class="row gx" data-on="1" style="--d:2.2s"><div class="ix">01</div><div class="w"><b class="lr" data-on="1" style="--d:2.4s"><em>Costly</em></b></div></div>' +
      '<div class="row gx" data-on="1" style="--d:3s"><div class="ix">02</div><div class="w"><b class="lr" data-on="1" style="--d:3.2s"><em>Hard to find</em></b></div></div></div>' +
      '<div class="so gx" data-on="1" style="--d:4.2s"><div class="lbl rv" data-on="1" style="--d:4.4s">So, a clay from here</div><div class="m"><b class="lr" data-on="1" style="--d:4.6s"><em>मुलतानी माती</em></b></div><div class="ds rv" data-on="1" style="--d:5.1s">The same idea, with our own clay</div><div class="ds mo rv" data-on="1" style="--d:5.7s">It absorbs more moisture than kaolin</div></div></div>',
    ready(el) {
      document.getElementById('kaoimg').src = G.pics.kaolin || 'img/kaolin.jpg';
      PINS.forEach((p, i) => G.label('kaolin', p[2], p[3], '<i class="pd" style="animation-delay:' + (i * .37) + 's"></i><span class="pl ' + p[4] + '"><b>' + p[0] + '</b><em>' + p[1] + '</em></span>', 'pin'));
    }
  });
  G.add({ id: '3.1', n: 10, q: Q, tag: 'Published', scene: 'kao', k: 0, veil: 'low', labels: ['kaolin'], fly: 3,
    cam: { lon: 60, lat: 6, la: Math.log(3.4), pitch: 0, bearing: 0, ox: 0, oy: -.04, sway: 0, roam: 0 },
    path(c) { G.cam.lon = ((G.cam.lon + 180) % 360 + 360) % 360 - 180; G.tw(G.cam, { la: c.la, lat: c.lat, pitch: 0, bearing: 0, ox: 0, oy: c.oy, sway: 0, roam: 0 }, 2.6, 'io'); G.tw(G.cam, { lon: -96 }, 2.6, 'io'); G.tw(G.cam, { lon: 150 }, 26, 'io2', 2.8); G.tw(G.cam, { lon: 60 }, 14, 'io2', 30); },
    w: { warm: 0, hexA: 0, hiA: 0, dim: .12, rise: 1 }, wDur: 1.2,
    src: 'Pins: countries with published field studies of kaolin film on crops (USDA-ARS 2000 · Glenn 2002 · Brillante 2016 · de Abreu 2023, and others). Not a full list. Base image: NASA Blue Marble.' });
  G.add({ id: '3.2', n: 11, q: Q, tag: 'Photograph', scene: 'kao', k: 1, veil: 'night', fly: 3,
    cam: { lon: 78, lat: 14, la: Math.log(3.1), pitch: 0, bearing: 0, ox: 0, oy: 0, sway: 0, roam: 1 },
    w: { warm: 0, hexA: 0, hiA: 0, dim: .2, rise: 1 },
    src: 'Photograph: raw kaolin, supplied by the presenter · Costly and hard to find here, and the moisture comparison: the presenter’s account. No price is claimed, and moisture absorption was not measured in the trial.' });
  // ---------- 3.4 and 3.5 ----------
  G.use(['field_rows', ['spray_leaf', 'img/spray_leaf.jpg']], true); G.use(['rep_mix', 'rep_spray', 'drone_field', 'leaf_real']);
  const REC = ['<b>300 g</b> मुलतानी माती', '<b>200 g</b> calcium carbonate', '<b>5 mL</b> sticker', '<b>10 L</b> water'];
  G.scene('spr', {
    cls: 'spr',
    html: '<div class="hs">' +
      '<div class="card cl" data-on="=0" style="left:150px;top:210px;width:470px;height:568px;--d:.6s"><img data-img="rep_mix" alt=""><div class="cap">Weighing and mixing the suspension<small>Phase 0 field record</small></div></div>' +
      '<div class="rec">' + REC.map((s, i) => '<div class="it rv" data-on="=0" style="--d:' + (1.1 + i * .4) + 's">' + s + '</div>').join('') + '<div class="it nt rv" data-on="=0" style="--d:2.9s">This mix is for 2 guntha of land. A 5% spray. Clay to calcium carbonate, 60 : 40.</div><div class="it cost rv" data-on="=0" style="--d:3.4s"><b>₹550</b> for one acre</div></div>' +
      '<div class="card ap cl" data-on="=1" style="left:259px;top:121px;width:494px;height:595px;--d:.5s"><img data-img="rep_spray" alt=""><div class="cap"><span class="pill" style="color:#a9d977">Used in the trial</span><div class="apt">Pump</div><small>Knapsack spraying on the trial plot, Latur</small></div></div>' +
      '<div class="card ap cl" data-on="=1" style="left:814px;top:121px;width:845px;height:595px;--d:1.1s"><img data-img="drone_field" alt=""><div class="cap"><span class="pill" style="color:#c9a7e8">In development</span><div class="apt">Drone</div><small>Needs less water. A few tests will finalise the exact combination.</small></div></div>' +
      '<div class="card ap cl" data-on="=2" style="left:1336px;top:235px;width:514px;height:683px;--d:2.4s"><img data-img="leaf_real" alt=""><div class="cap"><span class="pill" style="color:#a9d977">Photograph</span><div class="apt">The real leaf</div><small>Sprayed ज्वारी, Latur</small></div></div>' +
      G.bigs('=0', [['The first sprays cooled less', 'Calcium carbonate was added to make the film brighter', 'txt']], 3.9) +
      G.bigs('=1', [['Sprayed by pump or by drone', 'The pump is what the trial used. The drone needs a few tests first.', 'txt']], 1.8) +
      G.bigs('=2', [['The spray lands. The water dries.<br>A thin white layer stays.', 'Fine droplets of water carry the clay. Brighter white spots where the droplets dried.', 'txt wide']], 1.2) + '</div>',
    ready(el) { el.querySelectorAll('img[data-img]').forEach(im => { im.src = G.pics[im.dataset.img] || '../assets/img/' + im.dataset.img + '.webp'; }); }
  });
  G.add({ id: '3.4', n: 12, q: Q, scene: 'spr', k: 0, world: 0, veil: 'low', photo: { n: 'field_rows', x: .5, y: .5, z: 1.1 }, p: { dim: .72, sway: 1, sat: .8 },
    src: 'Formulation: Phase 0 report, as sprayed on the trial plots · The first sprays: the presenter’s account, no reading is claimed for them · Area covered and cost per acre: the presenter’s figures.' });
  G.add({ id: '3.5', n: 13, q: Q, tag: 'Photograph', scene: 'spr', k: 1, world: 0, veil: 'low', photo: { n: 'field_rows', x: .5, y: .62, z: 1.25 }, p: { dim: .72, sway: 1, sat: .8 },
    src: 'Pump: Phase 0 field record, Latur, November 2026 · Drone: a representative photograph, not from the trial' });
  G.add({ id: '3.6', n: 14, q: Q, tag: 'Picture', scene: 'spr', k: 2, world: 0, veil: 'low', photo: { n: 'spray_leaf', x: .5, y: .5, z: 1 }, p: { dim: .05, sway: .5 }, photoDur: 2.4,
    src: 'Large picture: from the presenter; its label, field photograph or made picture, is to be confirmed · Inset photograph: Phase 0 field record, Latur, November 2026' });

  // ---------- 4.1 the cooling animation (27 seconds, the approved build, played once) ----------
  let fr;
  G.scene('cool', { cls: 'cool', html: '<iframe id="coolfr" src="cool.html" width="1920" height="1080" title="How the spray cools" tabindex="-1"></iframe>',
    init(el) { fr = el.querySelector('iframe'); (G.waits = G.waits || []).push(new Promise(r => { fr.addEventListener('load', r); setTimeout(r, 8000); })); },
    step(k, ctx) { try { const w = fr.contentWindow; if (ctx.instant) w.END(); else { w.RESET(); setTimeout(() => w.PLAY(), 700); } } catch (e) { } window.focus(); },
    leave() { try { setTimeout(() => fr.contentWindow.RESET(), 900); } catch (e) { } } });
  G.add({ id: '4.1', n: 15, scene: 'cool', k: 0, world: 0, bare: true });
})();
