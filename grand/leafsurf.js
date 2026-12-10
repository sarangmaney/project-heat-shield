// The magnified leaf surface (a grass leaf, as ज्वारी is), taken unchanged from the approved build.
// G.leafSurface(canvas) returns { st: {open, heat}, draw(t) }.
(function(){
  window.G.leafSurface = function (cv) {
  var PX = 1120; cv.width = cv.height = PX; var c = cv.getContext('2d');
  var S = 600, K = 2, ROT = -0.26, seed = 7, i, x, y;
  function rnd(){ seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
  var off = document.createElement('canvas'); off.width = off.height = S * K; var o = off.getContext('2d'); o.scale(K, K);
  // the green tissue seen through the clear skin of the leaf
  var g = o.createLinearGradient(0, 0, S, S); g.addColorStop(0, '#4b8a3c'); g.addColorStop(1, '#2f6229'); o.fillStyle = g; o.fillRect(0, 0, S, S);
  for (i = 0; i < 460; i++) { x = rnd() * S; y = rnd() * S; var r = 9 + rnd() * 30, q = o.createRadialGradient(x, y, 0, x, y, r);
    q.addColorStop(0, rnd() < .55 ? 'rgba(14,44,16,.17)' : 'rgba(160,205,105,.11)'); q.addColorStop(1, 'rgba(0,0,0,0)'); o.fillStyle = q; o.fillRect(x - r, y - r, 2 * r, 2 * r); }
  // rows of long cells; every ninth row runs over a vein
  var rows = [], yy = -10, ri = 0, m;
  while (yy < S + 10) { m = ri % 9; var cost = m === 0, h = cost ? 13 + rnd() * 3 : 25 + rnd() * 7;
    rows.push({ y: yy, h: h, cost: cost, st: m === 2 || m === 7, p1: rnd() * 7, p2: rnd() * 7, a: cost ? .45 : 1 }); yy += h; ri++; }
  rows.push({ y: yy, h: 0, p1: 0, p2: 0, a: 1 });
  function wy(r, x){ return r.y + r.a * (1.9 * Math.sin(x * .46 + r.p1) + 1.0 * Math.sin(x * .21 + r.p2)); }
  var stom = [];
  o.lineJoin = 'round';
  for (ri = 0; ri < rows.length - 1; ri++) {
    var R0 = rows[ri], R1 = rows[ri + 1], x0 = -rnd() * 120, k = 0, sl0 = 0;
    while (x0 < S) {
      var isS = R0.st && k % 2 === 1, len = isS ? 62 : R0.cost ? 150 + rnd() * 130 : R0.st ? 46 + rnd() * 62 : 70 + rnd() * 95, x1 = x0 + len, sl1 = isS ? 0 : (rnd() - .5) * 7;
      if (R0.st && k % 2 === 0) sl1 = 0;
      o.beginPath();
      for (x = x0; x < x1; x += 3) o.lineTo(x, wy(R0, x));
      o.lineTo(x1, wy(R0, x1));
      for (x = x1; x > x0; x -= 3) o.lineTo(x + sl1 + (sl0 - sl1) * (x1 - x) / len, wy(R1, x));
      o.lineTo(x0 + sl0, wy(R1, x0)); o.closePath();
      var hue = R0.cost ? 88 + rnd() * 8 : 102 + rnd() * 12, li = (R0.cost ? 39 : 31) + (rnd() - .5) * 8;
      o.fillStyle = 'hsla(' + hue + ',' + (R0.cost ? 30 : 42) + '%,' + li + '%,.74)'; o.fill();
      o.save(); o.clip();   // each cell is slightly domed: light on top, shade below
      g = o.createLinearGradient(0, R0.y, 0, R1.y); g.addColorStop(0, 'rgba(255,255,235,.16)'); g.addColorStop(.42, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,10,0,.24)');
      o.fillStyle = g; o.fillRect(x0 - 10, R0.y - 5, len + 20, R0.h + 10);
      if (R0.cost && rnd() < .7) { o.fillStyle = 'rgba(222,236,180,.34)'; var sx = x0 + len * (.3 + rnd() * .4); o.fillRect(sx, R0.y + 2.5, 9, R0.h - 5); o.fillStyle = 'rgba(20,44,18,.3)'; o.fillRect(sx + 9, R0.y + 2.5, 5, R0.h - 5); }
      o.restore();
      o.strokeStyle = 'rgba(12,34,14,.28)'; o.lineWidth = 3.4; o.stroke();
      o.strokeStyle = 'rgba(8,28,10,.86)'; o.lineWidth = 1.1; o.stroke();
      if (isS) stom.push({ x: (x0 + x1) / 2, y: R0.y + R0.h / 2, h: R0.h, i: stom.length });
      x0 = x1; sl0 = sl1; k++;
    }
  }
  for (i = 0; i < 1600; i++) { o.fillStyle = rnd() < .5 ? 'rgba(235,250,210,.10)' : 'rgba(0,20,0,.10)'; o.fillRect(rnd() * S, rnd() * S, .8, .8); }

  var st = { open: 1, heat: 0 }, tg = { open: 1, heat: 0 }, last = 0, raf = 0, seen = true;
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function stoma(s){
    var x = s.x, y = s.y, L = 30, W = s.h / 2, gap = .5 + 5.2 * st.open, e, pass, rr;
    for (e = -1; e <= 1; e += 2) {   // the two helper cells beside the pore
      c.beginPath(); c.moveTo(x - L - 1, y + e * 1.5); c.quadraticCurveTo(x, y + e * (W * 2 - 3), x + L + 1, y + e * 1.5); c.closePath();
      c.fillStyle = 'rgba(104,158,76,.94)'; c.fill(); c.strokeStyle = 'rgba(8,28,10,.8)'; c.lineWidth = 1.1; c.stroke();
    }
    c.beginPath(); c.moveTo(x - L + 12, y); c.quadraticCurveTo(x, y - 2 * gap, x + L - 12, y); c.quadraticCurveTo(x, y + 2 * gap, x - L + 12, y); c.fillStyle = '#030a04'; c.fill();
    var col = 'rgb(' + Math.round(180 + 36 * st.heat) + ',' + Math.round(222 - 16 * st.heat) + ',' + Math.round(124 - 26 * st.heat) + ')';
    c.lineCap = 'round';
    for (e = -1; e <= 1; e += 2) for (pass = 0; pass < 2; pass++) {   // two guard cells, shaped like dumbbells
      c.strokeStyle = c.fillStyle = pass ? col : 'rgba(8,30,10,.92)'; c.lineWidth = pass ? 4.2 : 6.6;
      c.beginPath(); c.moveTo(x - L + 8, y + e * 2.6); c.quadraticCurveTo(x, y + e * (2 * (gap + 2.1) - 2.6), x + L - 8, y + e * 2.6); c.stroke();
      rr = pass ? 4.5 : 5.7;
      c.beginPath(); c.arc(x - L + 7, y + e * 3.5, rr, 0, 7); c.fill(); c.beginPath(); c.arc(x + L - 7, y + e * 3.5, rr, 0, 7); c.fill();
    }
    c.strokeStyle = 'rgba(245,255,215,.5)'; c.lineWidth = .9;   // a thin shine on each guard cell
    for (e = -1; e <= 1; e += 2) { c.beginPath(); c.moveTo(x - L + 12, y + e * 3.4); c.quadraticCurveTo(x, y + e * (2 * (gap + 2.9) - 3.4), x + L - 12, y + e * 3.4); c.stroke(); }
  }

  function draw(t){
    var k = PX / 2 / 218, i, j, s, life, px, py, rad, q;
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.fillStyle = '#07090c'; c.fillRect(0, 0, PX, PX);
    c.setTransform(k, 0, 0, k, PX / 2, PX / 2);
    c.save(); c.beginPath(); c.arc(0, 0, 215, 0, 7); c.clip();
    c.save(); c.rotate(ROT); c.translate(-S / 2, -S / 2);
    c.drawImage(off, 0, 0, S, S);
    for (i = 0; i < stom.length; i++) stoma(stom[i]);
    if (st.open > .04) for (i = 0; i < stom.length; i++) for (j = 0; j < 3; j++) {   // water vapour leaving an open pore
      s = stom[i]; life = (t * .28 + j / 3 + i * .37) % 1; px = s.x + life * 20; py = s.y - life * 26; rad = 5 + life * 24;
      q = c.createRadialGradient(px, py, 0, px, py, rad); q.addColorStop(0, 'rgba(205,236,255,' + (.34 * st.open * (1 - life)) + ')'); q.addColorStop(1, 'rgba(205,236,255,0)');
      c.fillStyle = q; c.fillRect(px - rad, py - rad, 2 * rad, 2 * rad);
    }
    c.restore();
    if (st.heat > .01) {
      c.globalCompositeOperation = 'soft-light'; c.fillStyle = 'rgba(255,150,40,' + (.7 * st.heat) + ')'; c.fillRect(-220, -220, 440, 440);
      c.globalCompositeOperation = 'source-over'; c.fillStyle = 'rgba(236,120,30,' + (.16 * st.heat * (.9 + .1 * Math.sin(t * 1.4))) + ')'; c.fillRect(-220, -220, 440, 440);
    }
    q = c.createRadialGradient(-80, -100, 10, -80, -100, 300); q.addColorStop(0, 'rgba(255,255,225,.17)'); q.addColorStop(1, 'rgba(255,255,225,0)'); c.fillStyle = q; c.fillRect(-220, -220, 440, 440);
    q = c.createRadialGradient(0, 0, 110, 0, 0, 216); q.addColorStop(0, 'rgba(2,8,4,0)'); q.addColorStop(1, 'rgba(2,8,4,.66)'); c.fillStyle = q; c.fillRect(-220, -220, 440, 440);
    c.restore();
    c.strokeStyle = '#f3efe6'; c.lineWidth = 2.5; c.beginPath(); c.arc(0, 0, 215, 0, 7); c.stroke();
  }
  return { st: st, draw: draw };
  };
})();
