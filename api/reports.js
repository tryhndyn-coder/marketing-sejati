// GET /api/reports — semua laporan untuk supervisor (butuh kode akses REPORT_KEY).
import { list } from '@vercel/blob';
import { keyOk, readBlobText } from './_lib.js';

export default async function handler(req, res) {
  if (!keyOk(req)) return res.status(401).json({ error: 'Kode akses salah.' });
  const blobs = [];
  let cursor;
  do {
    const r = await list({ prefix: 'laporan/', cursor, limit: 1000 });
    blobs.push(...r.blobs);
    cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor && blobs.length < 3000);
  const out = [];
  for (let i = 0; i < blobs.length; i += 20) {
    const part = await Promise.all(blobs.slice(i, i + 20).map(b => readBlobText(b.pathname).then(t => { try { return JSON.parse(t); } catch { return null; } }).catch(() => null)));
    out.push(...part.filter(Boolean));
  }
  out.sort((a, b) => String(b.at).localeCompare(String(a.at)));
  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({ reports: out });
}
