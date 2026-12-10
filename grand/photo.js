// Living photographs: a slow camera, light wind in the crop, heat shimmer, shafts of light, grain.
// Two slots so one picture dissolves into the next. The picture can sit in a panel or fill the screen.
(function () {
  'use strict';
  const G = window.G;
  const P = G.photo = { tex: {}, gl: null,
    s: { a: 0, m: 0, an: null, bn: null, ax: .5, ay: .5, az: 1, bx: .5, by: .5, bz: 1, ta: 0, tb: 0, sway: .6, shim: 0, dim: 0, sat: 1, warm: 0, rays: 0, x0: 0, y0: 0, x1: 1, y1: 1, drift: 1 },
    bornA: 0, bornB: 0 };
  const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  const FS = `precision highp float;
varying vec2 v;
uniform sampler2D A,B;
uniform vec4 va,vb,rect;
uniform vec2 age;
uniform float m,t,sway,shim,dim,sat,warm,rays,alpha,hasA,hasB,drift;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return .5*n(p)+.25*n(p*2.03)+.125*n(p*4.01);}
vec3 samp(sampler2D s, vec4 c, vec2 q, float a){
  float sa=1920.*(rect.z-rect.x)/(1080.*(rect.w-rect.y));
  vec2 sc = c.w>sa ? vec2(sa/c.w,1.) : vec2(1.,c.w/sa);
  float z=c.z*(1.+.07*drift*(1.-exp(-a/9.)));
  vec2 uv=c.xy+vec2(q.x-.5,.5-q.y)*sc/z+drift*.006*vec2(sin(a*.11),cos(a*.09));
  float w=sway*(.5+.5*n(uv*3.+t*.05));
  uv+=w*.0032*vec2(sin(t*.9+uv.y*11.+2.*n(uv*4.+t*.2)),.6*cos(t*.7+uv.x*9.));
  uv.x+=shim*.0018*sin(uv.y*240.+t*5.)*n(vec2(uv.x*6.,t*.8));
  return texture2D(s,clamp(vec2(uv.x,1.-uv.y),.001,.999)).rgb;
}
void main(){
  vec2 q=(v-rect.xy)/(rect.zw-rect.xy);
  vec2 e=min(q,1.-q)*vec2(rect.z-rect.x,rect.w-rect.y)*vec2(1920.,1080.);
  float inside=smoothstep(0.,1.5,min(e.x,e.y));
  if(inside<=0.){gl_FragColor=vec4(0.);return;}
  float wipe=smoothstep(m*1.5-.5,m*1.5,.5*fbm(q*3.)+.5*q.x*.6+.2);
  vec3 a=hasA>.5?samp(A,va,q,age.x):vec3(.02), b=hasB>.5?samp(B,vb,q,age.y):vec3(.02);
  vec3 col=mix(b,a,m<=0.?1.:m>=1.?0.:wipe);
  float g=dot(col,vec3(.299,.587,.114));
  col=mix(vec3(g),col,sat);
  col=mix(col,col*vec3(1.22,.93,.72)+vec3(.06,.01,0.),max(warm,0.));
  col=mix(col,col*vec3(.80,.98,1.16),max(-warm,0.));
  // shafts of light falling from the upper left
  vec2 d=q-vec2(.18,1.25); float ang=atan(d.x,-d.y);
  float shaft=pow(.5+.5*sin(ang*26.+n(vec2(ang*7.,t*.12))*5.+t*.06),3.)*smoothstep(1.5,.25,length(d));
  col+=vec3(1.,.9,.66)*shaft*rays*.3;
  col*=1.-dim;
  vec2 c2=q-.5; col*=1.-.5*dot(c2,c2);
  col+=(h(v*vec2(1920.,1080.)+fract(t)*91.)-.5)*.022;
  gl_FragColor=vec4(col*alpha*inside,alpha*inside);
}`;
  P.init = function (cv, scale) {
    cv.width = Math.round(1920 * scale); cv.height = Math.round(1080 * scale);
    const gl = P.gl = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false });
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    P.u = {}; ['A', 'B', 'va', 'vb', 'rect', 'age', 'm', 't', 'sway', 'shim', 'dim', 'sat', 'warm', 'rays', 'alpha', 'hasA', 'hasB', 'drift'].forEach(k => P.u[k] = gl.getUniformLocation(pr, k));
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  };
  P.add = function (name, im) {
    const gl = P.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    P.tex[name] = { t, w: im.naturalWidth || im.width, h: im.naturalHeight || im.height };
  };
  // show a picture: {n: name, x, y, z}; dissolves from whatever is there
  P.show = function (o, dur) {
    const s = P.s, cur = s.m < .5 ? s.an : s.bn, x = o.x == null ? .5 : o.x, y = o.y == null ? .5 : o.y, z = o.z || 1;
    if (cur === o.n && s.a > .01) { G.tw(s, s.m < .5 ? { ax: x, ay: y, az: z } : { bx: x, by: y, bz: z }, dur * 1.6, 'io'); }
    else if (s.a < .01) { s.an = o.n; s.ax = x; s.ay = y; s.az = z; s.m = 0; P.bornA = G.t; G.tweens = G.tweens.filter(w => w.o !== s || !('m' in w.to)); }
    else if (s.m < .5) { s.bn = o.n; s.bx = x; s.by = y; s.bz = z; P.bornB = G.t; G.tw(s, { m: 1 }, dur * 1.3, 'io2'); }
    else { s.an = o.n; s.ax = x; s.ay = y; s.az = z; P.bornA = G.t; G.tw(s, { m: 0 }, dur * 1.3, 'io2'); }
    G.tw(s, { a: 1 }, dur, 'io2');
  };
  P.draw = function (t) {
    const gl = P.gl, s = P.s, u = P.u, cv = gl.canvas;
    if (s.a <= .002) { if (cv.style.opacity !== '0') cv.style.opacity = '0'; return; }
    cv.style.opacity = '1';
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    const A = P.tex[s.an], B = P.tex[s.bn];
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, A ? A.t : null); gl.uniform1i(u.A, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, B ? B.t : null); gl.uniform1i(u.B, 1);
    gl.uniform4f(u.va, s.ax, s.ay, s.az, A ? A.w / A.h : 1.78); gl.uniform4f(u.vb, s.bx, s.by, s.bz, B ? B.w / B.h : 1.78);
    gl.uniform4f(u.rect, s.x0, 1 - s.y1, s.x1, 1 - s.y0); gl.uniform2f(u.age, t - P.bornA, t - P.bornB);
    gl.uniform1f(u.hasA, A ? 1 : 0); gl.uniform1f(u.hasB, B ? 1 : 0);
    ['m', 'sway', 'shim', 'dim', 'sat', 'warm', 'rays', 'drift'].forEach(k => gl.uniform1f(u[k], s[k])); gl.uniform1f(u.t, t % 1000); gl.uniform1f(u.alpha, s.a);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
})();
