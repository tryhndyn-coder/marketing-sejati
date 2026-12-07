// Helper bersama untuk fungsi API (file berawalan _ tidak menjadi endpoint).
import { get } from '@vercel/blob';

export const ACCESS = 'private';

export function readJson(req) {
  if (req.body && typeof req.body === 'object') return Promise.resolve(req.body);
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', c => { raw += c; if (raw.length > 4.4e6) reject(new Error('too_large')); });
    req.on('end', () => { try { resolve(JSON.parse(raw || '{}')); } catch (e) { reject(e); } });
    req.on('error', reject);
  });
}

export function keyOk(req) {
  const want = process.env.REPORT_KEY;
  const got = req.headers['x-report-key'] || new URL(req.url, 'http://x').searchParams.get('key');
  return Boolean(want) && got === want;
}

export async function readBlobText(pathname) {
  const r = await get(pathname, { access: ACCESS, useCache: false });
  if (!r) return null;
  return await new Response(r.stream).text();
}

export const safeId = s => String(s || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40);
