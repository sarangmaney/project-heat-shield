// Project Heat Shield: the world stage.
// One continuous 3D Earth drawn with WebGL2 and no library: the planet, its air, the land of
// India from NASA Blue Marble, and Tāraṇ's 9,275 hexagons as columns. The camera never cuts.
(function () {
  'use strict';
  const D2R = Math.PI / 180, FOV = 36.87 * D2R, TANH = Math.tan(FOV / 2);
  const W = window.World = {
    // camera: the point looked at (lon, lat), la = log of the distance to it in Earth radii,
    // pitch from straight down, bearing clockwise from north, ox/oy shift the picture on screen
    cam: { lon: 205, lat: 2, la: Math.log(3.3), pitch: 0, bearing: 0, ox: 0, oy: 0 },
    p: {
      warm: 0,        // glow on the equatorial Pacific
      rise: 0,        // hexagon columns arriving, 0..1
      layer: 0,       // 0 rainfall index, 1 land temperature
      hexA: 1,        // hexagon opacity
      hi: 0,          // 1 = Marathwada stands out, 2 = Latur district
      hiA: 0,
      dim: 0,         // darken the whole picture, 0..1
      sunLon: -38, sunLat: 14,   // the sun, relative to the point looked at
      bloom: .7, hscale: 1, sat: 1, spinT: 0
    },
    t: 0, okTiles: 0, badTiles: 0, hexCount: 0
  };
  // distance for a map zoom level as the Tāraṇ portal's map uses it
  W.zoomToLa = (z, lat) => Math.log(1.5 * 1080 * 40075016.7 * Math.cos(lat * D2R) / (512 * Math.pow(2, z)) / 6371008.8);

  let gl, cv, PW = 1920, PH = 1080;
  const unit = (lon, lat) => { const a = lon * D2R, b = lat * D2R, c = Math.cos(b); return [c * Math.cos(a), c * Math.sin(a), Math.sin(b)]; };
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const add = (a, b, s) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];

  // ---------------------------------------------------------------- shaders
  const VS_FULL = `#version 300 es
  in vec2 a; out vec2 v; void main(){ v = a; gl_Position = vec4(a, 0., 1.); }`;

  // sky, stars, air and the planet itself (an exact sphere, traced per pixel)
  const FS_EARTH = `#version 300 es
  precision highp float;
  in vec2 v; out vec4 o;
  uniform vec3 uCam, uR, uU, uF, uSun;
  uniform vec2 uTan, uOff;
  uniform mat4 uVP;
  uniform float uT, uWarm, uPix, uSat;
  uniform sampler2D tG, tM, tH;
  uniform vec4 bG, bM, bH;      // lon0, latTop, lonSpan, latSpan
  uniform vec2 okMH;
  const float PI = 3.14159265;
  float hash(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
    float a = hash(vec3(i,1.)), b = hash(vec3(i+vec2(1,0),1.)), c = hash(vec3(i+vec2(0,1),1.)), d = hash(vec3(i+vec2(1,1),1.));
    return mix(mix(a,b,f.x), mix(c,d,f.x), f.y); }
  vec3 stars(vec3 rd){
    vec3 col = vec3(0.);
    for (int k = 0; k < 2; k++) {
      float sc = k == 0 ? 190. : 95.;
      vec3 g = rd * sc, c = floor(g), f = fract(g) - .5;
      float h = hash(c + float(k) * 7.3);
      float on = smoothstep(.988 - float(k) * .006, 1., h);
      float r = length(f + (vec3(hash(c+1.), hash(c+2.), hash(c+3.)) - .5) * .5);
      float tw = .75 + .25 * sin(uT * (1.5 + h * 3.) + h * 90.);
      col += on * smoothstep(.17 + float(k) * .07, 0., r) * tw * mix(vec3(.75,.85,1.), vec3(1.,.9,.75), hash(c + 5.)) * (.55 + float(k) * .5);
    }
    return col;
  }
  vec4 tile2(sampler2D t, vec4 b, vec2 ll, vec2 dx, vec2 dy){
    vec2 uv = vec2((ll.x - b.x) / b.z, (b.y - ll.y) / b.w);
    vec2 e = min(uv, 1. - uv);
    float w = smoothstep(0., .04, min(e.x, e.y));
    if (w <= 0.) return vec4(0.);
    vec2 s = vec2(1. / b.z, 1. / b.w);
    return vec4(textureGrad(t, uv, dx * s, dy * s).rgb, w);
  }
  void main(){
    vec2 n = v - uOff;
    vec3 rd = normalize(uF + n.x * uTan.x * uR + n.y * uTan.y * uU);
    float b = dot(uCam, rd), cc = dot(uCam, uCam);
    float d2 = cc - b * b;                      // squared distance of the ray from the centre
    float d = sqrt(max(d2, 0.));
    vec3 sky = stars(rd);
    // the air outside the limb
    vec3 air = vec3(0.);
    if (b < 0.) {
      vec3 cp = normalize(uCam - rd * b);
      float lit = clamp(dot(cp, uSun) * 1.3 + .55, .04, 1.);
      float h = max(d - 1., 0.);
      air = (vec3(.30, .58, 1.) * exp(-h / .018) * 1.05 + vec3(.20, .40, .95) * exp(-h / .07) * .34) * lit;
    }
    vec3 col = sky + air;
    float depth = 1.;
    float cov = b < 0. ? smoothstep(1. + uPix, 1. - uPix, d) : 0.;
    if (cov > 0.) {
      float disc = max(1. - d2, 0.);
      float t = -b - sqrt(disc);
      vec3 p = normalize(uCam + rd * t);
      float lat = asin(clamp(p.z, -1., 1.)) * 180. / PI;
      float lonA = atan(p.y, p.x) * 180. / PI;                  // -180..180
      float lonB = lonA < 0. ? lonA + 360. : lonA;              // 0..360, no jump over the Pacific
      // slopes taken from whichever longitude has no jump under this pixel
      vec2 dxA = vec2(dFdx(lonA), dFdx(lat)), dyA = vec2(dFdy(lonA), dFdy(lat));
      vec2 dxB = vec2(dFdx(lonB), dFdx(lat)), dyB = vec2(dFdy(lonB), dFdy(lat));
      bool useB = abs(dxB.x) + abs(dyB.x) < abs(dxA.x) + abs(dyA.x);
      vec2 dx = useB ? dxB : dxA, dy = useB ? dyB : dyA;
      vec2 ll = vec2(lonA, lat);
      vec2 ug = vec2((lonA - bG.x) / bG.z, (bG.y - lat) / bG.w);
      vec3 c = textureGrad(tG, ug, dx / vec2(bG.z, bG.w), dy / vec2(bG.z, bG.w)).rgb;
      if (okMH.x > .5) { vec4 m = tile2(tM, bM, ll, dx, dy); c = mix(c, m.rgb, m.a); }
      if (okMH.y > .5) { vec4 h = tile2(tH, bH, ll, dx, dy); c = mix(c, h.rgb, h.a); }
      // grade: a little darker and calmer than the raw picture
      float lum = dot(c, vec3(.3, .59, .11));
      float ocean = smoothstep(.015, .09, c.b - max(c.r, c.g));
      c = mix(vec3(lum), c, .86 * uSat) * .86;
      c = pow(c, vec3(1.06));
      c = mix(c, c * vec3(.55, .78, 1.25), ocean * .55);
      vec3 vd = -rd;
      float day = smoothstep(-.22, .42, dot(p, uSun));
      float diff = mix(.045, 1., day) * (.72 + .28 * clamp(dot(p, uSun), 0., 1.));
      vec3 s = c * diff;
      // sun on the sea
      vec3 hv = normalize(uSun + vd);
      vec3 cb = textureLod(tG, ug, 4.5).rgb; float sea = smoothstep(.01, .06, cb.b - max(cb.r, cb.g));
      s += vec3(1., .9, .74) * pow(max(dot(p, hv), 0.), 60.) * sea * .12 * day;
      // the warm water of the equatorial Pacific
      if (uWarm > 0.) {
        float lo = smoothstep(160., 186., lonB) * (1. - smoothstep(252., 282., lonB));
        float wob = n2(vec2(lonB * .09 + uT * .05, lat * .22)) * 2.4 - 1.2 + sin(lonB * .11 + uT * .3) * .7;
        float band = exp(-pow((lat - wob) / 5.2, 2.)) * lo;
        float core = exp(-pow((lat - wob) / 2.2, 2.)) * lo;
        float flick = .82 + .18 * n2(vec2(lonB * .5 - uT * .35, lat * .9 + uT * .1));
        s += (vec3(1., .33, .08) * band * .80 + vec3(1., .66, .26) * core * .30) * uWarm * flick * (.45 + .55 * day);
      }
      // air in front of the land, thicker toward the limb
      float fr = 1. - max(dot(p, vd), 0.);
      s = mix(s, vec3(.34, .56, 1.) * (.25 + .75 * day), pow(fr, 3.2) * .78);
      s += vec3(.25, .45, .9) * pow(fr, 6.) * .35 * day;
      col = mix(col, s, cov);
      vec4 cl = uVP * vec4(p, 1.);
      depth = cov > .5 ? clamp(cl.z / cl.w * .5 + .5, 0., 1.) : 1.;
    }
    o = vec4(col, 1.);
    gl_FragDepth = depth;
  }`;

  const VS_HEX = `#version 300 es
  precision highp float;
  layout(location=0) in vec3 aP;
  layout(location=1) in vec3 aC;
  layout(location=2) in vec3 aN;
  layout(location=3) in vec4 aM;    // top, edge, order, group
  layout(location=4) in vec4 aV;    // colour and height for layer 0, then for layer 1 (-1 = no value)
  uniform mat4 uVP; uniform vec3 uSun, uCam;
  uniform float uRise, uLayer, uHS, uShrink, uHi, uHiA, uT;
  uniform vec3 uRamp[6];
  out vec3 vCol; out float vEdge, vTop, vSide, vA, vGlow; out vec3 vN, vW;
  vec3 ramp(float t){ float x = clamp(t, 0., 1.) * 5.; float i = min(floor(x), 4.); return mix(uRamp[int(i)], uRamp[int(i) + 1], x - i); }
  void main(){
    float cA = aV.x, hA = aV.y, cB = aV.z, hB = aV.w;
    float nullA = step(cA, -.5), nullB = step(cB, -.5);
    vec3 grey = vec3(.42, .44, .52);
    vec3 colA = mix(ramp(cA), grey, nullA), colB = mix(ramp(cB), grey, nullB);
    vec3 col = mix(colA, colB, uLayer);
    float hN = mix(mix(hA, 0., nullA), mix(hB, 0., nullB), uLayer);
    float heat = mix(max(cA, 0.), max(cB, 0.), uLayer);
    float isNull = mix(nullA, nullB, uLayer);
    // arrival: a wave that leaves Marathwada
    float t = clamp((uRise * 1.3 - aM.z) * 5., 0., 1.);
    float e = 1. - pow(1. - t, 3.);
    e += sin(t * 3.14159) * .12 * (1. - t);
    float grp = aM.w;
    float inHi = uHi < .5 ? 1. : (uHi < 1.5 ? step(.5, grp) : step(1.5, grp));
    float h = (200. + hN * 30000. * (1. - isNull) + 1000. * (1. - isNull)) / 6371008.8 * uHS * e;
    h *= 1. + .16 * inHi * uHiA * step(.5, uHi);
    vec3 q = normalize(mix(aC, aP, uShrink));
    vec3 pos = q * (1. + 0.00003 + aM.x * h);
    vW = pos; vN = aN;
    vTop = aM.x; vEdge = aM.y; vSide = aM.y > 1.5 ? 1. : 0.;
    float flash = (1. - t) * step(.001, t);
    col = mix(col, vec3(1., .86, .6), flash * .38);
    float dimmed = mix(1., mix(.34, 1.12, inHi), uHiA * step(.5, uHi));
    vCol = col * dimmed;
    vGlow = heat * heat * (.5 + .5 * inHi) + flash * .45;
    vA = step(.001, t) * mix(1., .4, isNull);
    gl_Position = uVP * vec4(pos, 1.);
  }`;
  const FS_HEX = `#version 300 es
  precision highp float;
  in vec3 vCol; in float vEdge, vTop, vSide, vA, vGlow; in vec3 vN, vW;
  uniform vec3 uSun, uCam; uniform float uAlpha;
  out vec4 o;
  void main(){
    if (vA < .01) discard;
    vec3 n = normalize(vN), up = normalize(vW);
    vec3 L = normalize(uSun + up * .9);
    float diff = max(dot(n, L), 0.);
    vec3 c = vCol;
    if (vSide > .5) {
      c *= mix(.34, .8, smoothstep(0., 1., vTop)) * (.62 + .5 * diff);
    } else {
      float rim = smoothstep(.80, .985, vEdge);
      c *= (.66 + .24 * diff) * (1. - rim * .34);
      vec3 hv = normalize(L + normalize(uCam - vW));
      c += vec3(1., .96, .9) * pow(max(dot(n, hv), 0.), 28.) * .10;
    }
    c += vCol * vGlow * .07;
    o = vec4(c, vA * uAlpha);
  }`;

  const FS_BRIGHT = `#version 300 es
  precision highp float; in vec2 v; out vec4 o; uniform sampler2D t;
  void main(){ vec3 c = texture(t, v * .5 + .5).rgb; float l = max(c.r, max(c.g, c.b));
    float warm = clamp((c.r - c.b) * 1.6, 0., 1.);
    o = vec4(c * smoothstep(.70, 1.08, l + warm * .10), 1.); }`;
  const FS_BLUR = `#version 300 es
  precision highp float; in vec2 v; out vec4 o; uniform sampler2D t; uniform vec2 dir;
  void main(){ vec2 u = v * .5 + .5; vec3 c = texture(t, u).rgb * .227;
    c += (texture(t, u + dir * 1.385).rgb + texture(t, u - dir * 1.385).rgb) * .316;
    c += (texture(t, u + dir * 3.231).rgb + texture(t, u - dir * 3.231).rgb) * .07;
    o = vec4(c, 1.); }`;
  const FS_OUT = `#version 300 es
  precision highp float; in vec2 v; out vec4 o; uniform sampler2D tS, tB; uniform float uBloom, uDim, uT;
  float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  void main(){ vec2 u = v * .5 + .5; vec3 c = texture(tS, u).rgb + texture(tB, u).rgb * uBloom;
    float vg = smoothstep(1.45, .35, length(v * vec2(1., .82)));
    c *= mix(.52, 1., vg);
    c = c / (1. + max(c - .92, 0.) * .6);
    c += (h(u * vec2(1920., 1080.) + fract(uT) * 60.) - .5) * .022;
    c *= 1. - uDim;
    o = vec4(c, 1.); }`;

  function prog(vs, fs) {
    const p = gl.createProgram();
    [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([k, src]) => {
      const s = gl.createShader(k); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) + '\n' + src.split('\n').slice(0, 6).join('\n'));
      gl.attachShader(p, s);
    });
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const inf = gl.getActiveUniform(p, i), nm = inf.name.replace('[0]', ''); u[nm] = gl.getUniformLocation(p, nm); }
    return { p, u };
  }

  // ---------------------------------------------------------------- pictures of the Earth
  const GIBS = 'https://gibs.earthdata.nasa.gov/wmts/epsg4326/best/BlueMarble_ShadedRelief_Bathymetry/default/500m/';
  function sheet(level, c0, c1, r0, r1) {
    const span = 288 / Math.pow(2, level), c = document.createElement('canvas');
    c.width = (c1 - c0 + 1) * 512; c.height = (r1 - r0 + 1) * 512;
    return { level, c0, c1, r0, r1, cv: c, cx: c.getContext('2d'), box: [-180 + c0 * span, 90 - r0 * span, (c1 - c0 + 1) * span, (r1 - r0 + 1) * span], bad: 0, n: 0 };
  }
  function fill(sh, tick) {
    const jobs = [];
    for (let r = sh.r0; r <= sh.r1; r++) for (let c = sh.c0; c <= sh.c1; c++) {
      jobs.push(new Promise(res => {
        let tries = 0;
        const go = () => {
          const im = new Image(); im.crossOrigin = 'anonymous';
          im.onload = () => { sh.cx.drawImage(im, (c - sh.c0) * 512, (r - sh.r0) * 512); sh.n++; W.okTiles++; tick(); res(); };
          im.onerror = () => { if (++tries < 3) setTimeout(go, 500 * tries); else { sh.bad++; W.badTiles++; tick(); res(); } };
          im.src = GIBS + sh.level + '/' + r + '/' + c + '.jpeg';
        };
        go();
      }));
    }
    return Promise.all(jobs);
  }
  // a plain Earth drawn from coastlines, underneath the NASA picture, so the planet is never missing
  function plainEarth(sh, world) {
    const x = sh.cx, w = sh.cv.width, hgt = sh.cv.height, b = sh.box;
    const g = x.createLinearGradient(0, 0, 0, hgt); g.addColorStop(0, '#0b1f3a'); g.addColorStop(.5, '#0a2a4d'); g.addColorStop(1, '#0b1f3a');
    x.fillStyle = g; x.fillRect(0, 0, w, hgt);
    x.fillStyle = '#3d4a32'; x.strokeStyle = '#55634a'; x.lineWidth = 1.5;
    (world || []).forEach(f => f.r.forEach(r => { x.beginPath(); r.forEach((q, i) => { const px = (q[0] - b[0]) / b[2] * w, py = (b[1] - q[1]) / b[3] * hgt; i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.closePath(); x.fill(); x.stroke(); }));
  }
  function tex(sh, unitN) {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unitN); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, gl.RGB, gl.UNSIGNED_BYTE, sh.cv);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const an = gl.getExtension('EXT_texture_filter_anisotropic');
    if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    sh.cv.width = sh.cv.height = 1;       // the picture now lives on the graphics card
    return t;
  }

  // ---------------------------------------------------------------- hexagons
  function inside(pt, rings) {
    let inn = false;
    for (const r of rings) for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const a = r[i], b = r[j];
      if ((a[1] > pt[1]) !== (b[1] > pt[1]) && pt[0] < (b[0] - a[0]) * (pt[1] - a[1]) / (b[1] - a[1]) + a[0]) inn = !inn;
    }
    return inn;
  }
  function buildHex(data, districts) {
    const rows = data.rows, N = rows.length, VPH = 31, F = 17;
    const buf = new Float32Array(N * VPH * F), idx = new Uint32Array(N * 54);
    const MAR = ['Aurangabad', 'Jalna', 'Bid', 'Latur', 'Osmanabad', 'Nanded', 'Parbhani', 'Hingoli'];
    const marR = [], latR = [];
    (districts || []).forEach(f => { if (MAR.includes(f.p.name)) f.r.forEach(r => marR.push(r)); if (f.p.name === 'Latur') f.r.forEach(r => latR.push(r)); });
    let seed = 41; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
    const COS = Math.cos(19 * D2R);
    let vi = 0, ii = 0; const cen = [];
    const put = (p, c, n, top, edge, ord, grp, v) => { const o = vi * F; buf[o] = p[0]; buf[o + 1] = p[1]; buf[o + 2] = p[2]; buf[o + 3] = c[0]; buf[o + 4] = c[1]; buf[o + 5] = c[2];
      buf[o + 6] = n[0]; buf[o + 7] = n[1]; buf[o + 8] = n[2]; buf[o + 9] = top; buf[o + 10] = edge; buf[o + 11] = ord; buf[o + 12] = grp; buf[o + 13] = v[0]; buf[o + 14] = v[1]; buf[o + 15] = v[2]; buf[o + 16] = v[3]; return vi++; };
    for (let k = 0; k < N; k++) {
      const r = rows[k], spi = r[0] == null ? null : r[0] / 100, lst = r[1] == null ? null : r[1] / 10;
      let cx = 0, cy = 0; const P = [];
      for (let j = 0; j < 6; j++) { const lo = r[2 + j * 2] / 10000, la = r[3 + j * 2] / 10000; cx += lo / 6; cy += la / 6; P.push(unit(lo, la)); }
      const C = unit(cx, cy); cen.push([cx, cy, spi, lst]);
      const sN = spi == null ? -1 : Math.max(0, Math.min(1, (spi + 3) / 6));
      const lN = lst == null ? -1 : Math.max(0, Math.min(1, (lst - 19) / 26));
      // rainfall index: the drier, the redder; height as on the Tāraṇ map. Land temperature: hotter is redder and taller.
      const v = [sN < 0 ? -1 : 1 - sN, sN < 0 ? 0 : sN, lN < 0 ? -1 : lN, lN < 0 ? 0 : lN];
      const ord = Math.min(1, Math.hypot((cx - 76.4) * COS, cy - 18.6) / 5.2) * .9 + rnd() * .1;
      const grp = inside([cx, cy], latR) ? 2 : inside([cx, cy], marR) ? 1 : 0;
      const c0 = put(C, C, C, 1, 0, ord, grp, v);
      for (let j = 0; j < 6; j++) put(P[j], C, C, 1, 1, ord, grp, v);
      for (let j = 0; j < 6; j++) { idx[ii++] = c0; idx[ii++] = c0 + 1 + j; idx[ii++] = c0 + 1 + (j + 1) % 6; }
      for (let j = 0; j < 6; j++) {
        const a = P[j], b = P[(j + 1) % 6];
        let n = norm(cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], C));
        if (dot(n, [a[0] - C[0], a[1] - C[1], a[2] - C[2]]) < 0) n = [-n[0], -n[1], -n[2]];
        const i0 = put(a, C, n, 1, 2, ord, grp, v); put(b, C, n, 1, 2, ord, grp, v); put(b, C, n, 0, 2, ord, grp, v); put(a, C, n, 0, 2, ord, grp, v);
        idx[ii++] = i0; idx[ii++] = i0 + 1; idx[ii++] = i0 + 2; idx[ii++] = i0; idx[ii++] = i0 + 2; idx[ii++] = i0 + 3;
      }
    }
    W.hexCount = N; W.hexCen = cen;
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, buf, gl.STATIC_DRAW);
    const S = F * 4; [[0, 3, 0], [1, 3, 12], [2, 3, 24], [3, 4, 36], [4, 4, 52]].forEach(([l, n, off]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, S, off); });
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    return { vao, n: ii };
  }

  // ---------------------------------------------------------------- set-up
  let P_E, P_H, P_BR, P_BL, P_OUT, quad, hex, fbMS, fbS, fbA, fbB, tS, tA, tB, sheets = {}, BW, BH;
  function target(w, h) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    return [f, t];
  }
  W.init = function (canvas, scale) {
    cv = canvas; PW = Math.round(1920 * (scale || 1)); PH = Math.round(1080 * (scale || 1)); cv.width = PW; cv.height = PH;
    gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    if (!gl) throw new Error('This browser cannot draw the 3D scene (WebGL2 is missing).');
    W.gl = gl;
    P_E = prog(VS_FULL, FS_EARTH); P_H = prog(VS_HEX, FS_HEX);
    P_BR = prog(VS_FULL.replace('v = a;', 'v = a;'), FS_BRIGHT); P_BL = prog(VS_FULL, FS_BLUR); P_OUT = prog(VS_FULL, FS_OUT);
    quad = gl.createVertexArray(); gl.bindVertexArray(quad);
    const qb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    [P_E, P_BR, P_BL, P_OUT].forEach(p => gl.bindAttribLocation(p.p, 0, 'a'));
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
    // multisampled scene, then resolved, then the glow at quarter size
    const smp = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
    fbMS = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbMS);
    const rc = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rc); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, smp, gl.RGBA8, PW, PH);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, rc);
    const rd = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rd); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, smp, gl.DEPTH_COMPONENT24, PW, PH);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rd);
    [fbS, tS] = target(PW, PH); BW = PW >> 2; BH = PH >> 2; [fbA, tA] = target(BW, BH); [fbB, tB] = target(BW, BH);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  };
  // Everything the scene needs arrives here; the promise settles only when all of it is in.
  W.load = function (geo, onTick) {
    const tick = onTick || (() => { });
    sheets.G = sheet(2, 0, 4, 0, 2); sheets.M = sheet(4, 12, 16, 2, 4); sheets.H = sheet(7, 111, 117, 28, 34);
    W.tilesTotal = 15 + 15 + 49;
    plainEarth(sheets.G, geo.world);
    hex = buildHex(geo.hex, geo.districts);
    const all = Promise.all([fill(sheets.G, tick), fill(sheets.M, tick), fill(sheets.H, tick)]);
    const limit = new Promise(r => setTimeout(r, 25000));
    return Promise.race([all, limit]).then(() => {
      W.okM = sheets.M.bad === 0 && sheets.M.n === 15; W.okH = sheets.H.bad === 0 && sheets.H.n === 49;
      W.boxG = sheets.G.box; W.boxM = sheets.M.box; W.boxH = sheets.H.box;
      W.texG = tex(sheets.G, 0); W.texM = tex(sheets.M, 1); W.texH = tex(sheets.H, 2);
      W.ready = true;
    });
  };

  // ---------------------------------------------------------------- camera
  const C = W.c = {};
  function camera() {
    const k = W.cam, T = unit(k.lon, k.lat), a = k.lon * D2R, b = k.lat * D2R;
    const E = [-Math.sin(a), Math.cos(a), 0], Nn = [-Math.sin(b) * Math.cos(a), -Math.sin(b) * Math.sin(a), Math.cos(b)];
    const br = k.bearing * D2R, pt = k.pitch * D2R, dist = Math.exp(k.la);
    const Hd = norm(add([Nn[0] * Math.cos(br), Nn[1] * Math.cos(br), Nn[2] * Math.cos(br)], E, Math.sin(br)));
    const back = add([T[0] * Math.cos(pt), T[1] * Math.cos(pt), T[2] * Math.cos(pt)], Hd, -Math.sin(pt));
    const eye = add(T, back, dist);
    const f = norm([T[0] - eye[0], T[1] - eye[1], T[2] - eye[2]]);
    let up = norm(add([Hd[0] * Math.cos(pt), Hd[1] * Math.cos(pt), Hd[2] * Math.cos(pt)], T, Math.sin(pt)));
    const r = norm(cross(f, up)); up = cross(r, f);
    const alt = Math.hypot(eye[0], eye[1], eye[2]) - 1;
    const near = Math.max(1e-4, Math.min(dist, alt) * .25), far = Math.sqrt(Math.max((1 + alt) * (1 + alt) - 1, 0)) + .6 + dist;
    const fl = 1 / TANH, asp = PW / PH;
    const Pm = [fl / asp, 0, 0, 0, 0, fl, 0, 0, -k.ox, -k.oy, (far + near) / (near - far), -1, 0, 0, 2 * far * near / (near - far), 0];
    const V = [r[0], up[0], -f[0], 0, r[1], up[1], -f[1], 0, r[2], up[2], -f[2], 0, -dot(r, eye), -dot(up, eye), dot(f, eye), 1];
    const VP = new Float32Array(16);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let m = 0; m < 4; m++) s += Pm[m * 4 + j] * V[i * 4 + m]; VP[i * 4 + j] = s; }
    C.eye = eye; C.f = f; C.r = r; C.up = up; C.VP = VP; C.T = T; C.dist = dist; C.alt = alt;
    const sl = (k.lon + W.p.sunLon) * D2R, sb = Math.max(-60, Math.min(60, k.lat * .5 + W.p.sunLat)) * D2R;
    C.sun = [Math.cos(sb) * Math.cos(sl), Math.cos(sb) * Math.sin(sl), Math.sin(sb)];
  }
  // where a place lands on the 1920 x 1080 stage; third value says whether it can be seen
  W.project = function (lon, lat, hMetres) {
    const u = unit(lon, lat), s = 1 + (hMetres || 0) / 6371008.8, p = [u[0] * s, u[1] * s, u[2] * s], m = C.VP;
    if (!m) return [0, 0, false];
    const x = m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], y = m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15];
    const vis = w > 0 && dot(u, C.eye) > 1.0005;
    return [(x / w * .5 + .5) * 1920, (1 - (y / w * .5 + .5)) * 1080, vis];
  };

  const RAMP = new Float32Array([12, 74, 96, 0, 163, 173, 94, 200, 190, 242, 209, 107, 240, 140, 60, 214, 48, 49].map(x => x / 255));
  function full(p) { gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  W.draw = function (t) {
    if (!W.ready) return;
    W.t = t; camera();
    const p = W.p;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbMS); gl.viewport(0, 0, PW, PH);
    gl.clearColor(0, 0, 0, 1); gl.clearDepth(1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE);
    // the planet
    let u = P_E.u; gl.useProgram(P_E.p);
    gl.uniform3fv(u.uCam, C.eye); gl.uniform3fv(u.uR, C.r); gl.uniform3fv(u.uU, C.up); gl.uniform3fv(u.uF, C.f); gl.uniform3fv(u.uSun, C.sun);
    gl.uniform2f(u.uTan, TANH * PW / PH, TANH); gl.uniform2f(u.uOff, W.cam.ox, W.cam.oy);
    gl.uniformMatrix4fv(u.uVP, false, C.VP); gl.uniform1f(u.uT, t); gl.uniform1f(u.uWarm, p.warm); gl.uniform1f(u.uSat, p.sat);
    gl.uniform1f(u.uPix, 2 * TANH / PH * Math.sqrt(Math.max(dot(C.eye, C.eye) - 1, 1e-6)) * 1.2);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, W.texG); gl.uniform1i(u.tG, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, W.texM); gl.uniform1i(u.tM, 1);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, W.texH); gl.uniform1i(u.tH, 2);
    gl.uniform4fv(u.bG, W.boxG); gl.uniform4fv(u.bM, W.boxM); gl.uniform4fv(u.bH, W.boxH); gl.uniform2f(u.okMH, W.okM ? 1 : 0, W.okH ? 1 : 0);
    full();
    // the hexagon columns
    if (p.rise > 0 && p.hexA > 0.003) {
      u = P_H.u; gl.useProgram(P_H.p);
      if (p.hexA < .995) { gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); }
      gl.uniformMatrix4fv(u.uVP, false, C.VP); gl.uniform3fv(u.uSun, C.sun); gl.uniform3fv(u.uCam, C.eye);
      gl.uniform1f(u.uRise, p.rise); gl.uniform1f(u.uLayer, p.layer); gl.uniform1f(u.uHS, p.hscale); gl.uniform1f(u.uShrink, .93);
      gl.uniform1f(u.uHi, p.hi); gl.uniform1f(u.uHiA, p.hiA); gl.uniform1f(u.uT, t); gl.uniform1f(u.uAlpha, p.hexA);
      gl.uniform3fv(u.uRamp, RAMP);
      gl.bindVertexArray(hex.vao); gl.drawElements(gl.TRIANGLES, hex.n, gl.UNSIGNED_INT, 0);
      gl.disable(gl.BLEND);
    }
    // resolve, glow, and out
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fbMS); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, fbS);
    gl.blitFramebuffer(0, 0, PW, PH, 0, 0, PW, PH, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.disable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbA); gl.viewport(0, 0, BW, BH); gl.useProgram(P_BR.p);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tS); gl.uniform1i(P_BR.u.t, 0); full();
    gl.useProgram(P_BL.p); gl.uniform1i(P_BL.u.t, 0);
    for (let i = 0; i < 3; i++) {
      const s = 1 + i * 1.1;
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbB); gl.bindTexture(gl.TEXTURE_2D, tA); gl.uniform2f(P_BL.u.dir, s / BW, 0); full();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbA); gl.bindTexture(gl.TEXTURE_2D, tB); gl.uniform2f(P_BL.u.dir, 0, s / BH); full();
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, PW, PH); gl.useProgram(P_OUT.p);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tS); gl.uniform1i(P_OUT.u.tS, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tA); gl.uniform1i(P_OUT.u.tB, 1);
    gl.uniform1f(P_OUT.u.uBloom, p.bloom); gl.uniform1f(P_OUT.u.uDim, p.dim); gl.uniform1f(P_OUT.u.uT, t);
    full();
  };
})();
