// Leaf layer: a ज्वारी leaf blade drawn per pixel, for the explanatory animation.
// Spray droplets land, the water dries, a pale mineral film stays, sunlight bounces or sinks in.
// Everything here is an illustration. No value on this layer is a measurement.
(function () {
  const HS = window.HS;
  const ASP = 1920 / 1080, UW = 2.56, VH = 0.56, PPU = 1600;       // leaf space: u 0..2.56, q -0.56..0.56; texture pixels per unit
  const Lf = HS.leaf = {
    s: null, drops: [],
    fresh() {
      return {
        a: 0, x: 1.28, y: 0, z: 0.8, ang: -0.10,       // layer alpha, camera centre (leaf units), zoom, tilt
        wet: 0, dry: 0, film: 0, milk: 0.5,            // droplets landed, water gone, film shown directly, milkiness of the drops
        fr: 0.93, fg: 0.90, fb: 0.82,                  // film colour
        heat: 0, cool: 0, split: 0, dusk: 0, sun: 1, dim: 0
      };
    }
  };
  Lf.s = Lf.fresh();
  const bend = u => 0.03 * Math.sin(u * 1.7);

  const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  const FS = `precision highp float;
varying vec2 v;
uniform sampler2D D;
uniform vec3 cam; uniform vec3 fcol;
uniform float ang,t,alpha,wet,dry,film,milk,heat,cool,split,dusk,sun,dim;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
void main(){
  vec2 s=(v-.5)*vec2(1.7778,1.)/cam.z;
  float ca=cos(ang),sa=sin(ang);
  vec2 p=cam.xy+vec2(ca*s.x-sa*s.y,sa*s.x+ca*s.y);
  float q=p.y-0.03*sin(p.x*1.7);
  float hw=0.5-0.03*(p.x-1.28)*(p.x-1.28)+0.006*sin(p.x*9.+1.3);
  float inside=smoothstep(hw+.004,hw-.004,abs(q));

  // ---- ground far below the leaf, out of focus
  float gb=fbm(p*2.2+11.);
  vec3 bg=mix(vec3(.085,.058,.04),vec3(.17,.12,.08),gb);
  bg=mix(bg,vec3(.05,.11,.04),smoothstep(.52,.78,fbm(p*1.1+3.7)));
  bg*=.55+.5*fbm(p*.9+t*.004);
  bg*=1.-.55*smoothstep(hw+.16,hw,abs(q));                       // the blade's own shadow

  // ---- the blade
  float und=fbm(p*vec2(1.3,2.6)+2.);
  float ux=fbm((p+vec2(.012,0.))*vec2(1.3,2.6)+2.)-und, uy=fbm((p+vec2(0.,.012))*vec2(1.3,2.6)+2.)-und;
  float vn=6.2832*72.*q;
  float mr=exp(-(q*q)/(.028*.028));
  vec3 nl=normalize(vec3(-ux*5.5, -uy*5.5 + .13*sin(vn)*(.45+1.1*n(p*vec2(1.8,38.))) + 1.4*q/.028*mr*.35 + 1.1*sign(q)*smoothstep(hw-.09,hw,abs(q)), 1.));
  vec3 base=mix(vec3(.13,.31,.07),vec3(.33,.56,.14),fbm(p*vec2(1.6,7.)+3.));
  base*=.95+.05*cos(vn)*(.4+1.2*n(p*vec2(1.8,38.)));
  float v2=smoothstep(.955,1.,cos(6.2832*12.*q+.4*sin(p.x*3.)));
  base=mix(base,base*1.22+vec3(.03,.05,.0),v2*.55);
  base=mix(base,vec3(.60,.72,.40),mr*.86);
  base*=.88+.24*n(p*vec2(150.,520.));
  base=mix(base,base*vec3(1.12,1.04,.74),smoothstep(.26,.5,abs(q))*.32);
  vec3 Ld=normalize(vec3(-.42,.52,.74)), Hh=normalize(Ld+vec3(0.,0.,1.));
  float dif=clamp(dot(nl,Ld),0.,1.);
  float side=step(.5,v.x);
  float warm=heat*mix(1.,1.-side,split), cold=cool*mix(1.,side,split);
  vec3 leaf=base*(.30+.95*dif)*sun;
  leaf+=sun*vec3(.9,1.,.8)*pow(max(dot(nl,Hh),0.),34.)*.22*(.65+.35*sin(p.x*2.3+t*.22));
  // heat held in the bare leaf (a colour, not a thermal image)
  float hp=.72+.28*sin(t*1.1+fbm(p*3.)*6.);
  leaf=mix(leaf,leaf*vec3(1.30,.80,.46)+vec3(.13,.03,0.)*hp,warm*.62);
  leaf=mix(leaf,leaf*vec3(.82,1.0,1.08),cold*.5);

  // ---- droplets and the film they leave
  vec2 tuv=vec2(p.x/2.56,1.-(q+.56)/1.12);
  vec4 Dm=texture2D(D,tuv);
  float rnd=Dm.g, rnd2=fract(rnd*7.31+.13);
  float land=clamp((wet-rnd*.75)/.25,0.,1.);
  float dr=clamp((dry-rnd2*.55)/.45,0.,1.);
  float thr=max(1.-land*1.03,dr*1.03);
  float inDrop=smoothstep(thr,thr+.05,Dm.r)*step(.004,Dm.r)*inside;
  vec2 e=vec2(1.5/4096.,1.5/1792.);
  float hx=texture2D(D,tuv+vec2(e.x,0.)).r-texture2D(D,tuv-vec2(e.x,0.)).r;
  float hy=texture2D(D,tuv+vec2(0.,e.y)).r-texture2D(D,tuv-vec2(0.,e.y)).r;
  vec3 nd=normalize(vec3(-hx*7.,hy*7.,1.));
  float depAmt=max(clamp(film*1.35-rnd2*.35,0.,1.),clamp(dr*2.2,0.,1.))*mix(1.,side,split);
  float grain=n(p*vec2(210.,260.))*.62+n(p*760.)*.38;
  float depA=smoothstep(.10,.58,Dm.b*(.60+.80*grain))*depAmt*inside*mix(.72,1.,fract(rnd*3.7+.2));
  float difD=mix(dif,.74,.62);
  vec3 dep=fcol*(.72+.40*difD)*(.93+.10*n(p*1100.))*mix(.88,1.05,smoothstep(.5,.95,Dm.b))*sun;
  // the thin layer: uneven, streaked along the veins, thinner over the midrib
  float lay=max(film,smoothstep(.2,1.,dry))*mix(1.,side,split)*inside;
  float st=fbm(p*vec2(2.6,26.)+9.), pt=fbm(p*vec2(7.,9.)+4.);
  float layA=lay*(.20+.24*smoothstep(.3,.75,st)+.12*smoothstep(.45,.8,pt))*(.80+.40*grain)*(1.-.35*mr);
  vec3 col=mix(leaf,fcol*(.66+.40*difD)*sun,clamp(layA,0.,.62));
  col*=1.-.06*depAmt*inside*smoothstep(.02,.14,Dm.b)*(1.-smoothstep(.14,.4,Dm.b));   // a thin shadow at the rim of each spot
  col=mix(col,dep,depA*.96);
  float dd=clamp(dot(nd,Ld),0.,1.);
  float mk=clamp(milk+dr*.5,0.,.96);
  vec3 water=mix(col*.74,vec3(.83,.81,.74)*(.42+.72*dd)*sun,mk);
  water*=mix(.58,1.,smoothstep(0.,.2,Dm.r-thr));
  water+=sun*vec3(1.)*(pow(max(dot(nd,Hh),0.),70.)*1.25+pow(max(dot(nd,normalize(vec3(.5,-.4,.75))),0.),40.)*.16);
  col=mix(col,water,inDrop);

  col=mix(bg*sun,col,inside);
  col+=sun*vec3(.5,.6,.3)*smoothstep(.012,0.,abs(abs(q)-hw))*.10;   // light catching the edge
  float g=dot(col,vec3(.299,.587,.114));
  col=mix(col,vec3(g)*vec3(.30,.38,.60)*.62+col*.12,dusk);
  col*=1.-dim;
  vec2 w=v-.5; col*=1.-.5*dot(w,w)*1.5;
  if(split>0.){ float d=abs(v.x-.5); col=mix(col,vec3(.02),split*smoothstep(.0022,.0008,d)); }
  gl_FragColor=vec4(col*alpha,alpha);
}`;

  // The droplets: where they sit on the blade, how big, and a private number each for its timing.
  function makeDrops() {
    const r = HS.rnd(77), out = [];
    const add = (n, r0, r1, tries) => {
      for (let i = 0, k = 0; i < n && k < tries; k++) {
        const rad = r0 + Math.pow(r(), 1.6) * (r1 - r0), u = 0.06 + r() * (UW - 0.12), q = (r() * 2 - 1) * 0.43;
        if (Math.abs(q) + rad > 0.5 - 0.03 * (u - 1.28) * (u - 1.28) - 0.02) continue;
        let ok = true;
        for (const d of out) { if (Math.hypot(d.u - u, d.q - q) < (d.r + rad) * 1.42) { ok = false; break; } }
        if (!ok) continue;
        out.push({ u, q, r: rad, el: 1 + r() * 0.45, rot: (r() - .5) * 0.5, rnd: (1 + Math.floor(r() * 253)) / 255, seed: Math.floor(r() * 1e6) }); i++;
      }
    };
    add(9, 0.042, 0.066, 4000); add(60, 0.02, 0.038, 20000); add(520, 0.006, 0.016, 90000);
    return out;
  }
  function dropTexture(drops) {
    const cv = document.createElement('canvas'); cv.width = 4096; cv.height = 1792;
    const c = cv.getContext('2d', { willReadFrequently: true }); c.fillStyle = '#000';   // kept in ordinary memory, off the graphics card c.fillRect(0, 0, 4096, 1792);
    c.globalCompositeOperation = 'lighter';
    drops.forEach(d => {
      const X = d.u * PPU, Y = (VH - d.q) * PPU, R = d.r * PPU, rr = HS.rnd(d.seed + 3);
      c.save(); c.translate(X, Y); c.rotate(-d.rot); c.scale(d.el, 1);
      // green: the droplet's private number, flat, a little wider than the droplet
      c.fillStyle = 'rgb(0,' + Math.round(d.rnd * 255) + ',0)'; c.beginPath(); c.ellipse(0, 0, R * 1.40, R * 1.28, 0, 0, 7); c.fill();
      // red: the dome of water
      const g = c.createRadialGradient(0, 0, 0, 0, 0, R);
      [[0, 255], [.3, 243], [.5, 221], [.7, 182], [.85, 134], [.94, 87], [.985, 40], [1, 0]].forEach(k => g.addColorStop(k[0], 'rgb(' + k[1] + ',0,0)'));
      c.fillStyle = g; c.beginPath(); c.arc(0, 0, R, 0, 7); c.fill();
      // blue: the film left behind, thicker at the rim, with an uneven outline
      const N = 11, pts = [], ph = rr() * 6.3, lob = 0.05 + rr() * 0.10;
      for (let i = 0; i < N; i++) { const a = i / N * 6.2832, k = R * (0.80 + 0.20 * rr() + lob * Math.sin(a * 2 + ph)); pts.push([Math.cos(a) * k, Math.sin(a) * k]); }
      const core = 0.82 + rr() * 0.18, sx = 1.0 + Math.pow(rr(), 2) * 0.26, sy = 1 / Math.sqrt(sx);
      c.save(); c.rotate(d.rot); c.scale(sx / d.el * Math.min(d.el, 1.12), sy);
      for (let k = 0; k < 6; k++) {
        const sc = 1.10 - k * 0.05;
        c.fillStyle = 'rgb(0,0,' + Math.round((k < 5 ? 38 : 30) * core) + ')';
        c.beginPath();
        for (let i = 0; i <= N; i++) { const a = pts[i % N], n2 = pts[(i + 1) % N], mx = (a[0] + n2[0]) / 2 * sc, my = (a[1] + n2[1]) / 2 * sc; if (!i) c.moveTo(mx, my); else c.quadraticCurveTo(a[0] * sc, a[1] * sc, mx, my); }
        c.closePath(); c.fill();
      }
      // thicker where the last of the water sat
      const rg = c.createRadialGradient(R * .18, R * .12, 0, R * .18, R * .12, R * .6); rg.addColorStop(0, 'rgb(0,0,34)'); rg.addColorStop(1, 'rgb(0,0,0)');
      c.fillStyle = rg; c.beginPath(); c.arc(R * .18, R * .12, R * .6, 0, 7); c.fill();
      c.restore();
      c.restore();
    });
    return cv;
  }

  Lf.init = function () {
    const cv = HS.$('#leaf');
    const gl = Lf.gl = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false });
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error('leaf shader', gl.getShaderInfoLog(s)); return s; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    Lf.u = {};
    ['D', 'cam', 'fcol', 'ang', 't', 'alpha', 'wet', 'dry', 'film', 'milk', 'heat', 'cool', 'split', 'dusk', 'sun', 'dim'].forEach(k => Lf.u[k] = gl.getUniformLocation(pr, k));
    Lf.drops = makeDrops();
    const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, dropTexture(Lf.drops));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  };

  // The camera breathes very slightly so a waiting frame is never frozen.
  function eye() { const s = Lf.s, t = HS.t; return { x: s.x + 0.006 * Math.sin(t * 0.21) / s.z, y: s.y + 0.004 * Math.sin(t * 0.17 + 1) / s.z, z: s.z * (1 + 0.006 * Math.sin(t * 0.13)), ang: s.ang }; }
  Lf.draw = function () {
    const gl = Lf.gl, s = Lf.s, u = Lf.u, cv = gl.canvas;
    cv.style.opacity = s.a <= 0.001 ? 0 : 1;
    if (s.a <= 0.001) return;
    const e = eye();
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1i(u.D, 0); gl.uniform3f(u.cam, e.x, e.y, e.z); gl.uniform3f(u.fcol, s.fr, s.fg, s.fb);
    gl.uniform1f(u.ang, e.ang); gl.uniform1f(u.t, HS.t); gl.uniform1f(u.alpha, s.a);
    ['wet', 'dry', 'film', 'milk', 'heat', 'cool', 'split', 'dusk', 'sun', 'dim'].forEach(k => gl.uniform1f(u[k], s[k]));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  // leaf (u, q) -> stage pixels, and back
  Lf.toScreen = function (u, q) {
    const e = eye(), dx = u - e.x, dy = q + bend(u) - e.y, ca = Math.cos(e.ang), sa = Math.sin(e.ang);
    const sx = ca * dx + sa * dy, sy = -sa * dx + ca * dy;
    return [(sx * e.z / ASP + .5) * 1920, (.5 - sy * e.z) * 1080];
  };
  Lf.fromScreen = function (px, py) {
    const e = eye(), sx = (px / 1920 - .5) * ASP / e.z, sy = (.5 - py / 1080) / e.z, ca = Math.cos(e.ang), sa = Math.sin(e.ang);
    const u = e.x + ca * sx - sa * sy, y = e.y + sa * sx + ca * sy;
    return [u, y - bend(u)];
  };
  Lf.px = () => 1080 * Lf.s.z;                     // stage pixels per leaf unit
  Lf.onBlade = (u, q) => u > 0.02 && u < UW - 0.02 && Math.abs(q) < 0.5 - 0.03 * (u - 1.28) * (u - 1.28) - 0.012;
  Lf.dropAt = function (u, q) {
    for (const d of Lf.drops) { const dx = u - d.u, dy = q - d.q; if (Math.abs(dx) > d.r * 1.5 || Math.abs(dy) > d.r * 1.5) continue;
      const c = Math.cos(d.rot), s = Math.sin(d.rot), x = (c * dx + s * dy) / d.el, y = -s * dx + c * dy; if (x * x + y * y < d.r * d.r * 0.8) return d; }
    return null;
  };
  // droplets that are on the stage now and big enough to see
  Lf.visible = function (minPx) {
    const k = Lf.px(), out = [];
    for (const d of Lf.drops) { if (d.r * k < minPx) continue; const p = Lf.toScreen(d.u, d.q); if (p[0] > 80 && p[0] < 1840 && p[1] > 150 && p[1] < 900) out.push({ d, x: p[0], y: p[1] }); }
    return out;
  };

  // ---- overlays drawn on the fx canvas, shared by scenes 3 and 4 ----------------
  // Sunlight: a ray arrives; on film it leaves again, on bare leaf it becomes heat.
  // o = { a: strength 0..1, refl: how much of the light the film sends back 0..1, n: number of rays }
  Lf.rays = function (c, t, o) {
    if (o.a <= 0.01 || Lf.s.a <= 0.01) return;
    const N = o.n || 18, per = 3.0, s = Lf.s, vis = Lf.visible(9);
    c.save(); c.lineCap = 'round'; c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < N; i++) {
      const cyc = Math.floor((t + i * per / N) / per), r = HS.rnd(i * 977 + cyc * 131 + 5), life = ((t + i * per / N) % per) / per;
      let tx, ty, hit = null;
      const split = s.split > 0.5;
      const filmOn = (x) => (Math.max(s.film, s.dry) > 0.55) && (!split || x > 960);
      const pick = r();
      const cand = vis.filter(k => filmOn(k.x));
      if (pick < 0.6 && cand.length) { const k = cand[Math.floor(r() * cand.length)]; tx = k.x + (r() - .5) * k.d.r * Lf.px() * .5; ty = k.y + (r() - .5) * k.d.r * Lf.px() * .5; hit = k.d; }
      else { tx = 140 + r() * 1640; ty = 210 + r() * 640; const uq = Lf.fromScreen(tx, ty); if (!Lf.onBlade(uq[0], uq[1])) continue; const d = Lf.dropAt(uq[0], uq[1]); hit = d && filmOn(tx) ? d : null; }
      const sx = tx + 400, sy = ty - 640, T0 = .40;
      if (life < T0) {
        const u = life / T0, u0 = Math.max(0, u - .4), hx = sx + (tx - sx) * u, hy = sy + (ty - sy) * u, qx = sx + (tx - sx) * u0, qy = sy + (ty - sy) * u0;
        const g = c.createLinearGradient(qx, qy, hx, hy); g.addColorStop(0, 'rgba(255,226,150,0)'); g.addColorStop(1, 'rgba(255,236,170,.95)');
        c.globalAlpha = o.a; c.strokeStyle = g; c.lineWidth = 5; c.beginPath(); c.moveTo(qx, qy); c.lineTo(hx, hy); c.stroke();
        c.lineWidth = 14; c.globalAlpha = o.a * .18; c.stroke();
      } else {
        const u = (life - T0) / (1 - T0), refl = hit ? o.refl : (filmOn(tx) ? o.refl * .5 : 0);
        if (refl > 0.02) {
          const ex = tx - 360, ey = ty - 660, u1 = Math.min(1, u * 1.6), u0 = Math.max(0, u1 - .42);
          const ax = tx + (ex - tx) * u0, ay = ty + (ey - ty) * u0, bx = tx + (ex - tx) * u1, by = ty + (ey - ty) * u1;
          const g = c.createLinearGradient(ax, ay, bx, by); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,248,.95)');
          c.globalAlpha = o.a * refl * (1 - HS.smooth(.55, 1, u)); c.strokeStyle = g; c.lineWidth = 2 + 3 * refl; c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke();
          const R = 10 + u * 22, f = c.createRadialGradient(tx, ty, 0, tx, ty, R); f.addColorStop(0, 'rgba(255,255,255,.9)'); f.addColorStop(1, 'rgba(255,255,255,0)');
          c.globalAlpha = o.a * refl * (1 - u); c.fillStyle = f; c.beginPath(); c.arc(tx, ty, R, 0, 7); c.fill();
        }
        if (refl < 0.98) {
          const R = 16 + u * 80, g = c.createRadialGradient(tx, ty, 0, tx, ty, R);
          g.addColorStop(0, 'rgba(255,130,40,.9)'); g.addColorStop(.5, 'rgba(255,90,20,.35)'); g.addColorStop(1, 'rgba(255,80,20,0)');
          c.globalAlpha = o.a * (1 - refl) * (1 - u) * (hit ? .7 : 1); c.fillStyle = g; c.beginPath(); c.arc(tx, ty, R, 0, 7); c.fill();
        }
      }
    }
    c.restore();
  };
  // The spray: a fine mist crossing the frame, and a ring where each droplet lands.
  Lf.mist = function (c, t, a) {
    if (a <= 0.01) return;
    c.save(); c.lineCap = 'round';
    for (let i = 0; i < 150; i++) {
      const r = HS.rnd(i * 31 + 9), sp = 0.5 + r() * 0.6, life = ((t * sp * 0.55 + r()) % 1), x0 = 300 + r() * 2300, y0 = -120 - r() * 260;
      const x = x0 - life * 1250, y = y0 + life * 1500, sz = 1.2 + r() * 2.6;
      c.globalAlpha = a * Math.sin(life * Math.PI) * (0.25 + r() * 0.45); c.strokeStyle = '#f1efe6'; c.lineWidth = sz;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + 14 * sp, y - 17 * sp); c.stroke();
    }
    const g = c.createLinearGradient(1920, 0, 700, 900); g.addColorStop(0, 'rgba(236,236,226,.20)'); g.addColorStop(1, 'rgba(236,236,226,0)');
    c.globalAlpha = a * (0.8 + 0.2 * Math.sin(t * .7)); c.fillStyle = g; c.fillRect(0, 0, 1920, 1080);
    c.restore();
  };
  Lf.splashes = function (c) {
    const s = Lf.s; if (s.wet <= 0.001 || s.wet >= 0.999 || s.a <= 0.01) return;
    const k = Lf.px(); c.save(); c.strokeStyle = '#f4f2ea';
    for (const d of Lf.drops) {
      const lp = (s.wet - d.rnd * .75) / .25; if (lp <= 0 || lp >= 1) continue;
      const p = Lf.toScreen(d.u, d.q); if (p[0] < -50 || p[0] > 1970 || p[1] < -50 || p[1] > 1130) continue;
      c.globalAlpha = (1 - lp) * .7 * s.a; c.lineWidth = 1 + 2 * (1 - lp);
      c.beginPath(); c.ellipse(p[0], p[1], d.r * k * (1 + lp * 1.5) * d.el, d.r * k * (1 + lp * 1.5), d.rot - s.ang, 0, 7); c.stroke();
    }
    c.restore();
  };
  // Water leaving as the film dries: faint vapour lifting off the droplets.
  Lf.vapour = function (c, t, a) {
    if (a <= 0.01) return;
    const vis = Lf.visible(7); c.save();
    vis.forEach((k, i) => {
      if (i % 2) return;
      for (let j = 0; j < 2; j++) {
        const life = ((t * 0.3 + (i * 0.37 + j * 0.5)) % 1), x = k.x + Math.sin(t * 1.1 + i + life * 5) * 12, y = k.y - life * 150, R = 8 + life * 26;
        const g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, 'rgba(190,225,250,.5)'); g.addColorStop(1, 'rgba(190,225,250,0)');
        c.globalAlpha = a * Math.sin(life * Math.PI) * .55; c.fillStyle = g; c.beginPath(); c.arc(x, y, R, 0, 7); c.fill();
      }
    });
    c.restore();
  };
})();
