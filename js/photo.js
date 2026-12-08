// Photo layer: real photographs with a camera (pan, zoom), cross-dissolve, split frame,
// light wind movement, heat shimmer, dusk and warm/cool tint. One WebGL quad.
(function () {
  const HS = window.HS;
  const P = HS.photo = {
    s: null, tex: {}, gl: null,
    fresh() {
      return {
        a: 0, m: 0,                       // layer alpha, mix A->B
        an: null, ax: .5, ay: .5, az: 1,  // slot A: image name, centre, zoom
        bn: null, bx: .5, by: .5, bz: 1,  // slot B
        sway: 0, shim: 0, dusk: 0, dim: 0, split: 0, ta: 0, tb: 0, sat: 1, blur: 0
      };
    }
  };
  P.s = P.fresh();

  const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  const FS = `precision highp float;
varying vec2 v;
uniform sampler2D A,B;
uniform vec4 va,vb;      // centre.xy, zoom, aspect(img w/h)
uniform float m,t,sway,shim,dusk,dim,split,ta,tb,sat,alpha,hasA,hasB;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec2 uvFor(vec4 c, vec2 q){
  float sa=1920./1080.;
  vec2 sc = c.w>sa ? vec2(sa/c.w,1.) : vec2(1.,c.w/sa);   // cover fit
  vec2 d=(q-.5)*sc/c.z;
  return c.xy+vec2(d.x,-d.y);
}
vec3 samp(sampler2D s, vec4 c, vec2 q, float tint){
  vec2 uv=uvFor(c,q);
  // light wind: slow, small, stronger where the picture has fine detail
  float w=sway*(0.6+0.4*n(uv*3.+t*.05));
  uv+=w*0.0035*vec2(sin(t*.9+uv.y*11.+2.*n(uv*4.+t*.2)),0.6*cos(t*.7+uv.x*9.));
  // heat shimmer: fine horizontal ripple
  uv.x+=shim*0.0016*sin(uv.y*260.+t*5.)*n(vec2(uv.x*6.,t*.8));
  vec3 col=texture2D(s,clamp(uv,0.001,0.999)).rgb;
  if(tint>0.) col=mix(col,col*vec3(1.22,0.93,0.72)+vec3(.06,.01,0.),tint);
  if(tint<0.) col=mix(col,col*vec3(0.80,0.98,1.16),-tint);
  return col;
}
void main(){
  float mm=m;
  if(split>0.){
    float edge=smoothstep(.499,.501,v.x);
    mm=mix(m,edge,split);
  }
  vec3 a=hasA>0.5?samp(A,va,v,ta):vec3(0.03);
  vec3 b=hasB>0.5?samp(B,vb,v,tb):vec3(0.03);
  vec3 col=mix(a,b,mm);
  float g=dot(col,vec3(.299,.587,.114));
  col=mix(vec3(g),col,sat);
  col=mix(col,vec3(g)*vec3(.34,.42,.62)*.55+col*.16,dusk);
  col*=1.-dim;
  // gentle vignette
  vec2 q=v-.5; col*=1.-.42*dot(q,q)*1.6;
  if(split>0.){ float d=abs(v.x-.5); col=mix(col,vec3(0.02),split*smoothstep(.0022,.0008,d)); }
  gl_FragColor=vec4(col*alpha,alpha);
}`;

  P.init = function () {
    const cv = HS.$('#photo');
    const gl = P.gl = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false });
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; };
    const pr = P.pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    gl.useProgram(pr);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    P.u = {};
    ['A', 'B', 'va', 'vb', 'm', 't', 'sway', 'shim', 'dusk', 'dim', 'split', 'ta', 'tb', 'sat', 'alpha', 'hasA', 'hasB'].forEach(k => P.u[k] = gl.getUniformLocation(pr, k));
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  };
  P.addTexture = function (name, im) {
    const gl = P.gl, t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    P.tex[name] = { t, w: im.width, h: im.height };
  };

  // Show a picture. Cross-dissolves from whatever is showing. view = {x,y,z}
  P.to = function (name, view, dur, ease) {
    const s = P.s; view = view || {};
    const x = view.x == null ? .5 : view.x, y = view.y == null ? .5 : view.y, z = view.z == null ? 1 : view.z;
    const useB = s.m < 0.5;
    if (useB) { s.bn = name; s.bx = x; s.by = y; s.bz = z; HS.tw(s, { m: 1 }, dur, ease || 'io2'); }
    else { s.an = name; s.ax = x; s.ay = y; s.az = z; HS.tw(s, { m: 0 }, dur, ease || 'io2'); }
  };
  // Move the camera on the picture that is showing (or arriving).
  P.cam = function (view, dur, ease, delay) {
    const s = P.s, b = s.m >= 0.5 || HS.tweens.some(w => w.o === s && w.to.m === 1);
    const o = {};
    if (view.x != null) o[b ? 'bx' : 'ax'] = view.x;
    if (view.y != null) o[b ? 'by' : 'ay'] = view.y;
    if (view.z != null) o[b ? 'bz' : 'az'] = view.z;
    HS.tw(s, o, dur, ease, delay);
  };
  // Put pictures directly in the two slots (for the split frame).
  P.slots = function (a, va, b, vb) {
    const s = P.s;
    if (a) { s.an = a; s.ax = va.x == null ? .5 : va.x; s.ay = va.y == null ? .5 : va.y; s.az = va.z || 1; }
    if (b) { s.bn = b; s.bx = vb.x == null ? .5 : vb.x; s.by = vb.y == null ? .5 : vb.y; s.bz = vb.z || 1; }
  };

  P.draw = function () {
    const gl = P.gl, s = P.s, u = P.u, cv = gl.canvas;
    cv.style.opacity = s.a <= 0.001 ? 0 : 1;
    if (s.a <= 0.001) return;
    gl.viewport(0, 0, cv.width, cv.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    const A = P.tex[s.an], B = P.tex[s.bn];
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, A ? A.t : null); gl.uniform1i(u.A, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, B ? B.t : null); gl.uniform1i(u.B, 1);
    gl.uniform4f(u.va, s.ax, s.ay, s.az, A ? A.w / A.h : 1.78);
    gl.uniform4f(u.vb, s.bx, s.by, s.bz, B ? B.w / B.h : 1.78);
    gl.uniform1f(u.hasA, A ? 1 : 0); gl.uniform1f(u.hasB, B ? 1 : 0);
    gl.uniform1f(u.m, s.m); gl.uniform1f(u.t, HS.t); gl.uniform1f(u.sway, s.sway); gl.uniform1f(u.shim, s.shim);
    gl.uniform1f(u.dusk, s.dusk); gl.uniform1f(u.dim, s.dim); gl.uniform1f(u.split, s.split);
    gl.uniform1f(u.ta, s.ta); gl.uniform1f(u.tb, s.tb); gl.uniform1f(u.sat, s.sat); gl.uniform1f(u.alpha, s.a);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  // Where a point of the picture (image uv 0..1) sits on the stage, for overlays.
  P.project = function (slot, u, v) {
    const s = P.s, T = P.tex[slot === 'B' ? s.bn : s.an]; if (!T) return [0, 0];
    const cx = slot === 'B' ? s.bx : s.ax, cy = slot === 'B' ? s.by : s.ay, z = slot === 'B' ? s.bz : s.az;
    const ar = T.w / T.h, sa = 1920 / 1080;
    const sx = ar > sa ? sa / ar : 1, sy = ar > sa ? 1 : ar / sa;
    return [((u - cx) * z / sx + .5) * 1920, (.5 + (v - cy) * z / sy) * 1080];
  };
  P.unproject = function (slot, px, py) {
    const s = P.s, T = P.tex[slot === 'B' ? s.bn : s.an]; if (!T) return [0.5, 0.5];
    const cx = slot === 'B' ? s.bx : s.ax, cy = slot === 'B' ? s.by : s.ay, z = slot === 'B' ? s.bz : s.az;
    const ar = T.w / T.h, sa = 1920 / 1080;
    const sx = ar > sa ? sa / ar : 1, sy = ar > sa ? 1 : ar / sa;
    return [cx + (px / 1920 - .5) * sx / z, cy + (py / 1080 - .5) * sy / z];
  };
})();
