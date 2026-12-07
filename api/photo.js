// GET /api/photo?p=foto/...&key=... — tampilkan foto dari store privat.
import { get } from '@vercel/blob';
import { ACCESS, keyOk } from './_lib.js';

export default async function handler(req, res) {
  if (!keyOk(req)) return res.status(401).end();
  const p = new URL(req.url, 'http://x').searchParams.get('p') || '';
  if (!/^foto\/[\w.-]+$/.test(p)) return res.status(400).end();
  const r = await get(p, { access: ACCESS });
  if (!r) return res.status(404).end();
  res.setHeader('Content-Type', 'image/jpeg');
  res.setHeader('Cache-Control', 'private, max-age=86400');
  res.status(200).send(Buffer.from(await new Response(r.stream).arrayBuffer()));
}
