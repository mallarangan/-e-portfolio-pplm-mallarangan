/* =========================================================
   Server lokal E-Portofolio PPL
   Jalankan:  node server.js   (buka http://localhost:5173)

   Server ini juga meniru API cloud /api/portfolio dan menyimpan
   data ke folder data/ sehingga teks, dokumen, dan dokumentasi
   tetap ada saat aplikasi dijalankan ulang secara lokal.
   ========================================================= */

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 5173;
const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, 'data');
const META_DIR = path.join(DATA_DIR, 'meta');
const CHUNK_DIR = path.join(DATA_DIR, 'chunks');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.woff2': 'font/woff2'
};

const MIME_API = {
  json: 'application/json; charset=utf-8',
  bin: 'application/octet-stream'
};

const PRIVATE_PREFIX = ['/data', '/node_modules', '/netlify', '/.git', '/.netlify'];

function sendJson(res, body, status) {
  res.writeHead(status || 200, {
    'Content-Type': MIME_API.json,
    'Cache-Control': 'no-store'
  });
  res.end(JSON.stringify(body));
}

function safeId(value) {
  const id = String(value || '');
  return /^[A-Za-z0-9._-]{1,140}$/.test(id) ? id : '';
}

function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    return fallback;
  }
}

function writeJson(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(value));
}

function readBody(req, limit) {
  const max = limit || 20 * 1024 * 1024;
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > max) {
        reject(new Error('Ukuran data terlalu besar'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

function chunkPath(id, index) {
  return path.join(CHUNK_DIR, id, String(index));
}

async function handleApi(req, res, url) {
  const q = url.searchParams;

  try {
    /* ----------------------------- GET ----------------------------- */
    if (req.method === 'GET') {
      if (q.has('meta')) {
        const id = safeId(q.get('meta'));
        if (!id) return sendJson(res, { ok: false, error: 'ID tidak valid' }, 400);
        const meta = readJson(path.join(META_DIR, id + '.json'), null);
        if (!meta) return sendJson(res, { ok: false, error: 'Berkas tidak ditemukan' }, 404);
        return sendJson(res, meta);
      }

      if (q.has('file')) {
        const id = safeId(q.get('file'));
        const idx = Number(q.get('chunk') || 0);
        if (!id || !Number.isInteger(idx) || idx < 0) {
          return sendJson(res, { ok: false, error: 'Parameter tidak valid' }, 400);
        }
        const file = chunkPath(id, idx);
        if (!fs.existsSync(file)) {
          return sendJson(res, { ok: false, error: 'Potongan berkas tidak ditemukan' }, 404);
        }
        const data = fs.readFileSync(file);
        res.writeHead(200, {
          'Content-Type': MIME_API.bin,
          'Content-Length': data.length,
          'Cache-Control': 'public, max-age=31536000, immutable'
        });
        return res.end(data);
      }

      const data = readJson(path.join(DATA_DIR, 'portfolio.json'), null);
      return sendJson(res, data);
    }

    /* ----------------------- POST: unggah ------------------------- */
    if (req.method === 'POST' && q.has('upload')) {
      const id = safeId(q.get('upload'));
      const idx = Number(q.get('chunk') || 0);
      if (!id || !Number.isInteger(idx) || idx < 0) {
        return sendJson(res, { ok: false, error: 'Parameter tidak valid' }, 400);
      }

      const body = await readBody(req, 8 * 1024 * 1024);
      if (!body.length) return sendJson(res, { ok: false, error: 'Isi berkas kosong' }, 400);

      const target = chunkPath(id, idx);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, body);

      if (q.get('last') === '1') {
        const total = Number(req.headers['x-file-chunks'] || idx + 1);
        const meta = {
          id: id,
          name: decodeURIComponent(req.headers['x-file-name'] || 'berkas'),
          type: req.headers['x-file-type'] || 'application/octet-stream',
          size: Number(req.headers['x-file-size'] || 0),
          chunks: total,
          savedAt: Date.now()
        };
        writeJson(path.join(META_DIR, id + '.json'), meta);
        return sendJson(res, { ok: true, meta: meta });
      }

      return sendJson(res, { ok: true, chunk: idx });
    }

    /* ------------------- POST: simpan portofolio ------------------ */
    if (req.method === 'POST') {
      const raw = await readBody(req, 8 * 1024 * 1024);
      let body;
      try {
        body = JSON.parse(raw.toString('utf8'));
      } catch (e) {
        return sendJson(res, { ok: false, error: 'Body bukan JSON yang valid' }, 400);
      }
      if (!body || typeof body !== 'object') {
        return sendJson(res, { ok: false, error: 'Body tidak valid' }, 400);
      }
      if (!body.updatedAt) body.updatedAt = Date.now();
      body.savedAt = Date.now();
      writeJson(path.join(DATA_DIR, 'portfolio.json'), body);
      return sendJson(res, { ok: true, updatedAt: body.updatedAt });
    }

    /* ---------------------------- DELETE -------------------------- */
    if (req.method === 'DELETE' && q.has('file')) {
      const id = safeId(q.get('file'));
      if (!id) return sendJson(res, { ok: false, error: 'ID tidak valid' }, 400);
      const metaFile = path.join(META_DIR, id + '.json');
      const meta = readJson(metaFile, null);
      const total = meta && meta.chunks ? meta.chunks : 1;
      for (let i = 0; i < total; i++) {
        try {
          fs.unlinkSync(chunkPath(id, i));
        } catch (e) {
          /* potongan mungkin sudah tidak ada */
        }
      }
      try {
        fs.rmSync(path.join(CHUNK_DIR, id), { recursive: true, force: true });
      } catch (e) {
        /* abaikan */
      }
      try {
        fs.unlinkSync(metaFile);
      } catch (e) {
        /* abaikan */
      }
      return sendJson(res, { ok: true });
    }

    return sendJson(res, { ok: false, error: 'Metode atau parameter tidak didukung' }, 400);
  } catch (err) {
    return sendJson(res, { ok: false, error: err && err.message ? err.message : String(err) }, 500);
  }
}

http
  .createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const pathname = decodeURIComponent(url.pathname);

    if (pathname === '/api/portfolio') {
      handleApi(req, res, url);
      return;
    }

    let rel = pathname === '/' ? '/index.html' : pathname;

    for (const prefix of PRIVATE_PREFIX) {
      if (rel === prefix || rel.indexOf(prefix + '/') === 0) {
        res.writeHead(404, { 'Content-Type': MIME['.html'] });
        res.end('<h1>404</h1><p>Berkas tidak ditemukan.</p>');
        return;
      }
    }

    const filePath = path.join(ROOT, path.normalize(rel).replace(/^([/\\])+/, ''));
    if (!filePath.startsWith(ROOT)) {
      res.writeHead(403).end('Forbidden');
      return;
    }

    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404, { 'Content-Type': MIME['.html'] });
        res.end('<h1>404</h1><p>Berkas tidak ditemukan: ' + rel + '</p>');
        return;
      }
      res.writeHead(200, {
        'Content-Type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
        'Cache-Control': 'no-cache'
      });
      res.end(data);
    });
  })
  .listen(PORT, () => {
    console.log('E-Portofolio PPL berjalan di http://localhost:' + PORT);
  });
