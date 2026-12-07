// POST /api/report — simpan satu laporan kunjungan (JSON + foto) ke Vercel Blob.
import { put } from '@vercel/blob';
import { ACCESS, readJson, safeId } from './_lib.js';

export const config = { maxDuration: 30 };

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  let body;
  try { body = await readJson(req); } catch { return res.status(413).json({ error: 'Laporan terlalu besar atau rusak.' }); }
  const v = body.visit, c = body.customer || {};
  const id = safeId(v && v.id);
  if (!id || !v.who) return res.status(400).json({ error: 'Data laporan tidak lengkap.' });

  // Unggah foto baru (data URL); foto yang sudah berupa path dibiarkan.
  const photos = [];
  for (const [i, p] of (v.photos || []).slice(0, 6).entries()) {
    if (typeof p === 'string' && p.startsWith('data:image/')) {
      const buf = Buffer.from(p.split(',')[1] || '', 'base64');
      if (buf.length > 2.5e6) continue;
      const b = await put(`foto/${id}-${i}-${Date.now()}.jpg`, buf, { access: ACCESS, contentType: 'image/jpeg', addRandomSuffix: true });
      photos.push(b.pathname);
    } else if (typeof p === 'string' && p.startsWith('foto/')) photos.push(p);
  }

  const record = {
    ...v, id, photos,
    customer: { name: c.name, phone: c.phone, seg: c.seg, jab: c.jab, desa: c.desa, kec: c.kec, kab: c.kab, det: c.det, pin: c.pin },
    receivedAt: new Date().toISOString(),
  };
  await put(`laporan/${id}.json`, JSON.stringify(record), { access: ACCESS, contentType: 'application/json', addRandomSuffix: false, allowOverwrite: true });
  return res.status(200).json({ ok: true, photos, receivedAt: record.receivedAt });
}
