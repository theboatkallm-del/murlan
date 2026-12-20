// Serveri i Murlanit: shërben faqen e lojës dhe lidhjet WebSocket.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import { Room } from './room.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;

const FILES = {
  '/': '../public/index.html',
  '/index.html': '../public/index.html',
  '/app.js': '../public/app.js',
  '/style.css': '../public/style.css',
  '/rules.js': '../shared/rules.js',
};
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' };

const server = http.createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost');
  if (pathname === '/health') { res.writeHead(200, { 'content-type': 'text/plain' }); return res.end('ok'); }
  // Në faqen e zakonshme config.js është bosh; aplikacioni i telefonit ka versionin e vet.
  if (pathname === '/config.js') { res.writeHead(200, { 'content-type': 'text/javascript; charset=utf-8' }); return res.end('// faqja e zakonshme\n'); }
  const rel = FILES[pathname];
  if (!rel) { res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }); return res.end('Nuk u gjet'); }
  try {
    const file = path.join(here, rel);
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)], 'cache-control': 'no-cache' });
    res.end(body);
  } catch {
    res.writeHead(500); res.end();
  }
});

const rooms = new Map();
const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function newCode() {
  let c;
  do c = Array.from({ length: 5 }, () => ALPHA[Math.floor(Math.random() * ALPHA.length)]).join('');
  while (rooms.has(c));
  return c;
}
const cleanName = n => String(n ?? '').replace(/[<>&"'`\u0000-\u001f]/g, '').trim().slice(0, 16) || 'Lojtar';
const send = (ws, m) => ws.readyState === 1 && ws.send(JSON.stringify(m));

const wss = new WebSocketServer({ server, maxPayload: 4096 });

wss.on('connection', ws => {
  ws.isAlive = true;
  ws.on('pong', () => { ws.isAlive = true; });
  ws.on('message', raw => {
    let m;
    try { m = JSON.parse(raw); } catch { return; }
    if (!m || typeof m !== 'object') return;
    try { handle(ws, m); } catch (e) { console.error(e); }
  });
  ws.on('close', () => ws.room?.disconnect(ws));
});

function handle(ws, m) {
  switch (m.t) {
    case 'create': {
      if (ws.room) ws.room.leave(ws);
      const r = new Room(newCode(), () => rooms.delete(r.code));
      rooms.set(r.code, r);
      r.join(ws, cleanName(m.name));
      if (m.solo) r.start();
      return;
    }
    case 'join': {
      const r = rooms.get(String(m.code ?? '').toUpperCase().trim());
      if (!r) return send(ws, { t: 'error', msg: 'Kjo dhomë nuk ekziston. Kontrollo kodin.' });
      if (ws.room === r) return;
      if (ws.room) ws.room.leave(ws);
      return r.join(ws, cleanName(m.name));
    }
    case 'resume': {
      const r = rooms.get(String(m.code ?? ''));
      if (!r || !r.resume(ws, m.token)) send(ws, { t: 'resumeFail' });
      return;
    }
    case 'ping': return send(ws, { t: 'pong' });
    default:
      ws.room?.action(ws, m);
  }
}

// Mbyll lidhjet që nuk përgjigjen më.
const beat = setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.isAlive) { ws.terminate(); continue; }
    ws.isAlive = false;
    ws.ping();
  }
}, 30_000);
wss.on('close', () => clearInterval(beat));

server.listen(PORT, () => console.log(`Murlan po punon në http://localhost:${PORT}`));
