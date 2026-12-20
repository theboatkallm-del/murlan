// Përgatit dosjen www/ për aplikacionin: kopjon faqen e lojës dhe shkruan config.js
// me adresën e serverit nga server.json (ose nga MURLAN_URL).
import { cp, mkdir, rm, readFile, writeFile } from 'node:fs/promises';

const here = new URL('.', import.meta.url);
const www = new URL('www/', here);
const cfg = JSON.parse(await readFile(new URL('server.json', here), 'utf8'));
const url = String(process.env.MURLAN_URL || cfg.url || '').trim().replace(/\/+$/, '');

if (!/^https:\/\/[^/\s]+$/.test(url) || url.includes('VENDOS')) {
  console.error('Vendos adresën e serverit (p.sh. https://murlan.onrender.com) te mobile/server.json.');
  process.exit(1);
}

await rm(www, { recursive: true, force: true });
await mkdir(www, { recursive: true });
await cp(new URL('../public/', here), www, { recursive: true });
await cp(new URL('../shared/rules.js', here), new URL('rules.js', www));
await writeFile(new URL('config.js', www),
  `window.MURLAN_SERVER = ${JSON.stringify(url.replace(/^https:/, 'wss:'))};\n` +
  `window.MURLAN_WEB = ${JSON.stringify(url)};\n`);
console.log('www/ gati, serveri:', url);
