// Server Angkot Mamang Racing: nyajiin game-nya (folder publik) sekaligus jadi perantara Mabar dan stik HP.
// Nggak nyimpen data apa pun. Semua room cuma ada di memori selama orangnya masih nyambung.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { fileURLToPath } from 'node:url'; import { randomBytes } from 'node:crypto'; import { WebSocketServer } from 'ws';
const AKAR = process.env.PUBLIK || path.join(path.dirname(fileURLToPath(import.meta.url)), 'publik'), PORT = +process.env.PORT || 8080;
const ASAL = (process.env.ASAL || '').split(',').map(s => s.trim()).filter(Boolean);   // opsional: alamat lain yang boleh nyambung, misalnya https://game.contoh.id
const JENIS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.ico': 'image/x-icon' }, KEMPES = new Set(['.webmanifest', '.html', '.js', '.css', '.json', '.svg', '.txt']), simpan = new Map();
const srv = http.createServer((q, s) => {
  if (q.method !== 'GET' && q.method !== 'HEAD') { s.writeHead(405); return s.end(); } let p; try { p = decodeURIComponent(new URL(q.url, 'http://x').pathname); } catch { s.writeHead(400); return s.end(); } if (p === '/sehat') { s.writeHead(200); return s.end('ok'); } if (p.endsWith('/')) p += 'index.html';
  const f = path.normalize(path.join(AKAR, p)); if (!f.startsWith(AKAR + path.sep) || p.includes('\0')) { s.writeHead(403); return s.end(); }
  fs.stat(f, (e, st) => {
    if (e || !st.isFile()) { s.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }); return s.end('Nggak ketemu'); } const x = path.extname(f).toLowerCase(), tag = `"${st.size.toString(36)}-${Math.floor(st.mtimeMs).toString(36)}"`, h = { 'content-type': JENIS[x] || 'application/octet-stream', etag: tag, 'x-content-type-options': 'nosniff', 'cache-control': 'no-cache' }; if (q.headers['if-none-match'] === tag) { s.writeHead(304, h); return s.end(); }
    if (KEMPES.has(x) && /\bgzip\b/.test(q.headers['accept-encoding'] || '')) { h['content-encoding'] = 'gzip'; h.vary = 'accept-encoding'; const c = simpan.get(f); const kirim = b => { h['content-length'] = b.length; s.writeHead(200, h); s.end(q.method === 'HEAD' ? undefined : b); }; if (c && c.tag === tag) return kirim(c.b); return fs.readFile(f, (e2, b) => { if (e2) { s.writeHead(500); return s.end(); } zlib.gzip(b, { level: 6 }, (e3, z) => { if (e3) { s.writeHead(500); return s.end(); } simpan.set(f, { tag, b: z }); kirim(z); }); }); }
    h['content-length'] = st.size; s.writeHead(200, h); if (q.method === 'HEAD') return s.end(); fs.createReadStream(f).on('error', () => s.destroy()).pipe(s);
  });
});
// ---- room ----
const R = new Map(), NAMA = /^(lobi|(stik|mbr)-\d{4})$/, MAKS = n => n === 'lobi' ? 2000 : n.startsWith('stik') ? 6 : 10, BESAR = 4096;
const wss = new WebSocketServer({ noServer: true, maxPayload: 8192 });
srv.on('upgrade', (q, sok, kep) => {
  const tolak = k => { sok.write(`HTTP/1.1 ${k}\r\nConnection: close\r\n\r\n`); sok.destroy(); }; if (!/\/ruang$/.test((q.url || '').split('?')[0])) return tolak('404 Not Found'); let as = ''; try { as = new URL(q.headers.origin || '').host; } catch { } const host = q.headers['x-forwarded-host'] || q.headers.host; if (as !== host && !ASAL.includes(q.headers.origin)) return tolak('403 Forbidden'); if (wss.clients.size >= 2000) return tolak('503 Service Unavailable'); wss.handleUpgrade(q, sok, kep, w => wss.emit('connection', w));
});
const kirim = (w, o) => { if (w.readyState === 1 && w.bufferedAmount < 262144) w.send(typeof o === 'string' ? o : JSON.stringify(o)); };
const umumin = (r, dari, f) => { const K = R.get(r); if (K) for (const w of K.keys()) if (w !== dari) kirim(w, f(w)); };
const keluar = (w, r) => { const K = R.get(r); if (!K || !K.delete(w)) return; w.R.delete(r); if (!K.size) R.delete(r); else umumin(r, w, () => JSON.stringify({ t: 'pergi', r, id: w.id })); };
// lobi rame: kabarnya cukup dikirim sesekali, bukan tiap ada yang gerak
const lobiKotor = new Set(); setInterval(() => { if (!lobiKotor.size) return; const L = [...lobiKotor]; lobiKotor.clear(); for (const w of L) { const K = R.get('lobi'), p = K && K.get(w); if (p) umumin('lobi', w, v => ({ t: 'k', r: 'lobi', id: w.id, me: v.d && v.d === w.d ? 1 : 0, p })); } }, 250);
wss.on('connection', w => {
  w.id = randomBytes(8).toString('hex'); w.R = new Set(); w.d = ''; w.hidup = true; w.jatah = 90; w.on('pong', () => { w.hidup = true; }); w.on('error', () => { });
  w.on('message', (b, bin) => {
    if (bin || --w.jatah < 0) { if (w.jatah < -400) w.terminate(); return; } let m; try { m = JSON.parse(b); } catch { return; } if (!m || typeof m !== 'object') return;
    if (m.t === 'halo') { if (typeof m.d === 'string' && /^[0-9a-f]{24}$/.test(m.d)) w.d = m.d; return kirim(w, { t: 'aku', id: w.id }); } const r = m.r; if (typeof r !== 'string' || !NAMA.test(r)) return;
    if (m.t === 'masuk') { let K = R.get(r); if (!K) R.set(r, K = new Map()); if (!K.has(w)) { if (K.size >= MAKS(r) || w.R.size >= 4) return kirim(w, { t: 'penuh', r }); K.set(w, {}); w.R.add(r); } const A = []; for (const [v, p] of K) if (v !== w && Object.keys(p).length) A.push([v.id, v.d && v.d === w.d ? 1 : 0, p]); return kirim(w, { t: 'isi', r, A }); }
    if (m.t === 'keluar') return keluar(w, r); if (m.t === 'k') { const K = R.get(r); if (!K || !K.has(w) || !m.p || typeof m.p !== 'object' || Array.isArray(m.p) || JSON.stringify(m.p).length > BESAR) return; K.set(w, m.p); if (r === 'lobi') return lobiKotor.add(w); umumin(r, w, v => ({ t: 'k', r, id: w.id, me: v.d && v.d === w.d ? 1 : 0, p: m.p })); }
  });
  w.on('close', () => { lobiKotor.delete(w); for (const r of [...w.R]) keluar(w, r); });
});
setInterval(() => { for (const w of wss.clients) w.jatah = Math.min(90, Math.max(w.jatah, 0) + 60); }, 1000);
setInterval(() => { for (const w of wss.clients) { if (!w.hidup) { w.terminate(); continue; } w.hidup = false; w.ping(); } }, 20000);
srv.listen(PORT, () => console.log(`Angkot Mamang Racing jalan di http://localhost:${PORT}`));
