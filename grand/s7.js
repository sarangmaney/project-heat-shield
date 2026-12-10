// Steps 7.1 to 7.10: what a few degrees do to the harvest. Figures and words exactly as approved.
(function () {
  'use strict';
  const G = window.G;
  const T0 = 18, T1 = 44, HC = ['#8fbf5a', '#f2a03d', '#eb7c36', '#e4572e'];
  const SRC_EST = 'Rough figures drawn from published heat-stress studies on sorghum and chickpea. Not from the Latur trial.';
  const X = (t, w) => (Math.min(Math.max(t, T0), T1) - T0) / (T1 - T0) * w;
  const CR = {
    j: { nm: 'ज्वारी', sub: 'At flowering and grain filling', bands: [[27, 32], [33, 35], [36, 38], [40, 44]] },
    c: { nm: 'हरभरा', sub: 'At flowering and pod filling', bands: [[20, 28], [30, 32], [33, 35], [35.5, 44]] }
  };
  const SC = [
    { k: 'r', crop: 'j', lv: 0, tmp: '27–32 °C', val: .35, num: '0.35', l1: 'from one acre of ज्वारी in a good season', h: 'Full yield', l2: 'The best range for the crop' },
    { k: 'r', crop: 'j', lv: 1, tmp: '33–35 °C', val: .28, num: '0.28', l1: 'from one acre · 0.28–0.32 tonne in this range', h: 'Up to 20% less', l2: 'The grain fills for fewer days' },
    { k: 'r', crop: 'j', lv: 2, tmp: '36–38 °C', val: .18, num: '0.18', l1: 'from one acre · 0.18–0.25 tonne in this range', h: 'Up to half gone', l2: 'Pollen starts to fail. Many florets set no grain.' },
    { k: 'r', crop: 'j', lv: 3, tmp: '40 °C and above', val: .09, num: 'Under 0.1', l1: 'from one acre, sometimes almost nothing', h: 'Almost nothing', l2: 'Seed set mostly fails' },
    { k: 'r', crop: 'c', lv: 0, tmp: '20–28 °C', val: .35, num: '0.35', l1: 'from one acre of हरभरा in a good season', h: 'Full yield', l2: 'The best range for the crop' },
    { k: 'r', crop: 'c', lv: 1, tmp: '30–32 °C', val: .28, num: '0.28', l1: 'from one acre · 0.28–0.32 tonne in this range', h: 'Up to 20% less', l2: 'Flowers start dropping. Fewer pods.' },
    { k: 'r', crop: 'c', lv: 2, tmp: '33–35 °C', val: .18, num: '0.18', l1: 'from one acre · 0.18–0.25 tonne in this range', h: 'Up to half gone', l2: 'Pollen fails. Many flowers set no pod.' },
    { k: 'r', crop: 'c', lv: 3, tmp: 'Above 35 °C', val: .09, num: 'Under 0.1', l1: 'from one acre', h: 'Almost nothing', l2: 'Pod set mostly fails' },
    { k: 'x', lv: 2 },
    { k: 'l', lv: 0 }
  ];
  const ticks = w => [20, 25, 30, 35, 40].map(t => '<span class="tk" style="left:' + X(t, w) + 'px">' + t + '°</span>').join('');
  const cmpRow = (cls, name, band) => '<div class="row ' + cls + '"><div class="cn">' + name + '</div><div class="rl"><div class="bt" style="left:' + X(band[0], 1290) + 'px">' + band[0] + '–' + band[1] + ' °C</div>' +
    '<div class="track"></div><div class="hb" style="left:' + X(band[0], 1290) + 'px;width:' + (X(band[1], 1290) - X(band[0], 1290)) + 'px"></div>' + (cls === 'r2' ? ticks(1290) : '') + '</div></div>';
  let m = ''; for (let i = 0; i < 35; i++) m += '<i class="off"></i>';
  const html = '<canvas width="960" height="540"></canvas><div class="hs noanim"><div class="wash"></div><div class="sc">' +
    '<div class="p rd"><div class="cropn"><span class="nm"></span><span class="lbl"></span></div><div class="tmp"></div>' +
    '<div class="ruler"><div class="track"></div><div class="seg"></div><div class="seg"></div><div class="seg"></div><div class="seg"></div><div class="mk" style="left:0"></div>' + ticks(1620) + '</div>' +
    '<div class="glbl"><span class="lbl">Grain from one acre</span><span class="r">Each mark is 10 kg</span></div><div class="marks">' + m + '</div></div>' +
    '<div class="p cmp">' + cmpRow('r1', 'हरभरा', [33, 35]) + cmpRow('r2', 'ज्वारी', [36, 38]) +
    '<div class="gapm" style="left:' + (480 + X(33, 1290)) + 'px;width:' + (X(36, 1290) - X(33, 1290)) + 'px"><span>3 °C apart</span></div></div>' +
    '<div class="p lnk"><div class="ln ln1">A few degrees decide the harvest.</div><div class="ln ln2">Does a cooler leaf save the grain?</div><div class="ln ln3">This season’s trial has to show it.</div></div>' +
    '</div><div class="bigs"></div></div>';

  let hs, segs, marks, cur = -1, tok = 0, raf = 0, cx, sprite = {}, parts = [], heat = 0, heatT = 0, colNow = HC[0];
  const q = s => hs.querySelector(s);
  function tween(el, from, to, fin, ms, delay) {
    cancelAnimationFrame(raf); el.textContent = from.toFixed(2);
    const t0 = performance.now() + delay;
    (function step(now) { const p = Math.min(1, Math.max(0, (now - t0) / ms)), e = 1 - Math.pow(1 - p, 3); el.textContent = p < 1 ? (from + (to - from) * e).toFixed(2) : fin; if (p < 1) raf = requestAnimationFrame(step); })(performance.now());
  }
  function set(i, anim) {
    const s = SC[i], p = cur >= 0 ? SC[cur] : null, my = ++tok; cur = i;
    hs.classList.toggle('noanim', !anim);
    hs.style.setProperty('--hc', HC[s.lv]); colNow = HC[s.lv]; heatT = s.k === 'r' ? [.22, .5, .78, 1][s.lv] : s.k === 'x' ? .55 : .2;
    q('.rd').classList.toggle('on', s.k === 'r'); q('.cmp').classList.toggle('on', s.k === 'x'); q('.lnk').classList.toggle('on', s.k === 'l');
    const bigs = q('.bigs'); let from = 0;
    if (s.k === 'r') {
      const c = CR[s.crop], band = c.bands[s.lv];
      q('.nm').textContent = c.nm; q('.cropn .lbl').textContent = c.sub;
      const tmp = q('.tmp'); tmp.textContent = s.tmp;
      if (anim && tmp.animate) tmp.animate([{ opacity: 0, transform: 'translateY(26px)', filter: 'blur(10px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 800, easing: 'cubic-bezier(.2,.75,.2,1)' });
      for (let b = 0; b < 4; b++) {
        segs[b].style.left = X(c.bands[b][0], 1620) + 'px'; segs[b].style.width = (X(c.bands[b][1], 1620) - X(c.bands[b][0], 1620)) + 'px';
        segs[b].style.background = HC[b]; segs[b].className = 'seg' + (b < s.lv ? ' seen' : b === s.lv ? ' now' : '');
      }
      q('.mk').style.left = X((band[0] + band[1]) / 2, 1620) + 'px';
      const lit = Math.round(s.val * 100); let was = 0;
      for (let k = 0; k < 35; k++) if (marks[k].className !== 'off') was++;
      if (!anim) for (let k = 0; k < 35; k++) marks[k].className = k < lit ? '' : 'off';
      else for (let k = 0; k < 35; k++) {
        const d = lit < was ? 650 + (was - 1 - k) * 70 : 300 + k * 26;
        if ((k < lit) !== (marks[k].className !== 'off')) setTimeout(() => { if (tok === my) marks[k].className = k < lit ? '' : 'off'; }, Math.max(0, d));
      }
      from = p && p.k === 'r' && p.crop === s.crop ? p.val : 0;
      bigs.innerHTML = '<div class="big"><div class="n"><span class="v">' + s.num + '</span> <small>tonne</small></div><div class="l">' + s.l1 + '</div></div>' +
        '<div class="big txt c' + s.lv + '" style="animation-delay:.6s"><div class="n">' + s.h + '</div><div class="l">' + s.l2 + '</div></div>';
      bigs.firstChild.style.animationDelay = '.3s';
      if (anim) tween(bigs.querySelector('.v'), from, s.val, s.num, 1200, 500);
    } else if (s.k === 'x') {
      bigs.innerHTML = '<div class="big c2" style="animation-delay:' + (anim ? 2.4 : 0) + 's"><div class="n">3 <small>°C earlier</small></div><div class="l" style="max-width:900px">हरभरा loses up to half its grain at 33–35 °C. ज्वारी holds until 36–38 °C.</div></div>';
    } else {
      bigs.innerHTML = '<div class="big leaf" style="animation-delay:' + (anim ? 3.1 : 0) + 's"><div class="n"><span class="v">2.38</span> <small>°C cooler</small></div><div class="l" style="max-width:900px">Report: sprayed leaves on the Latur plots</div></div>';
      if (anim) tween(bigs.querySelector('.v'), 0, 2.38, '2.38', 1300, 3300);
    }
  }
  // warm air rising behind the figures: more of it, and redder, as the temperature climbs
  function dot(col) {
    if (sprite[col]) return sprite[col];
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, col); g.addColorStop(.35, col + '88'); g.addColorStop(1, col + '00'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return sprite[col] = c;
  }
  G.scene('hv', {
    cls: 'hv', html,
    init(el) {
      hs = el.querySelector('.hs'); segs = hs.querySelectorAll('.ruler .seg'); marks = hs.querySelectorAll('.marks i'); cx = el.querySelector('canvas').getContext('2d');
      let sd = 7; const r = () => (sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296;
      for (let i = 0; i < 150; i++) parts.push({ x: r() * 960, y: r() * 540, s: 3 + r() * r() * 26, v: 8 + r() * 30, ph: r() * 6.28, lv: r() });
    },
    step(k, ctx) { set(k, !ctx.instant); },
    leave() { tok++; },
    frame(t) {
      heat += (heatT - heat) * Math.min(1, G.dt * 1.2);
      cx.clearRect(0, 0, 960, 540); cx.globalCompositeOperation = 'lighter';
      const sp = dot(colNow);
      for (const p of parts) {
        if (p.lv > heat) continue;
        p.y -= p.v * G.dt * (.5 + heat); if (p.y < -30) { p.y = 570; }
        const x = p.x + Math.sin(t * .6 + p.ph) * 14, a = Math.min(1, (heat - p.lv) * 4) * (.10 + .16 * Math.sin(t * 1.3 + p.ph) ** 2) * Math.min(1, (540 - p.y) / 200 + .25);
        cx.globalAlpha = Math.max(0, a); cx.drawImage(sp, x - p.s, p.y - p.s, p.s * 2, p.s * 2);
      }
      cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over';
    }
  });
  // The "3 °C earlier" comparison (old 7.9) was removed on the presenter's word, 10 December; the closing step takes its number.
  (G.removed = G.removed || []).push(31);
  SC.forEach((s, i) => i !== 8 && G.add({ id: '7.' + (i === 9 ? 9 : i + 1), n: 23 + i, q: 'What are the commercials?', tag: s.k === 'l' ? 'Measured' : 'Estimate', scene: 'hv', k: i, world: 0, veil: 'low',
    src: s.k === 'l' ? 'Phase 0 report, Latur, November 2026 · Yield has not been measured yet' : SRC_EST }));
})();
