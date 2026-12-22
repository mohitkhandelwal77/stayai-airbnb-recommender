import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import url from 'node:url';
const root = path.dirname(url.fileURLToPath(import.meta.url)); const out = path.resolve(root, 'out'); fs.mkdirSync(out, { recursive: true });
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.jpg': 'image/jpeg', '.png': 'image/png' };
http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  if (req.method === 'POST' && u.pathname === '/save') { const name = path.basename(u.searchParams.get('name') || 'out.bin'); const ch = []; req.on('data', c => ch.push(c)); req.on('end', () => { fs.writeFileSync(path.join(out, name), Buffer.concat(ch)); res.end('ok'); }); return; }
  let p = path.join(root, decodeURIComponent(u.pathname)); if (!p.startsWith(root)) { res.statusCode = 403; return res.end(); }
  fs.stat(p, (e, st) => { if (e || !st.isFile()) { res.statusCode = 404; return res.end('nf'); } const size = st.size, range = req.headers.range, t = types[path.extname(p)] || 'application/octet-stream';
    if (range) { const [s, en] = range.replace('bytes=', '').split('-'); const a = +s, b = en ? +en : size - 1; res.writeHead(206, { 'Content-Type': t, 'Content-Range': `bytes ${a}-${b}/${size}`, 'Accept-Ranges': 'bytes', 'Content-Length': b - a + 1 }); fs.createReadStream(p, { start: a, end: b }).pipe(res); }
    else { res.writeHead(200, { 'Content-Type': t, 'Content-Length': size, 'Accept-Ranges': 'bytes' }); fs.createReadStream(p).pipe(res); } });
}).listen(8765, () => console.log('serving 8765'));
