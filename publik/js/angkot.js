// ===== Alat bikin bentuk 3D + model angkot =====
const T = THREE;
const mat = (c, o) => new T.MeshLambertMaterial(Object.assign({ color: c }, o));
const BOX = new T.BoxGeometry(1, 1, 1).translate(0, .5, 0).toNonIndexed();
const CYL = new T.CylinderGeometry(.5, .5, 1, 10).translate(0, .5, 0).toNonIndexed();
const CONE = new T.ConeGeometry(.5, 1, 8).translate(0, .5, 0).toNonIndexed();
const PYR = new T.ConeGeometry(.7071, 1, 4).rotateY(Math.PI / 4).translate(0, .5, 0).toNonIndexed();
const BALL = new T.IcosahedronGeometry(.5, 1);
const DOME = new T.SphereGeometry(.5, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2).toNonIndexed();
const GABLE = (() => { const s = new T.Shape([new T.Vector2(-.5, 0), new T.Vector2(.5, 0), new T.Vector2(0, 1)]); return new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }).translate(0, 0, -.5).rotateY(Math.PI / 2); })();
let VMAT = null;   // diisi wallMat() di gfx.js

// Kumpulin banyak bentuk jadi satu mesh biar enteng
class Builder {
  constructor(base) { this.p = []; this.c = []; this.base = base || new T.Matrix4(); this.m = new T.Matrix4(); this.q = new T.Quaternion(); this.e = new T.Euler(); }
  add(g, x, y, z, sx, sy, sz, col, ry = 0, rx = 0, rz = 0) {
    const src = g.index ? g.toNonIndexed() : g, a = src.attributes.position, v = new T.Vector3(), k = new T.Color(col);
    this.q.setFromEuler(this.e.set(rx, ry, rz));
    this.m.compose(new T.Vector3(x, y, z), this.q, new T.Vector3(sx, sy, sz)).premultiply(this.base);
    for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(this.m); this.p.push(v.x, v.y, v.z); this.c.push(k.r, k.g, k.b); }
    return this;
  }
  box(x, y, z, sx, sy, sz, c, ry, rx, rz) { return this.add(BOX, x, y, z, sx, sy, sz, c, ry, rx, rz); }
  mesh(m = VMAT || (VMAT = wallMat()), shadow = true) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); g.computeVertexNormals();
    const o = new T.Mesh(g, m); o.castShadow = shadow; o.receiveShadow = true; return o;
  }
}
function textTex(w, h, draw, utuh) {   // di HP tulisan digambar lebih kecil: layarnya juga kecil
  const c = document.createElement('canvas'), k = !utuh && matchMedia('(pointer:coarse)').matches && (h <= 200 || w > 700) ? .6 : 1; c.width = Math.round(w * k); c.height = Math.round(h * k); const x = c.getContext('2d'); if (k !== 1) x.scale(c.width / w, c.height / h); draw(x, w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
function fitText(x, s, cx, cy, maxW, size, font) { x.font = `${size}px ${font}`; for (let i = 0; i < 4; i++) { const w = x.measureText(s).width; if (w <= maxW || size <= 8) break; size = Math.max(8, Math.min(size - 1, Math.floor(size * maxW / w))); x.font = `${size}px ${font}`; }   // langsung dihitung, nggak nyoba satu-satu: tiap ukuran huruf makan memori
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, cx, cy); }
const SIGNFONT = '"Racing Sans One", "Arial Black", sans-serif';

// ---- Livery (gambar di badan samping), 1000x200 ----
const LW = 1000, LH = 200;
const shade = (hex, k) => '#' + new T.Color(hex).lerp(new T.Color(k > 0 ? '#fff' : '#000'), Math.abs(k)).getHexString();
function drawSticker(x, s) {
  x.fillStyle = s.c; x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 3; const r = s.s; x.beginPath();
  if (s.k === 'teks') { x.font = `${r * 1.1}px ${SIGNFONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = r * .16; x.lineJoin = 'round'; x.strokeText(s.t, 0, 0); x.fillText(s.t, 0, 0); return; }
  if (s.k === 'bintang') for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * .42 : r; x.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
  if (s.k === 'petir') [[.15, -1], [-.6, .15], [-.08, .15], [-.2, 1], [.6, -.2], [.08, -.2], [.45, -1]].forEach(p => x.lineTo(p[0] * r, p[1] * r));
  if (s.k === 'hati') { x.moveTo(0, r * .9); x.bezierCurveTo(-r * 1.5, -r * .2, -r * .6, -r * 1.2, 0, -r * .35); x.bezierCurveTo(r * .6, -r * 1.2, r * 1.5, -r * .2, 0, r * .9); }
  if (s.k === 'mahkota') [[-1, .7], [-1, -.5], [-.45, .05], [0, -.8], [.45, .05], [1, -.5], [1, .7]].forEach(p => x.lineTo(p[0] * r, p[1] * r));
  if (s.k === 'bunga') { for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; x.moveTo(Math.cos(a) * r * .55 + r * .4, Math.sin(a) * r * .55); x.arc(Math.cos(a) * r * .55, Math.sin(a) * r * .55, r * .4, 0, 7); } x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(0, 0, r * .32, 0, 7); x.fill(); return; }
  if (s.k === 'mata') { x.fillStyle = '#fff'; x.ellipse(0, 0, r, r * .62, 0, 0, 7); x.fill(); x.stroke(); x.fillStyle = s.c; x.beginPath(); x.arc(0, 0, r * .48, 0, 7); x.fill(); x.fillStyle = '#111'; x.beginPath(); x.arc(0, 0, r * .24, 0, 7); x.fill(); return; }
  if (STIKER2[s.k]) return STIKER2[s.k](x, r, s);
  x.closePath(); x.fill(); x.stroke();
}
// stiker gambar vektor, ukuran r = setengah tinggi
const garisin = (x, P, r) => { x.beginPath(); P.forEach((p, i) => i ? p.length > 2 ? x.quadraticCurveTo(p[0] * r, p[1] * r, p[2] * r, p[3] * r) : x.lineTo(p[0] * r, p[1] * r) : x.moveTo(p[0] * r, p[1] * r)); x.closePath(); x.fill(); };
const STIKER2 = {
  cakar(x, r) { for (let i = -2; i < 2; i++) garisin(x, [[i * .5 + .5, -1 + Math.abs(i + .5) * .14], [i * .5 + .16, 0, i * .5 - .1, 1 - Math.abs(i + .5) * .2], [i * .5 + .42, .1, i * .5 + .72, -.94 + Math.abs(i + .5) * .14]], r); },
  api(x, r, s) { const F = k => garisin(x, [[0, -1.1 * k + (1 - k) * .5], [.1 * k, -.5 * k, .5 * k, -.3 * k], [.45 * k, -.6 * k, .62 * k, -.7 * k], [.95 * k, .1, .7 * k, .62], [.45 * k, 1, 0, 1], [-.5 * k, 1, -.72 * k, .55], [-.9 * k, .05, -.45 * k, -.42 * k], [-.38 * k, -.1, -.2 * k, -.05], [-.28 * k, -.6 * k, 0, -1.1 * k + (1 - k) * .5]], r); F(1); x.fillStyle = shade(s.c, .5); F(.62); x.fillStyle = shade(s.c, .85); F(.34); },
  sayap(x, r) { for (const q of [-1, 1]) for (let i = 0; i < 5; i++) garisin(x, [[q * .12, .1 + i * .1], [q * (.9 - i * .05), -.75 + i * .22, q * (2 - i * .24), -.7 + i * .3], [q * (1.1 - i * .1), -.05 + i * .2, q * .12, .3 + i * .1]], r); x.beginPath(); x.arc(0, .12 * r, .3 * r, 0, 7); x.fill(); },
  tribal(x, r) { for (const q of [1, -1]) { garisin(x, [[-2 * q, .1 * q], [-1 * q, -.9 * q, .1 * q, -.5 * q], [1 * q, -.2 * q, 2 * q, -.9 * q], [1.2 * q, .2 * q, .2 * q, 0], [-.8 * q, -.3 * q, -2 * q, .1 * q]], r); garisin(x, [[-1.2 * q, .35 * q], [-.4 * q, .0, .3 * q, .28 * q], [.9 * q, .5 * q, 1.5 * q, .1 * q], [.9 * q, .95 * q, .1 * q, .6 * q], [-.5 * q, .3 * q, -1.2 * q, .35 * q]], r * .9); } },
  tengkorak(x, r, s) { x.beginPath(); x.ellipse(0, -.2 * r, .82 * r, .78 * r, 0, 0, 7); x.fill(); x.beginPath(); x.roundRect(-.48 * r, .3 * r, .96 * r, .68 * r, .16 * r); x.fill(); x.fillStyle = 'rgba(8,8,10,.92)'; for (const q of [-1, 1]) { x.beginPath(); x.ellipse(q * .34 * r, -.1 * r, .23 * r, .27 * r, q * .3, 0, 7); x.fill(); } garisin(x, [[0, .16], [.13, .42], [-.13, .42]], r); for (let i = -1; i < 2; i++) x.fillRect(i * .24 * r - .03 * r, .62 * r, .06 * r, .36 * r); },
  bendera(x, r, s) { const n = 8, m = 4, w = r * 3 / n; x.fillStyle = '#f5f3ec'; x.fillRect(-1.5 * r, -.75 * r, 3 * r, 1.5 * r); x.fillStyle = s.c; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) if ((i + j) % 2) x.fillRect(-1.5 * r + i * w, -.75 * r + j * w, w + .5, w + .5); },
  nomor(x, r, s) { x.fillStyle = '#f5f3ec'; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); x.lineWidth = r * .12; x.strokeStyle = s.c; x.stroke(); x.fillStyle = s.c; fitText(x, s.t || '14', 0, r * .07, r * 1.5, r * 1.25, SIGNFONT); }
};
// ---- polet: garis khas bodi angkot. y = posisi, h = tebal ----
const POLET = [{ id: 'tanpa', n: 'Tanpa polet', p: 0 }, { id: 'lurus', n: 'Lurus', p: 0 }, { id: 'dobel', n: 'Dobel tipis', p: 0 }, { id: 'pelangi', n: 'Pelangi 80-an', p: 40000 }, { id: 'naik', n: 'Patah naik', p: 50000 }, { id: 'ombak', n: 'Ombak', p: 50000 }, { id: 'sabet', n: 'Sabetan', p: 70000 }, { id: 'panah', n: 'Panah', p: 60000 }, { id: 'zigzag', n: 'Zigzag', p: 60000 }, { id: 'tribal', n: 'Tribal', p: 120000 }];
function poletDraw(x, c) {
  if (!c.polet || c.polet === 'tanpa') return; const y = c.poly, h = c.polh, A = c.pol1, B = c.pol2, W = LW, R = (col, y0, t) => { x.fillStyle = col; x.fillRect(0, y0, W, t); }, G_ = (col, w, f) => { x.strokeStyle = col; x.lineWidth = w; x.lineCap = 'butt'; x.lineJoin = 'miter'; x.beginPath(); f(); x.stroke(); };
  ({
    lurus() { R(A, y - h / 2, h); R(B, y + h / 2 + 5, Math.max(4, h * .22)); }, dobel() { R(A, y - h * .5, Math.max(4, h * .3)); R(B, y + h * .2, Math.max(4, h * .3)); },
    pelangi() { [A, B, shade(B, .35), shade(B, .65)].forEach((k, i) => R(k, y - h + i * h * .5, h * .5)); },
    naik() { for (const [k, o, w] of [[A, 0, h], [B, h * .5 + 9, Math.max(5, h * .24)]]) G_(k, w, () => { x.moveTo(-10, y - 34 + o); x.lineTo(330, y - 34 + o); x.lineTo(410, y + 26 + o); x.lineTo(W + 10, y + 26 + o); }); },
    ombak() { for (const [k, o, w] of [[A, 0, h], [B, h * .5 + 9, Math.max(5, h * .24)]]) G_(k, w, () => { x.moveTo(-10, y + o); for (let i = 0; i <= W + 20; i += 10) x.lineTo(i, y + o + Math.sin(i / 1000 * Math.PI * 4) * 18); }); },
    sabet() { for (const [k, o, q] of [[A, 0, 1], [B, h * .7, .72]]) { x.fillStyle = k; x.beginPath(); x.moveTo(W, y - h * .9 * q + o); x.bezierCurveTo(700, y - h * 1.1 * q + o, 420, y + h * q + o, 60 + o * 4, y + h * .2 + o); x.bezierCurveTo(430, y + h * 1.7 * q + o, 720, y + h * .5 * q + o, W, y + h * .3 * q + o); x.fill(); } },
    panah() { for (let i = 0; i < 9; i++) { const p = 60 + i * 108; x.fillStyle = i % 2 ? B : A; x.beginPath();[[0, -1], [46, -1], [86, 0], [46, 1], [0, 1], [40, 0]].forEach(([a, b]) => x.lineTo(p + a, y + b * h)); x.fill(); } },
    zigzag() { for (const [k, o, w] of [[A, 0, h * .7], [B, h * .7, Math.max(5, h * .25)]]) G_(k, w, () => { x.moveTo(-40, y + 16 + o); for (let i = 0; i <= 22; i++) x.lineTo(-40 + i * 50, y + (i % 2 ? -16 : 16) + o); }); },
    tribal() { x.fillStyle = A; for (let i = 0; i < 3; i++) { x.save(); x.translate(190 + i * 310, y); STIKER2.tribal(x, h * 2.1); x.restore(); } x.fillStyle = B; for (let i = 0; i < 2; i++) { x.save(); x.translate(345 + i * 310, y + h * .3); STIKER2.tribal(x, h * .9); x.restore(); } }
  })[c.polet]?.();
}
// ---- pelat nomor & kaca film ----
const PELATG = [{ id: 'kuning', n: 'Angkutan umum' }, { id: 'putih', n: 'Pribadi' }, { id: 'hitam', n: 'Jadul' }, { id: 'karbon', n: 'Karbon' }, { id: 'emas', n: 'Sultan' }];
function pelatDraw(x, w, h, c) {
  const [bg, fg] = { kuning: ['#ffcf1f', '#111'], putih: ['#f4f4f0', '#111'], hitam: ['#121314', '#f4f4f0'], karbon: ['#1c1d1f', '#ff4a2a'], emas: ['#d9ab3c', '#3a2305'] }[c.pelat] || ['#ffcf1f', '#111'], k = h / 144; x.fillStyle = bg; x.fillRect(0, 0, w, h);
  if (c.pelat === 'karbon') { x.fillStyle = '#26282b'; for (let i = 0; i < w / (10 * k); i++) for (let j = 0; j < 15; j++) if ((i + j) % 2) x.fillRect(i * 10 * k, j * 10 * k, 10 * k, 5 * k); } if (c.pelat === 'emas') { const g = x.createLinearGradient(0, 0, w, h); ['#b57f1c', '#ffe9a0', '#d9ab3c', '#fff3c4', '#a8741a'].forEach((q, i) => g.addColorStop(i / 4, q)); x.fillStyle = g; x.fillRect(0, 0, w, h); }
  x.strokeStyle = fg; x.lineWidth = 6 * k; x.beginPath(); x.roundRect(7 * k, 7 * k, w - 14 * k, h - 14 * k, 12 * k); x.stroke(); x.fillStyle = fg; fitText(x, c.plate, w / 2, h * .43, w - 44 * k, Math.round(88 * k), '"Barlow Condensed", Arial, sans-serif'); fitText(x, '12 · 29', w / 2, h * .82, w * .4, Math.round(26 * k), '"Barlow Condensed", Arial, sans-serif'); for (const q of [.07, .93]) { x.beginPath(); x.arc(w * q, h * .5, 5 * k, 0, 7); x.fill(); }
}
const FILM = [{ id: 'bening', n: 'Bening', p: 0 }, { id: 'tipis', n: 'Gelap tipis', p: 40000, o: { color: '#070a0c', opacity: .64 } }, { id: 'pekat', n: 'Gelap pekat', p: 70000, o: { color: '#040506', opacity: .88 } }, { id: 'biru', n: 'Riben biru', p: 80000, o: { color: '#0b3f78', opacity: .66 } }, { id: 'ungu', n: 'Riben ungu', p: 80000, o: { color: '#4a1470', opacity: .66 } }, { id: 'emas', n: 'Riben emas', p: 120000, o: { color: '#8a5c10', opacity: .7, metalness: .5 } }];
function filmMat(id) { const f = FILM.find(q => q.id === id); if (!f || !f.o) return null; const m = MM.kaca.clone(); m.color.set(f.o.color); m.opacity = f.o.opacity; if (f.o.metalness) m.metalness = f.o.metalness; m.userData.o = f.o.opacity; return m; }
// Gambar acuan = sisi kanan (moncong di kanan). flip = sisi kiri.
function drawLivery(x, c, flip) {
  x.save(); if (flip) { x.translate(LW, 0); x.scale(-1, 1); }
  x.fillStyle = c.body; x.fillRect(0, 0, LW, LH);
  const f = c.patc; x.fillStyle = f;
  if (c.pat === 'strip') { x.fillRect(0, 78, LW, 42); x.fillStyle = '#fff'; x.fillRect(0, 126, LW, 8); }
  if (c.pat === 'racing') { for (let i = 0; i < 6; i++) { const w = 60 - i * 8, p = 700 - i * 100; x.beginPath(); x.moveTo(p, 0); x.lineTo(p + w, 0); x.lineTo(p + w - 90, LH); x.lineTo(p - 90, LH); x.fill(); } }
  if (c.pat === 'catur') for (let r = 0; r < 3; r++) for (let i = 0; i < 40; i++) if ((r + i) % 2) x.fillRect(i * 25, 60 + r * 25, 25, 25);
  if (c.pat === 'petir') { x.beginPath();[[1000, 40], [760, 90], [800, 50], [520, 110], [570, 66], [260, 130], [320, 84], [0, 150], [340, 160], [290, 180], [600, 140], [550, 172], [830, 120], [790, 150], [1000, 96]].forEach(p => x.lineTo(...p)); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 5; x.stroke(); }
  if (c.pat === 'api') for (const [col, k, o] of [[f, 1, 0], [shade(f, .55), .62, 26]]) {
    x.fillStyle = col; x.beginPath(); x.moveTo(1000, 0 + o); let px = 1000;
    for (let i = 0; i < 7; i++) { const tip = 1000 - (230 + (i * 173) % 390) * k - i * 14, y = o * .6 + 14 + i * (26 - o * .22); x.bezierCurveTo(px - 160 * k, y - 16, tip + 150, y + 14, tip, y - 6); x.bezierCurveTo(tip + 90, y + 24, 900 - i * 18, y + 6, px = 900 - i * 14, y + 20); }
    x.lineTo(1000, LH); x.closePath(); x.fill();
  }
  if (c.pat === 'batik') for (let r = 0; r < 4; r++) for (let i = -1; i < 9; i++) {
    const cx = i * 130 + (r % 2) * 65 + 40, cy = 30 + r * 52; for (let q = 0; q < 4; q++) { x.fillStyle = q % 2 ? c.body : shade(f, q * .2); const R = 54 - q * 13; x.beginPath(); x.arc(cx, cy, R, Math.PI, 0); x.arc(cx + R * .55, cy, R * .45, 0, Math.PI); x.arc(cx - R * .55, cy, R * .45, 0, Math.PI); x.fill(); }
  }
  if (c.pat === 'senja') { const g = x.createLinearGradient(0, 0, LW, 0); g.addColorStop(0, f); g.addColorStop(.75, c.body); x.fillStyle = g; x.fillRect(0, 0, LW, LH); x.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 5; i++) x.fillRect(0, 40 + i * 30, 560 - i * 90, 6); }
  if (c.pat === 'trayek' && c.tr) catTrayek(x, c); poletDraw(x, c);
  x.lineCap = x.lineJoin = 'round';
  for (const s of c.strokes) { x.strokeStyle = s.c; x.lineWidth = s.w; x.beginPath(); x.moveTo(s.p[0], s.p[1]); if (s.p.length < 4) x.lineTo(s.p[0] + .1, s.p[1]); for (let i = 2; i < s.p.length; i += 2) x.lineTo(s.p[i], s.p[i + 1]); x.stroke(); }
  x.restore();
  if (c.pat === 'trayek' && c.tr) catTrayek(x, c, flip ? 1 : 0); for (const s of c.stickers) { x.save(); x.translate(flip ? LW - s.x : s.x, s.y); x.rotate((flip ? -1 : 1) * (s.r || 0)); drawSticker(x, s); x.restore(); }
}

const GLOW = textTex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 6, 64, 64, 64); g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
const X0 = -2.02, X1 = 2.08;
