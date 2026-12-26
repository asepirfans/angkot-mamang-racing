// ===== Kendaraan nyata: bodi dicetak dari gambar tiga sisi di Blender, detailnya (lampu, celah pintu, karet kaca, debu) dipindah ke tekstur =====
const NYATA = {}, malamU = { value: 0 }, KNY = ['mpv', 'sedan', 'hatch', 'pickup', 'motor', 'elf', 'bus', 'truk'], RNY = ['alloy', 'sport', 'kaleng', 'truk', 'motor'];
const NYV = 'attribute float sisi;attribute vec3 pn;varying vec3 vPn;varying vec2 vU;varying vec3 vO;varying float vS;varying mat3 vNM;\n', NYF = 'varying vec3 vPn;varying vec2 vU;varying vec3 vO;varying float vS;varying mat3 vNM;uniform sampler2D tC,tM,tN,tE,tL;uniform vec3 uCat;uniform vec4 uL;uniform float uMal,uAda,uKotor;vec4 mm;float pcat;\n';
function bongkarNyata(j) { const o = {}; for (const l in j) { const d = j[l], P = unb(d.p, Int16Array), U = unb(d.u, Uint16Array), N = unb(d.n, Int8Array), S = unb(d.k, Int8Array), n = P.length / 3, p = new Float32Array(P.length), u = new Float32Array(n * 2), s = new Float32Array(n); for (let i = 0; i < P.length; i++) p[i] = P[i] / 32767 * d.s; for (let i = 0; i < u.length; i++) u[i] = U[i] / 65535; for (let i = 0; i < n; i++) s[i] = S[i]; const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3, true)); g.setAttribute('uv', new T.BufferAttribute(u, 2)); g.setAttribute('sisi', new T.BufferAttribute(s, 1)); g.setIndex(new T.BufferAttribute(unb(d.i, Uint16Array), 1)); g.userData.keep = 1; o[l] = g; } return o; }
async function muatNyata(n, add) {
  const [j, c, m, nr, e] = await Promise.all([getJSON(`assets/k_${n}.json`, add), ...[['c', true, .5], ['m', false, .5], ['n', false, .5], ['e', false, 1]].map(([k, s, q]) => loadTex(`assets/k_${n}_${k}.webp`, s).then(t => { add(3e4); return q < 1 ? kecilin(t, q) : t; }))]); for (const t of [c, m, nr, e]) { t.keep = 1; t.anisotropy = ponsel ? 2 : 8; } NYATA[n] = { g: bongkarNyata(j), c, m, n: nr, e };
}
// satu bahan buat satu kendaraan. o.cat = warna cat; o.lukisan = tekstur samping [x0, x1, y0, y1]
function bahanNyata(n, o = {}) {
  const N = NYATA[n], m = ponsel ? new T.MeshStandardMaterial({ envMapIntensity: .8 }) : new T.MeshPhysicalMaterial({ clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: .8 }), U = m.userData.U = { tC: { value: N.c }, tM: { value: N.m }, tN: { value: N.n }, tE: { value: N.e }, tL: { value: o.lukisan ? o.lukisan.t : N.e }, uL: { value: new T.Vector4(...(o.lukisan ? o.lukisan.k : [0, 1, 0, 1])) }, uAda: { value: o.lukisan ? 1 : 0 }, uCat: { value: new T.Color(o.cat || '#ffffff') }, uMal: malamU };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U); s.vertexShader = NYV + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vU=uv;vO=position;vS=sisi;vPn=pn;\n#ifdef USE_INSTANCING\n vNM=normalMatrix*mat3(instanceMatrix);\n#else\n vNM=normalMatrix;\n#endif\n');
    s.fragmentShader = NYF + s.fragmentShader.replace('#include <map_fragment>', 'vec4 tx=texture2D(tC,vU);mm=texture2D(tM,vU);pcat=mm.r;vec3 ct=uCat;\n#ifdef USE_COLOR\n ct*=vColor;\n#endif\n if(uAda>.5){vec2 lu=vec2((vO.x-uL.x)/(uL.y-uL.x),(vO.y-uL.z)/(uL.w-uL.z));vec2 gs=vec2(1.,.5);ct=textureGrad(tL,vec2(lu.x,clamp(lu.y,.004,.996)*.5+(vO.z>0.?.5:0.)),dFdx(lu)*gs,dFdy(lu)*gs).rgb;}\n diffuseColor.rgb=mix(tx.rgb,tx.rgb*ct,pcat);').replace('#include <color_fragment>', '').replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(mm.g,.035,1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=mm.b;')
      .replace('#include <normal_fragment_maps>', 'vec3 nt=texture2D(tN,vU).rgb; if(dot(nt,nt)>.02){vec3 nO=normalize(nt*2.-1.);nO.z*=vS;normal=normalize(vNM*(nO+vPn));}').replace('#include <clearcoat_normal_fragment_begin>', '#ifdef USE_CLEARCOAT\n vec3 clearcoatNormal=normal;\n#endif\n').replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\n material.clearcoat*=max(pcat,step(mm.g,.12)*.6);\n#endif\n').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=tx.rgb*texture2D(tE,vU).r*uMal;');
  }; m.customProgramCacheKey = () => 'nyata'; return m;
}
const _catN = {}, catNyata = (n, c) => _catN[n + c] || (_catN[n + c] = (() => { const m = bahanNyata(n, { cat: c }); KEEP.add(m); world.carMats.push(m); return m; })());

// ---------- roda: foto tegak lurus dari roda detail di Blender, ditempel di ban ringan ----------
async function muatRoda(j, add) { const [c, m] = await Promise.all([['c', true, .5], ['m', false, 1]].map(([k, s, q]) => loadTex(`assets/k_r${j}_${k}.webp`, s).then(t => { add(2e4); return q < 1 ? kecilin(t, q) : t; }))); for (const t of [c, m]) { t.keep = 1; t.anisotropy = ponsel ? 2 : 8; } const mt = new T.MeshStandardMaterial({ map: c, roughnessMap: m, metalnessMap: m, roughness: 1, metalness: 1, envMapIntensity: .9, ...(j === 'motor' ? { alphaTest: .5, side: 2 } : {}) }); KEEP.add(mt); world.carMats.push(mt); NYATA['r' + j] = mt; }
const RVN = { alloy: .695, sport: .735, kaleng: .655, truk: .615, motor: .815 }, _rodaG = {};
// t = jarak roda dari tengah mobil; 0 = satu roda (motor). Sumbu putar z.
function geoRoda(j, r, w, t, n = 28) {
  const k = [j, r, w, t].join(); if (_rodaG[k]) return _rodaG[k]; const P = [], Q = [], U = [], I = [], h = w / 2, rv = RVN[j], mt = j === 'motor', cinc = (L, a, b, Z, s) => { for (let q = 0; q < L.length - 1; q++) for (let i = 0; i < n; i++) { const o = P.length / 3; for (const [e, f] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const p = L[q + f], th = (i + e) / n * Math.PI * 2, c = Math.cos(th), d = Math.sin(th); P.push(c * p[0] * r, d * p[0] * r, Z + s * p[1] * h); Q.push(c * p[2], d * p[2], s * p[3]); const u = p[4] === undefined ? [.25 + s * c * p[0] * .249, .5 + d * p[0] * .498] : [.5 + .5 * p[4], (i % 7 + e) / 7]; U.push(...u); } const v = a => P.slice((o + a) * 3, (o + a) * 3 + 3), A = v(0), B = v(1), C = v(2), D = v(3), a = [C[0] - A[0], C[1] - A[1], C[2] - A[2]], b = [B[0] - D[0], B[1] - D[1], B[2] - D[2]], x = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], z = o * 3; I.push(...(x[0] * Q[z] + x[1] * Q[z + 1] + x[2] * Q[z + 2] < 0 ? [o, o + 1, o + 2, o, o + 2, o + 3] : [o, o + 2, o + 1, o, o + 3, o + 2])); } };
  // muka: [jari-jari, tebal, normal luar, normal samping]
  const muka = mt ? [[.999, .62, .9, .4], [.93, .95, .4, .9], [rv + .01, .8, -.2, .98], [rv - .06, .42, -.4, .9], [.30, .32, 0, 1], [.001, .5, 0, 1]] : [[.999, .72, .8, .6], [.965, .9, .5, .86], [.85, 1, .05, 1], [rv + .02, .93, -.2, .98], [rv, .95, 0, 1], [rv - .04, .72, -.55, .83], [rv - .10, .60, -.12, .99], [.16, .70, 0, 1], [.001, .74, 0, 1]], tapak = (a, b) => [[.999, a, .8, a < 0 ? -.6 : .6, .02], [1, a * .8, 1, 0, .1], [1, b * .8, 1, 0, .9], [.999, b, .8, b < 0 ? -.6 : .6, .98]];
  for (const s of t ? [1, -1] : [0]) { const Z = s * t; if (t) { cinc(muka, 0, 0, Z, s); cinc(tapak(.72, -.72), 0, 0, Z, s); cinc([[.999, -.72, 0, -1, .02], [.6, -.95, 0, -1, .02], [.35, -.3, 0, -1, .02]], 0, 0, Z, s); } else { cinc(muka, 0, 0, 0, 1); cinc(muka, 0, 0, 0, -1); cinc(tapak(.62, -.62), 0, 0, 0, 1); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Q, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.normalizeNormals(); g.userData.keep = 1; return _rodaG[k] = g;
}
const JRODA = { mpv: ['alloy', 'alloy', 'kaleng'], sedan: ['sport', 'alloy'], hatch: ['alloy', 'sport', 'kaleng'], pickup: ['kaleng'], motor: ['motor'], elf: ['kaleng'], bus: ['truk'], truk: ['truk'] };
const rodaNyata = (k, j = pick(JRODA[k])) => { const C = CARS[k], m = new T.Mesh(geoRoda(j, C.r, C.w, C.t, k === 'bus' || k === 'truk' ? 35 : 28), NYATA['r' + j]); m.castShadow = false; m.receiveShadow = true; return m; };
const badanNyata = (k, mt) => ['hi', 'lo'].map((l, i) => { const q = new T.Group(), o = new T.Mesh(NYATA[k].g[l], mt); o.castShadow = o.receiveShadow = true; o.userData.nm = 'paint'; q.add(o); q.rotation.y = -Math.PI / 2; q.visible = i === 1; return q; });

// ---------- angkot: mika lampu dari hasil render, dan debu jalan di bodi ----------
const debuU = { value: 1 }, mikaU = { value: null };
async function muatMika(add) { const t = await loadTex('assets/k_lampu.webp', true); t.keep = 1; t.anisotropy = 4; mikaU.value = t; add(4e4); }
function pasangMika(m, bening) {
  m.onBeforeCompile = s => {
    s.uniforms.tMk = mikaU; s.vertexShader = 'varying vec3 vMk;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vMk=position;');
    s.fragmentShader = 'varying vec3 vMk;uniform sampler2D tMk;\n' + s.fragmentShader.replace('#include <color_fragment>', `vec3 mk=vec3(-1.);float az=abs(vMk.z);
if(vMk.x<-1.9&&vMk.y>.6){vec2 q=vec2((az-.658)/.086,(vMk.y-.615)/.45);mk=texture2D(tMk,vec2(clamp(q.x,.03,.97)/3.,clamp(q.y,.01,.99))).rgb*1.25;}
else if(vMk.x>1.8&&vMk.y>.6){vec2 q=vec2((.789-az)/.337,(vMk.y-.648)/.234);mk=texture2D(tMk,vec2(1./3.+clamp(q.x,.01,.99)*2./3.,clamp(q.y,.01,.99))).rgb*1.2;}
if(mk.x>=0.){diffuseColor.rgb=mk;${bening ? 'diffuseColor.a=.62;' : ''}}
#include <color_fragment>`).replace('#include <emissivemap_fragment>', bening ? '' : 'if(mk.x>=0.)totalEmissiveRadiance*=.15+2.2*dot(mk,vec3(.5,.4,.1));');
  }; m.customProgramCacheKey = () => 'mika' + (bening ? 1 : 0); return m;
}
function debuJalan(m, k = 1) {   // cipratan di sekitar roda, buritan, bawah pintu, dan bekas air dari kaca
  m.onBeforeCompile = s => {
    s.uniforms.uDb = debuU; s.vertexShader = 'varying vec3 vDb,vDn;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vDb=position;vDn=normal;');
    s.fragmentShader = `varying vec3 vDb,vDn;uniform float uDb;float dbA;
float dH(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float dN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(dH(i),dH(i+vec2(1,0)),f.x),mix(dH(i+vec2(0,1)),dH(i+vec2(1,1)),f.x),f.y);}
` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
{vec2 dp=abs(vDn.x)>.6?vDb.zy:vDb.xy;float n=dN(dp*7.)*.6+dN(dp*23.)*.4,ld=step(.5,abs(vDn.z)),q=pow(clamp(1.-(vDb.y-.26)/.55,0.,1.),1.7)*(.35+.6*n);
vec2 a=vDb.xy-vec2(vDb.x>0.?1.24:-1.22,.34);float r=length(a);q+=ld*exp(-pow((r-.45)/.10,2.))*.38*(.5+n)+ld*exp(-pow((length((a+vec2(.38,-.06))*vec2(.7,1.))-.1)/.28,2.))*.22*n;
if(vDb.x<-1.9)q+=clamp(1.-(vDb.y-.26)/1.5,0.,1.)*.22*(.35+n);q+=max(vDn.y,0.)*.10*n;
float al=smoothstep(.62,.95,dN(vec2(dp.x*55.,vDb.y*1.6)))*(1.-abs(vDn.y))*smoothstep(1.25,1.0,vDb.y)*smoothstep(.45,.8,vDb.y);diffuseColor.rgb*=1.-al*.16*uDb;
dbA=clamp(q*${k.toFixed(2)},0.,.72)*uDb;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.175,.135,.085),dbA*.8);}`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor,.92,dbA);').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n metalnessFactor*=1.-dbA;').replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\n material.clearcoat*=1.-clamp(dbA*1.6,0.,1.);\n#endif\n');
  }; m.customProgramCacheKey = () => 'debu' + k; return m;
}
