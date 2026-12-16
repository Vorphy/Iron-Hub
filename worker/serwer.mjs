// Statystyki Iron Hub na własnym serwerze: ten sam kod co Worker (src/index.ts), ale na Node i SQLite zamiast Cloudflare i D1.
// Uruchamia systemd (ironhub-stats), słucha tylko lokalnie; nginx przekazuje tu https://ironhub.jgd.waw.pl/stats/*.
// Zmienne: PORT, DB_PATH, ADMIN_TOKEN, ALLOWED_ORIGINS. Wymaga Node 22.18+ (czyta TypeScript bez kompilacji).
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import worker from './src/index.ts';

const { PORT = '8100', DB_PATH = 'stats.sqlite', ADMIN_TOKEN = '', ALLOWED_ORIGINS = '' } = process.env;
const MAX_BODY = 4096;

const sqlite = new DatabaseSync(DB_PATH);
sqlite.exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;');
sqlite.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));

// Tyle z interfejsu D1, ile używa src/index.ts.
const statement = (sql, values = []) => ({
  bind: (...v) => statement(sql, v),
  run: async () => sqlite.prepare(sql).run(...values),
  all: async () => ({ results: sqlite.prepare(sql).all(...values) }),
});
const env = { DB: { prepare: (sql) => statement(sql) }, ADMIN_TOKEN, ALLOWED_ORIGINS };

async function readBody(req) {
  const parts = [];
  let size = 0;
  for await (const part of req) {
    size += part.length;
    if (size > MAX_BODY) return null;
    parts.push(part);
  }
  return Buffer.concat(parts);
}

createServer(async (req, res) => {
  try {
    const body = req.method === 'GET' || req.method === 'HEAD' ? undefined : await readBody(req);
    if (body === null) return res.writeHead(413).end();
    const request = new Request(`http://localhost${req.url}`, { method: req.method, headers: req.headers, body });
    const response = await worker.fetch(request, env);
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(Buffer.from(await response.arrayBuffer()));
  } catch (e) {
    console.error(e);
    if (!res.headersSent) res.writeHead(500);
    res.end();
  }
}).listen(Number(PORT), '127.0.0.1', () => console.log(`statystyki: 127.0.0.1:${PORT}, baza ${DB_PATH}`));
