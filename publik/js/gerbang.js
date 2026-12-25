// ===== Gerbang kota: jalan keluar di pinggir peta yang langsung nyambung ke jalur mudik =====
const JARAK = { 'kampung-kota': 63, 'kampung-pesisir': 57, 'bekasi-kota': 125, 'kota-pesisir': 110, 'bekasi-kampung': 180, 'bekasi-pesisir': 240 };
const gerbang = {
  L: [],
  pasang() { this.L = Object.entries(KEC[MAP.id].g).filter(([k]) => !k.startsWith('tol')).map(([ke, [n, dx, dz]]) => { const q = JR.N[n]; return { ke, dx, dz, nx: q.x, nz: q.z, x: q.x + dx * 7, z: q.z + dz * 7 }; }); },
  bangun(O, root) {
    for (const g of this.L) { const { dx, dz } = g, w = (a, l) => [g.nx + dx * a - dz * l, g.nz + dz * a + dx * l], bx = (a, l, y, la, ll, h, c) => { const p = w(a, l); O.box(p[0], y, p[1], dx ? la : ll, h, dx ? ll : la, c); };
      bx(49, 0, .02, 82, 15, .16, '#46484a'); for (const q of [-1, 1]) { bx(49, q * 7, .03, 82, .22, .16, '#e6e2d4'); bx(48, q * 8, 0, 78, .1, .7, '#c9ccce'); for (let a = 11; a < 88; a += 4) bx(a, q * 8, 0, .12, .12, .74, '#8b9092'); } for (let a = 13; a < 88; a += 6) bx(a, 0, .035, 3, .2, .16, '#e9c23c');
      for (const q of [-1, 1]) { bx(12, q * 7.8, 0, .4, .4, 7.4, '#4b5257'); const p = w(12, q * 7.8); tiang(p[0], p[1], .3); } bx(12, 0, 7.1, .3, 16, .3, '#4b5257'); bx(12, 0, 4.9, .22, 9.6, 2.5, '#0f6a3c');
      const km = JARAK[[MAP.id, g.ke].sort().join('-')], J = jalurAntar(MAP.id, g.ke), tx = textTex(768, 200, (c, W, H) => { c.fillStyle = '#0f6a3c'; c.fillRect(0, 0, W, H); c.strokeStyle = '#fff'; c.lineWidth = 7; c.strokeRect(10, 10, W - 20, H - 20); c.fillStyle = '#fff'; fitText(c, `${MAPS[g.ke].n.toUpperCase()}  ${km} KM`, W / 2, H * .4, W - 70, 88, SIGNFONT); fitText(c, 'Lewat ' + J.n, W / 2, H * .77, W - 90, 44, SIGNFONT); }), m = mat('#fff', { map: tx, emissive: '#fff', emissiveMap: tx, emissiveIntensity: .2, side: 2 }); world.night.push([m, .2, .75]); const o = new T.Mesh(new T.PlaneGeometry(9.4, 2.45), m), p = w(11.86, 0); o.position.set(p[0], 6.15, p[1]); o.rotation.y = Math.atan2(-dx, -dz); root.add(o); }
  },
  dekat() { if (arena.aktif || heat >= 1) return null; const g = this.L.find(q => Math.hypot(q.x - bus.x, q.z - bus.z) < 8 && (bus.x - q.nx) * q.dx + (bus.z - q.nz) * q.dz > 1.5); return g ? { keluar: g.ke, act: 'Keluar kota, ke ' + MAPS[g.ke].n, x: g.x, z: g.z } : null; },
  jalan(ke) { if (!G.lapak[ke]) return ui.toast(`${MAPS[ke].n} masih terkunci. ${karier.teks(ke)}`, 1); if (G.fuel < 14) return ui.toast('Bensinnya kurang buat nanjak. Isi dulu, Mang.'); mudik.mulai(ke); },
  // nyampe dari jalur mudik: nongol di gerbang, bukan di pangkalan
  muncul(dari) { const g = this.L.find(q => q.ke === dari); if (!g) return; Object.assign(bus, { x: g.nx + g.dx * 6 + g.dz * -3 * -1, z: g.nz + g.dz * 6 + g.dx * 3 * -1, h: Math.atan2(-g.dx, -g.dz), vx: 0, vz: 0, f: 0, lat: 0 }); camH = bus.h; ramein(); clearWaysNear(); }
};
