/* ===== Custom WebGL1 renderer (no external libs → works offline) ===== */
let gl, cv, PM = {}, PS = {}, PF = {}, PRIM = {}, TEXW = null, curMesh = null;
const R = { sc: 1, w: 1, h: 1, asp: 1, fov: 1.05, drawDist: 420, shadows: 1, rain: 300, q: 1 };
const Q_PRESET = [
  { name: 'Low', sc: 0.6, dist: 260, shadows: 0, rain: 150, ped: 10, traf: 5, fps: 30 },
  { name: 'Medium', sc: 0.8, dist: 420, shadows: 1, rain: 300, ped: 22, traf: 10, fps: 60 },
  { name: 'High', sc: 1.0, dist: 650, shadows: 2, rain: 700, ped: 36, traf: 16, fps: 60 }
];
const VS_MAIN = `attribute vec3 aPos;attribute vec3 aNor;attribute vec4 aCol;attribute vec2 aUV;
uniform mat4 uVP;uniform mat4 uM;varying vec3 vN;varying vec3 vP;varying vec4 vC;varying vec2 vUV;
void main(){vec4 w=uM*vec4(aPos,1.0);vP=w.xyz;vN=mat3(uM)*aNor;vC=aCol;vUV=aUV;gl_Position=uVP*w;}`;
const FS_MAIN = `precision mediump float;varying vec3 vN;varying vec3 vP;varying vec4 vC;varying vec2 vUV;
uniform vec3 uTint,uCam,uSunDir,uSunCol,uSky,uGnd,uFogCol;
uniform float uSpec,uMetal,uEmis,uAlpha,uUseTex,uAO,uShadow,uFog,uNight,uWet,uFlash;uniform sampler2D uTex;
void main(){
 if(uShadow>0.0){gl_FragColor=vec4(0.0,0.0,0.03,uShadow);return;}
 vec3 N=normalize(vN),V=normalize(uCam-vP);vec3 base=vC.rgb*uTint;float win=0.0,wl=0.0;
 if(uUseTex>0.5){vec4 t=texture2D(uTex,vUV);base=mix(base,t.rgb,t.a);win=t.a;wl=t.a*step(0.62,t.r);}
 float up=step(0.9,N.y);base*=1.0-0.35*uWet*up;
 float ndl=max(dot(N,uSunDir),0.0);vec3 hemi=mix(uGnd,uSky,N.y*0.5+0.5);
 float ao=1.0;if(uAO>0.5&&abs(N.y)<0.5)ao=0.55+0.45*smoothstep(0.0,14.0,vP.y);
 vec3 c=base*(hemi*ao+uSunCol*ndl+vec3(uFlash));
 vec3 H=normalize(uSunDir+V);
 float sp=(uSpec+win*0.9+uWet*up*0.6)*pow(max(dot(N,H),0.0),mix(40.0,120.0,win));c+=uSunCol*sp;
 float fr=pow(1.0-max(dot(N,V),0.0),3.0);c+=uSky*fr*(uMetal+win*0.5+uWet*up*0.5);
 c+=base*uEmis*(0.35+uNight);
 float em=min(vC.a,1.0)*uNight+max(vC.a-1.0,0.0);c+=vC.rgb*em*1.6;
 c+=vec3(1.0,0.85,0.55)*wl*uNight*0.9;
 c=1.0-exp(-c*1.3);float d=length(uCam-vP);float f=1.0-exp(-d*d*uFog*uFog);c=mix(c,uFogCol,clamp(f,0.0,1.0));
 gl_FragColor=vec4(c,uAlpha);}`;
const VS_SKY = `attribute vec3 aPos;uniform mat4 uVP;varying vec3 vD;void main(){vD=aPos;gl_Position=uVP*vec4(aPos,1.0);}`;
const FS_SKY = `precision mediump float;varying vec3 vD;uniform vec3 uZen,uHor,uSunDir,uSunCol,uCloudCol;uniform float uNight,uTime,uCloud;
float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h21(i),h21(i+vec2(1.0,0.0)),f.x),mix(h21(i+vec2(0.0,1.0)),h21(i+vec2(1.0,1.0)),f.x),f.y);}
void main(){vec3 d=normalize(vD);float h=max(d.y,0.0);vec3 col=mix(uHor,uZen,pow(h,0.45));
 if(d.y<0.0)col=uHor*(1.0-clamp(-d.y*3.0,0.0,0.35));
 float s=max(dot(d,uSunDir),0.0);col+=uSunCol*(pow(s,600.0)*4.0+pow(s,10.0)*0.22);
 float m=max(dot(d,-uSunDir),0.0);col+=vec3(0.8,0.85,1.0)*pow(m,700.0)*3.0*uNight;
 if(uNight>0.02&&d.y>0.0){vec2 sp=d.xz/(d.y+0.3)*55.0;float st=h21(floor(sp));float sz=smoothstep(0.16,0.0,length(fract(sp)-0.5));col+=vec3(step(0.985,st)*sz*uNight*(0.5+0.5*h21(floor(sp)+3.1)));}
 if(d.y>0.02){vec2 p=d.xz/(d.y+0.12)*1.6+vec2(uTime*0.012,0.0);float n=vn(p)*0.6+vn(p*2.1)*0.3+vn(p*4.3)*0.1;
  float cl=smoothstep(1.0-uCloud,1.0-uCloud+0.25,n)*smoothstep(0.02,0.2,d.y);col=mix(col,uCloudCol,cl*0.85);}
 gl_FragColor=vec4(col,1.0);}`;
const VS_FLAT = `attribute vec3 aPos;uniform mat4 uVP;void main(){gl_Position=uVP*vec4(aPos,1.0);}`;
const FS_FLAT = `precision mediump float;uniform vec4 uCol;void main(){gl_FragColor=uCol;}`;

function mkShader(t, s) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error('Shader: ' + gl.getShaderInfoLog(o)); return o; }
function mkProg(vs, fs, unis) {
  const p = gl.createProgram(); gl.attachShader(p, mkShader(gl.VERTEX_SHADER, vs)); gl.attachShader(p, mkShader(gl.FRAGMENT_SHADER, fs));
  ['aPos', 'aNor', 'aCol', 'aUV'].forEach((a, i) => gl.bindAttribLocation(p, i, a)); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('Link: ' + gl.getProgramInfoLog(p));
  const u = { p }; unis.forEach(n => u[n] = gl.getUniformLocation(p, n)); return u;
}

/* Mesh builder: pos3 nor3 col4(rgb+emissive) uv2 */
class MB {
  constructor() { this.p = []; this.i = []; this.v = 0; }
  vert(x, y, z, nx, ny, nz, r, g, b, e, u, v) { this.p.push(x, y, z, nx, ny, nz, r, g, b, e, u, v); return this.v++; }
  quad(a, b, c, d) { this.i.push(a, b, c, a, c, d); }
  /* axis-aligned box. tex=true → windows UV from world coords */
  box(cx, cy, cz, sx, sy, sz, r, g, b, e = 0, tex = true) {
    const hx = sx / 2, hy = sy / 2, hz = sz / 2, WU = 32, WV = 28.8;
    const F = [
      [1, 0, 0, [[1, -1, -1], [1, 1, -1], [1, 1, 1], [1, -1, 1]]],
      [-1, 0, 0, [[-1, -1, 1], [-1, 1, 1], [-1, 1, -1], [-1, -1, -1]]],
      [0, 1, 0, [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]]],
      [0, -1, 0, [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]]],
      [0, 0, 1, [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]]],
      [0, 0, -1, [[1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1]]]];
    for (const [nx, ny, nz, cs] of F) {
      const ids = cs.map(c => {
        const x = cx + c[0] * hx, y = cy + c[1] * hy, z = cz + c[2] * hz;
        let u = 0.01, v = 0.01;
        if (tex && ny === 0) { u = (nx !== 0 ? z : x) / WU; v = y / WV; }
        return this.vert(x, y, z, nx, ny, nz, r, g, b, e, u, v);
      });
      this.quad(ids[0], ids[1], ids[2], ids[3]);
    }
  }
  flat(cx, cy, cz, sx, sz, r, g, b, e = 0) { // up-facing quad
    const hx = sx / 2, hz = sz / 2;
    const a = this.vert(cx - hx, cy, cz + hz, 0, 1, 0, r, g, b, e, .01, .01), b2 = this.vert(cx + hx, cy, cz + hz, 0, 1, 0, r, g, b, e, .01, .01),
      c = this.vert(cx + hx, cy, cz - hz, 0, 1, 0, r, g, b, e, .01, .01), d = this.vert(cx - hx, cy, cz - hz, 0, 1, 0, r, g, b, e, .01, .01);
    this.quad(a, b2, c, d);
  }
  cyl(cx, cy, cz, rad, h, r, g, b, e = 0, seg = 12, rz = rad) {
    const y0 = cy - h / 2, y1 = cy + h / 2, ring = [];
    for (let j = 0; j <= seg; j++) {
      const a = j / seg * TAU, c = Math.cos(a), s = Math.sin(a);
      ring.push([this.vert(cx + c * rad, y0, cz + s * rz, c, 0, s, r, g, b, e, .01, .01), this.vert(cx + c * rad, y1, cz + s * rz, c, 0, s, r, g, b, e, .01, .01)]);
    }
    for (let j = 0; j < seg; j++) { const A = ring[j], B = ring[j + 1]; this.i.push(A[0], B[1], B[0], A[0], A[1], B[1]); }
    const ct = this.vert(cx, y1, cz, 0, 1, 0, r, g, b, e, .01, .01), tp = [];
    for (let j = 0; j <= seg; j++) { const a = j / seg * TAU; tp.push(this.vert(cx + Math.cos(a) * rad, y1, cz + Math.sin(a) * rz, 0, 1, 0, r, g, b, e, .01, .01)); }
    for (let j = 0; j < seg; j++) this.i.push(ct, tp[j + 1], tp[j]);
  }
  sphere(cx, cy, cz, rx, ry, rz, r, g, b, e = 0, seg = 10, rings = 6) {
    const id = [];
    for (let i = 0; i <= rings; i++) { id.push([]); const th = i / rings * PI, st = Math.sin(th), ct = Math.cos(th);
      for (let j = 0; j <= seg; j++) { const ph = j / seg * TAU, x = st * Math.cos(ph), z = st * Math.sin(ph);
        let nx = x / rx, ny = ct / ry, nz = z / rz; const l = Math.hypot(nx, ny, nz) || 1;
        id[i].push(this.vert(cx + x * rx, cy + ct * ry, cz + z * rz, nx / l, ny / l, nz / l, r, g, b, e, .01, .01)); } }
    for (let i = 0; i < rings; i++) for (let j = 0; j < seg; j++) { const a = id[i][j], b2 = id[i + 1][j], c = id[i + 1][j + 1], d = id[i][j + 1]; this.i.push(a, c, b2, a, d, c); }
  }
  cone(cx, cy, cz, rad, h, r, g, b, e = 0, seg = 10) {
    const y0 = cy - h / 2, ap = cy + h / 2, sl = rad / h;
    for (let j = 0; j < seg; j++) {
      const a0 = j / seg * TAU, a1 = (j + 1) / seg * TAU, am = (a0 + a1) / 2;
      const n = (a) => { const l = Math.hypot(1, sl); return [Math.cos(a) / l, sl / l, Math.sin(a) / l]; };
      const n0 = n(a0), n1 = n(a1), nm = n(am);
      const A = this.vert(cx + Math.cos(a0) * rad, y0, cz + Math.sin(a0) * rad, ...n0, r, g, b, e, .01, .01),
        B = this.vert(cx + Math.cos(a1) * rad, y0, cz + Math.sin(a1) * rad, ...n1, r, g, b, e, .01, .01),
        T = this.vert(cx, ap, cz, ...nm, r, g, b, e, .01, .01);
      this.i.push(A, T, B);
    }
    const ct = this.vert(cx, y0, cz, 0, -1, 0, r, g, b, e, .01, .01), tp = [];
    for (let j = 0; j <= seg; j++) { const a = j / seg * TAU; tp.push(this.vert(cx + Math.cos(a) * rad, y0, cz + Math.sin(a) * rad, 0, -1, 0, r, g, b, e, .01, .01)); }
    for (let j = 0; j < seg; j++) this.i.push(ct, tp[j], tp[j + 1]);
  }
  finish() {
    const m = { vb: gl.createBuffer(), ib: gl.createBuffer(), n: this.i.length };
    gl.bindBuffer(gl.ARRAY_BUFFER, m.vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(this.p), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(this.i), gl.STATIC_DRAW);
    curMesh = null; return m;
  }
}

function makeWindowTexture() {
  const S = 128, T = 16, d = new Uint8Array(S * S * 4), rnd = mulberry(77);
  for (let ty = 0; ty < 8; ty++) for (let tx = 0; tx < 8; tx++) {
    const lit = rnd() < 0.3, hue = rnd();
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
      const o = ((ty * T + y) * S + tx * T + x) * 4, inW = x >= 3 && x <= 12 && y >= 3 && y <= 12;
      if (inW) {
        if (lit) { d[o] = 255; d[o + 1] = 205 + hue * 40; d[o + 2] = 130 + hue * 60; }
        else { const g = y / 12; d[o] = 26 + g * 18; d[o + 1] = 44 + g * 30; d[o + 2] = 70 + g * 40; }
        d[o + 3] = 255;
      } else { d[o] = 90; d[o + 1] = 90; d[o + 2] = 95; d[o + 3] = 0; }
    }
  }
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, S, S, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  const ex = gl.getExtension('EXT_texture_filter_anisotropic'); if (ex) gl.texParameterf(gl.TEXTURE_2D, ex.TEXTURE_MAX_ANISOTROPY_EXT, 4);
  return t;
}

function initGL(canvas, mobile) {
  cv = canvas;
  gl = cv.getContext('webgl', { antialias: !mobile, alpha: false, stencil: true, powerPreference: 'high-performance' }) || cv.getContext('experimental-webgl', { stencil: true });
  if (!gl) throw new Error('WebGL not supported on this device/browser');
  const mu = ['uVP', 'uM', 'uTint', 'uCam', 'uSunDir', 'uSunCol', 'uSky', 'uGnd', 'uFogCol', 'uSpec', 'uMetal', 'uEmis', 'uAlpha', 'uUseTex', 'uAO', 'uShadow', 'uFog', 'uNight', 'uWet', 'uFlash', 'uTex'];
  PM = mkProg(VS_MAIN, FS_MAIN, mu);
  PS = mkProg(VS_SKY, FS_SKY, ['uVP', 'uZen', 'uHor', 'uSunDir', 'uSunCol', 'uCloudCol', 'uNight', 'uTime', 'uCloud']);
  PF = mkProg(VS_FLAT, FS_FLAT, ['uVP', 'uCol']);
  for (let i = 0; i < 4; i++) gl.enableVertexAttribArray(i);
  TEXW = makeWindowTexture();
  // primitives
  let b = new MB(); b.box(0, 0, 0, 1, 1, 1, 1, 1, 1, 0, false); PRIM.cube = b.finish();
  b = new MB(); b.sphere(0, 0, 0, .5, .5, .5, 1, 1, 1, 0, 12, 8); PRIM.sphere = b.finish();
  b = new MB(); b.cyl(0, 0, 0, .5, 1, 1, 1, 1, 0, 14); PRIM.cyl = b.finish();
  b = new MB(); b.cone(0, 0, 0, .5, 1, 1, 1, 1, 0, 12); PRIM.cone = b.finish();
  gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
}
function bindMesh(m) {
  if (curMesh === m) return; curMesh = m;
  gl.bindBuffer(gl.ARRAY_BUFFER, m.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 48, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 48, 12);
  gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 48, 24); gl.vertexAttribPointer(3, 2, gl.FLOAT, false, 48, 40);
}
const IDM = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
let SHADOW_MAT = null, SHADOW_ON = 0;
function setStaticMode() { gl.uniform1f(PM.uUseTex, 1); gl.uniform1f(PM.uAO, 1); gl.uniformMatrix4fv(PM.uM, false, IDM); gl.uniform3f(PM.uTint, 1, 1, 1); gl.uniform1f(PM.uSpec, .06); gl.uniform1f(PM.uMetal, 0); gl.uniform1f(PM.uEmis, 0); gl.uniform1f(PM.uAlpha, 1); gl.uniform1f(PM.uShadow, 0); }
function setDynMode() { gl.uniform1f(PM.uUseTex, 0); gl.uniform1f(PM.uAO, 0); gl.uniform1f(PM.uShadow, 0); }
function drawMesh(m) { bindMesh(m); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0); }
/* dynamic primitive: ms = MStack with transform already applied (without scale) */
const _sm = new Float32Array(16);
function prim(name, ms, c, spec = 0.1, metal = 0, emis = 0, alpha = 1) {
  const m = PRIM[name]; bindMesh(m);
  if (SHADOW_ON) { SHADOW_MAT && (() => { const a = SHADOW_MAT, b = ms.m; for (let col = 0; col < 4; col++) for (let r = 0; r < 4; r++) _sm[col * 4 + r] = a[r] * b[col * 4] + a[4 + r] * b[col * 4 + 1] + a[8 + r] * b[col * 4 + 2] + a[12 + r] * b[col * 4 + 3]; })(); gl.uniformMatrix4fv(PM.uM, false, _sm); }
  else { gl.uniformMatrix4fv(PM.uM, false, ms.m); gl.uniform3f(PM.uTint, c[0], c[1], c[2]); gl.uniform1f(PM.uSpec, spec); gl.uniform1f(PM.uMetal, metal); gl.uniform1f(PM.uEmis, emis); gl.uniform1f(PM.uAlpha, alpha); }
  gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0);
}
/* part helper: push, translate, scale, draw, pop */
function part(ms, name, x, y, z, sx, sy, sz, c, spec, metal, emis, alpha) { ms.push().T(x, y, z).S(sx, sy, sz); prim(name, ms, c, spec, metal, emis, alpha); ms.pop(); }

function resizeGL() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2), sc = R.sc;
  R.w = Math.max(2, Math.floor(innerWidth * dpr * sc)); R.h = Math.max(2, Math.floor(innerHeight * dpr * sc));
  cv.width = R.w; cv.height = R.h; R.asp = R.w / R.h;
}
function applyQuality(q) { const p = Q_PRESET[q]; R.q = q; R.sc = p.sc; R.drawDist = p.dist; R.shadows = p.shadows; R.rain = p.rain; R.preset = p; if (cv) resizeGL(); }

/* Frame setup: sky + common uniforms. env = lighting env from main */
function beginFrame(cam, env) {
  gl.viewport(0, 0, R.w, R.h); gl.clearColor(env.hor[0], env.hor[1], env.hor[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
  const proj = M4.persp(R.fov, R.asp, 0.25, 3000), view = M4.look(cam.x, cam.y, cam.z, cam.tx, cam.ty, cam.tz);
  const vp = M4.mul(proj, view); R.vp = vp; R.cam = cam;
  // sky
  gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.useProgram(PS.p);
  gl.uniformMatrix4fv(PS.uVP, false, M4.mul(proj, M4.noTrans(view)));
  gl.uniform3fv(PS.uZen, env.zen); gl.uniform3fv(PS.uHor, env.hor); gl.uniform3fv(PS.uSunDir, env.sunDir); gl.uniform3fv(PS.uSunCol, env.skySun); gl.uniform3fv(PS.uCloudCol, env.cloudCol);
  gl.uniform1f(PS.uNight, env.night); gl.uniform1f(PS.uTime, env.time); gl.uniform1f(PS.uCloud, env.cloud);
  curMesh = null; bindMesh(PRIM.cube); gl.drawElements(gl.TRIANGLES, PRIM.cube.n, gl.UNSIGNED_SHORT, 0);
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
  gl.useProgram(PM.p); curMesh = null;
  gl.uniformMatrix4fv(PM.uVP, false, vp); gl.uniform3f(PM.uCam, cam.x, cam.y, cam.z);
  gl.uniform3fv(PM.uSunDir, env.lightDir); gl.uniform3fv(PM.uSunCol, env.lightCol); gl.uniform3fv(PM.uSky, env.ambSky); gl.uniform3fv(PM.uGnd, env.ambGnd);
  gl.uniform3fv(PM.uFogCol, env.hor); gl.uniform1f(PM.uFog, env.fog); gl.uniform1f(PM.uNight, env.night); gl.uniform1f(PM.uWet, env.wet); gl.uniform1f(PM.uFlash, env.flash);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, TEXW); gl.uniform1i(PM.uTex, 0);
}
/* planar shadow matrix for light dir L (pointing to light) onto y=h */
function setShadowMatrix(L, h) {
  const ly = Math.max(L[1], 0.22), kx = L[0] / ly, kz = L[2] / ly;
  SHADOW_MAT = new Float32Array([1, 0, 0, 0, -kx, 0, -kz, 0, 0, 0, 1, 0, kx * h, h, kz * h, 1]);
}
function beginShadow(alpha) { SHADOW_ON = 1; gl.uniform1f(PM.uShadow, alpha); gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.NOTEQUAL, 1, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE); gl.clear(gl.STENCIL_BUFFER_BIT); gl.depthMask(false); }
function endShadow() { SHADOW_ON = 0; gl.uniform1f(PM.uShadow, 0); gl.disable(gl.STENCIL_TEST); gl.depthMask(true); }
function clearStencil() { gl.clear(gl.STENCIL_BUFFER_BIT); }
const _rainBuf = { b: null, a: null };
function drawRain(cam, amount, dt) {
  const n = Math.floor(R.rain * amount); if (n < 4) return;
  if (!_rainBuf.b) { _rainBuf.b = gl.createBuffer(); _rainBuf.a = new Float32Array(1500 * 6); _rainBuf.p = new Float32Array(1500 * 3); for (let i = 0; i < 1500; i++) { _rainBuf.p[i * 3] = Math.random() * 40 - 20; _rainBuf.p[i * 3 + 1] = Math.random() * 25; _rainBuf.p[i * 3 + 2] = Math.random() * 40 - 20; } }
  const p = _rainBuf.p, a = _rainBuf.a;
  for (let i = 0; i < n; i++) { p[i * 3 + 1] -= 28 * dt; if (p[i * 3 + 1] < 0) p[i * 3 + 1] += 25; const x = cam.x + p[i * 3], y = p[i * 3 + 1], z = cam.z + p[i * 3 + 2]; a.set([x, y, z, x - .05, y + .7, z - .05], i * 6); }
  gl.useProgram(PF.p); gl.uniformMatrix4fv(PF.uVP, false, R.vp); gl.uniform4f(PF.uCol, .75, .8, .9, .35 * amount + .1);
  gl.bindBuffer(gl.ARRAY_BUFFER, _rainBuf.b); gl.bufferData(gl.ARRAY_BUFFER, a.subarray(0, n * 6), gl.DYNAMIC_DRAW);
  gl.disableVertexAttribArray(1); gl.disableVertexAttribArray(2); gl.disableVertexAttribArray(3);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 12, 0); gl.drawArrays(gl.LINES, 0, n * 2);
  gl.enableVertexAttribArray(1); gl.enableVertexAttribArray(2); gl.enableVertexAttribArray(3);
  gl.useProgram(PM.p); curMesh = null;
}
