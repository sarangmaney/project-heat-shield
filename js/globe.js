// Globe layer: the Earth as a lit sphere, drawn per pixel. Uses assets/img/earth.jpg
// (an equirectangular photograph of the Earth) when it exists; otherwise a map drawn
// from Natural Earth coastlines.
(function () {
  const HS = window.HS;
  const G = HS.globe = {
    s: null,
    fresh() { return { a: 0, lon: -150, lat: 4, r: 400, cx: 960, cy: 540, warm: 0, india: 0, spin: 1 }; }
  };
  G.s = G.fresh();

  const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}';
  const FS = `precision highp float;
varying vec2 v;
uniform sampler2D T;
uniform vec2 c; uniform float r,lon0,lat0,t,warm,alpha,photo,india;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p*=2.03;a*=.5;}return s;}
void main(){
  vec2 px=(v*.5+.5)*vec2(1920.,1080.);
  vec2 d=(px-c)/r; d.y=d.y;
  float rr=dot(d,d);
  vec3 col=vec3(0.);
  float a=0.;
  if(rr<1.){
    float z=sqrt(1.-rr);
    // view space -> rotate by lat0 (x axis) then lon0 (y axis)
    vec3 p=vec3(d.x,d.y,z);
    float cl=cos(lat0),sl=sin(lat0);
    p=vec3(p.x, p.y*cl+p.z*sl, -p.y*sl+p.z*cl);
    float lat=asin(clamp(p.y,-1.,1.));
    float lon=atan(p.x,p.z)+lon0;
    vec2 uv=vec2(fract(lon/6.2831853+.5),.5-lat/3.14159265);
    vec4 tx=texture2D(T,uv);
    vec3 base=tx.rgb;
    if(photo<.5){
      // drawn map: tx.a marks land. Give land and sea some natural variation.
      float land=tx.r;
      float e=fbm(uv*vec2(48.,24.));
      float dry=smoothstep(.2,.55,fbm(uv*vec2(9.,5.)+3.1))*smoothstep(.62,.25,abs(lat)*1.2)*.9;
      vec3 veg=mix(vec3(.10,.19,.09),vec3(.19,.27,.12),e);
      vec3 sand=mix(vec3(.42,.34,.21),vec3(.55,.46,.30),e);
      vec3 lc=mix(veg,sand,dry);
      lc=mix(lc,vec3(.86,.88,.90),smoothstep(1.12,1.3,abs(lat)));
      vec3 sea=mix(vec3(.012,.055,.13),vec3(.02,.10,.21),smoothstep(-.2,1.,z)+.25*fbm(uv*vec2(20.,10.)));
      base=mix(sea,lc,smoothstep(.35,.65,land));
    }
    // warm water along the equatorial Pacific (shape is illustrative; the number is measured)
    float lo=mod(degrees(lon)+540.,360.)-180.;
    float band=smoothstep(-200.,-165.,lo>60.?lo-360.:lo)*(1.-smoothstep(-95.,-78.,lo>60.?lo-360.:lo));
    float la=degrees(lat);
    float w=band*exp(-la*la/(2.*7.5*7.5))*(.75+.25*fbm(uv*vec2(60.,30.)+vec2(t*.01,0.)));
    float pulse=.82+.18*sin(t*.7);
    float seaMask=photo<.5?1.-smoothstep(.35,.65,tx.r):1.;
    base+=warm*w*pulse*seaMask*vec3(1.05,.34,.05);
    base+=warm*band*exp(-la*la/(2.*16.*16.))*.16*seaMask*vec3(1.,.5,.1);
    // thin drifting cloud
    float cl2=smoothstep(.52,.78,fbm(uv*vec2(14.,8.)+vec2(t*.004,0.)+fbm(uv*vec2(5.,3.))));
    base=mix(base,vec3(.92,.94,.96),cl2*.32*(1.-india*.6));
    // light
    vec3 L=normalize(vec3(-.35,.35,.87));
    float dif=clamp(dot(vec3(d.x,d.y,z),L),0.,1.);
    col=base*(.28+.92*dif);
    float rim=pow(1.-z,2.6);
    col+=vec3(.25,.5,.95)*rim*.55;
    a=1.;
  } else {
    float o=sqrt(rr);
    float glow=exp(-(o-1.)*26.)*.55;
    col=vec3(.25,.5,.95)*glow; a=glow;
  }
  // stars
  if(rr>=1.){ float s=step(.9985,h(floor(px/2.)))*h(floor(px/2.)+7.)*.7; col+=vec3(s)*(1.-a); a=max(a,s); }
  gl_FragColor=vec4(col*alpha,alpha*max(a,rr<1.?1.:0.));
}`;

  G.init = function () {
    const cv = HS.$('#globe');
    const gl = G.gl = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true });
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    G.u = {};
    ['T', 'c', 'r', 'lon0', 'lat0', 't', 'warm', 'alpha', 'photo', 'india'].forEach(k => G.u[k] = gl.getUniformLocation(pr, k));

    // texture: a photograph if supplied, else land drawn from coastlines
    let src, photo = 0;
    if (HS.img.earth) { src = HS.img.earth; photo = 1; }
    else {
      const c = document.createElement('canvas'); c.width = 4096; c.height = 2048;
      const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 4096, 2048); x.fillStyle = '#fff';
      (HS.geo.world || []).forEach(f => f.r.forEach(ring => {
        x.beginPath();
        ring.forEach((p, i) => { const X = (p[0] + 180) / 360 * 4096, Y = (90 - p[1]) / 180 * 2048; i ? x.lineTo(X, Y) : x.moveTo(X, Y); });
        x.closePath(); x.fill();
      }));
      src = c;
    }
    G.photo = photo;
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  };

  G.draw = function () {
    const gl = G.gl, s = G.s, u = G.u, cv = gl.canvas;
    cv.style.opacity = s.a <= 0.001 ? 0 : 1;
    if (s.a <= 0.001) return;
    gl.viewport(0, 0, cv.width, cv.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    const drift = s.spin * HS.t * 0.08;           // the Earth turns very slowly while the screen waits
    gl.uniform1i(u.T, 0);
    gl.uniform2f(u.c, s.cx, 1080 - s.cy);
    gl.uniform1f(u.r, s.r);
    gl.uniform1f(u.lon0, (s.lon + drift) * Math.PI / 180);
    gl.uniform1f(u.lat0, s.lat * Math.PI / 180);
    gl.uniform1f(u.t, HS.t); gl.uniform1f(u.warm, s.warm); gl.uniform1f(u.alpha, s.a);
    gl.uniform1f(u.photo, G.photo); gl.uniform1f(u.india, s.india);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  // Screen position of a place on the globe (null when it is on the far side).
  G.project = function (lon, lat) {
    const s = G.s, d2r = Math.PI / 180;
    const l = (lon - s.lon - s.spin * HS.t * 0.08) * d2r, p = lat * d2r, p0 = s.lat * d2r;
    let x = Math.cos(p) * Math.sin(l), y = Math.sin(p), z = Math.cos(p) * Math.cos(l);
    const y2 = y * Math.cos(p0) - z * Math.sin(p0), z2 = y * Math.sin(p0) + z * Math.cos(p0);
    if (z2 < 0.05) return null;
    return [s.cx + x * s.r, s.cy - y2 * s.r, z2];
  };
})();
