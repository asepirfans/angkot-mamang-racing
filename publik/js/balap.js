// ===== Pembalap: mobil semua peserta SAMA PERSIS sama punya pemain (laju, tarikan, rem, ban, NOS). Yang beda cuma cara nyetirnya =====
// start = reaksi lampu, tikung = laju di tikungan, rem = seberapa telat ngerem, tenang = jarang oleng / salah
const SKILL = {
  'Mang Dadang': [.95, .34, .3, .36, 'Start kilat, tikungan panik'], 'Kang Cecep': [.4, .44, .5, .74, 'Kalem, jarang salah'], 'Bang Togar': [.72, .56, .36, .46, 'Nekat, ngerem telat'],
  'Teh Neneng': [.5, .86, .62, .68, 'Ratu tikungan'], 'Mas Joko': [.64, .68, .86, .86, 'Rapi dari awal sampai finis']
};
const NSK = ['Start', 'Tikungan', 'Rem', 'Tenang'];
const skillRata = s => (s[0] * .5 + s[1] * 1.5 + s[2] + s[3]) / 4;
// kelas balapan bikin semua lebih fokus; duel: satu angka buat semuanya
function skillBuat(r, R) { const k = R.duel ? R.skill !== undefined ? R.skill : .55 : null; if (k !== null) return [k, k, k, k].map((v, i) => clamp(v + [.04, .02, -.02, 0][i], .05, 1)); const t = (R.arena ? [-.26, -.15, -.02] : [-.38, -.25, -.16])[clamp(R.arena ? R.cir : +R.id || 0, 0, 2)]; return (SKILL[r.n] || [.5, .5, .5, .5]).slice(0, 4).map(v => clamp(v + t, .05, 1)); }
const mobilSama = () => { const p = perf(); return { max: p.max, acc: p.acc, grip: p.grip, brake: p.brake }; };
function supirBaru(q) { const s = q.map((v, i) => i ? Math.pow(v, 1.9) : v);   // skill tengah-tengah dibikin manusiawi, cuma yang bener-bener jago yang rapi
  return { s, lag: (1 - s[0]) * .85 + rnd(.12), et: 0, err: 0, lift: 0, salah: 1, nos: 1, pakai: 0, sisi: 0, sT: 0, keluar: 0 }; }
// satu langkah nyetir. aman = laju yang diminta jalan di depan; lurus = jarak lurus tersisa
function setir(c, o, tx, tz, aman, lurus, P, dt, lain) {
  const s = o.s; if (o.lag > 0) { o.lag -= dt; return stepCar(c, dt, 0, 0, false, P); }
  if ((o.et -= dt) < 0) { o.et = rnd(.5, 1.3); o.err = rnd(-1, 1) * (1 - s[3]) * .15; if (Math.random() < (1 - s[3]) * .5) o.lift = rnd(.3, .9); } o.lift -= dt;
  const sn = Math.sin(c.h), cs = Math.cos(c.h); let g = 0; o.sT -= dt;   // nyalip: pindah jalur kalau ada yang ngehalangin
  for (const e of lain) { if (e === c) continue; const dx = e.x - c.x, dz = e.z - c.z, al = dx * sn + dz * cs, la = -dx * cs + dz * sn; if (al < .5 || al > 13 || Math.abs(la) > 2.2) continue; if (o.sT <= 0) { o.sisi = la > 0 ? 1 : -1; o.sT = .9; } g = o.sisi * .15; if (Math.abs(la) < 1.75 && c.f > e.f) aman = Math.min(aman, Math.max(2, e.f) + Math.max(0, al - 4.9) * 1.1); }   // jaga jarak, nggak nyeruduk yang lagi ngerem
  const d = wrap(Math.atan2(tx - c.x, tz - c.z) - c.h) + o.err + (Math.abs(aman - P.max) < 3 ? g : g * .5), ad = Math.abs(d), v = Math.min(P.max, aman) * (1 - Math.min(.72, ad * lerp(1.15, .42, s[1]))); let thr = c.f < v ? 1 : c.f > v + 1.2 ? -lerp(.6, 1, s[2]) : 0, st = clamp(-d * 2.4, -1, 1); if (o.lift > 0 && thr > 0) thr = 0; if (ad > .35) o.keluar = (1 - s[1]) * 1.5; else if ((o.keluar -= dt) > 0 && thr > 0) thr = Math.min(thr, .4);   // yang cupu ragu ngegas pas keluar tikungan
  let Q = P; if (G.perf.nos) { if (!o.pakai && o.nos >= 1 && lurus > lerp(70, 38, s[2]) && ad < .12 && c.f > P.max * .55) o.pakai = 1; if (o.pakai) { o.nos -= dt / 2.6; Q = { ...P, max: P.max + 8, acc: P.acc + 13 }; if (v > P.max - .5) thr = 1; if (o.nos <= 0 || lurus < 24) o.pakai = 0; puff(c.x - sn * 2.4, .35, c.z - cs * 2.4, pick(['#4aa8ff', '#ff9a3c']), .8, .25, .9); } else o.nos = Math.min(1, o.nos + dt / 15); }
  if (c.rev > 0) { c.rev -= dt; thr = -1; st = -st; } else if (Math.abs(c.f) < 1.2) { if ((c.stuck += dt) > 1.1) { c.stuck = 0; c.rev = .8; } } else c.stuck = 0; return stepCar(c, dt, thr, st, false, Q);
}
// jalan kota: ngikutin garis jalannya, ngerem sebelum tikungan sesuai jago-nya, lalu gas lagi. J = garis (titik tiap 2 m), g = geser ke samping
function setirKota(c, o, J, P, dt, lain, g = 0) {
  const s = o.s, n = J.P.length, q = tol.cari(J, c.x, c.z, o.si); o.si = q.si; const w = i => J.tutup ? (i % n + n) % n : clamp(i, 0, n - 1), i0 = Math.round(q.si); let aman = P.max, lurus = 90; const blok = Math.floor(q.si / 40); if (o.titik !== blok) { o.titik = blok; o.salah = Math.random() < (1 - s[3]) * .24 ? 1.35 : 1; }
  const v0 = lerp(5.6, 11.8, s[1]) * Math.pow(P.grip / 5.8, .35) * o.salah;
  for (let k = 1; k < 46; k += 2) { const a = J.P[w(i0 + k)], b = J.P[w(i0 + k + 4)], be = Math.abs(wrap(Math.atan2(b.tx, b.tz) - Math.atan2(a.tx, a.tz))), R = 8 / Math.max(be, .001); if (R > 90) continue; const v = v0 * Math.sqrt(Math.max(R, 7) / 10); if (v > P.max) continue; const d = Math.max(0, k * 2 - 3 - c.f * (1 - s[2]) * .6); aman = Math.min(aman, Math.sqrt(v * v + 2 * P.brake * lerp(.12, .62, s[2]) * d)); if (v < P.max * .7) lurus = Math.min(lurus, k * 2); }
  const t = tol.titik(J, q.si + (5.5 + Math.abs(c.f) * .42) / 2, clamp(g, -3.6, 3.6)); return setir(c, o, t.x, t.z, aman, lurus, P, dt, lain);
}
const binSk = v => { const n = clamp(Math.round(v * 5), 1, 5); return `<span class="bin" aria-label="Skill ${n} dari 5">${'★'.repeat(n)}<i>${'★'.repeat(5 - n)}</i></span>`; };
const skillKelas = R => { const v = RIVALS.map(r => skillRata(skillBuat(r, R))); return `<p class="mut">Mobil semua setara punyamu. Skill lawan ${binSk(v.reduce((a, b) => a + b, 0) / v.length)}</p>`; };
const daftarSkill = () => `<h3>Skill pembalap</h3><p>Pas balapan, laju semua mobil sama persis. Yang diadu cuma cara nyetirnya.</p><div class="skl">${RIVALS.map(r => { const s = SKILL[r.n]; return `<article><h4>${r.n}</h4><p>${s[4]}</p>${NSK.map((n, i) => `<div><span>${n}</span>${bar(s[i] * 100)}</div>`).join('')}</article>`; }).join('')}</div>`;
