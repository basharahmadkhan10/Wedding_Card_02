import { getLatestRsvps, insertRsvp } from './_lib/rsvpDb.js';

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') {
    return req.body;
  }
  if (typeof req.body === 'string' && req.body.trim()) {
    return JSON.parse(req.body);
  }
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  return raw ? JSON.parse(raw) : {};
}

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const url = new URL(req.url || '/', 'http://localhost');
      const pageNum = Math.max(1, Number.parseInt(url.searchParams.get('page') ?? '1', 10) || 1);
      const payload = await getLatestRsvps(pageNum);
      return sendJson(res, 200, payload);
    } catch (err) {
      return sendJson(res, 200, {
        items: [],
        totalCount: 0,
        page: 1,
        totalPages: 1,
        dbConnected: false,
        dbReason: err instanceof Error ? err.message : 'unexpected_error',
      });
    }
  }

  if (req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const name = typeof body.name === 'string' ? body.name.trim() : '';
      const dua = typeof body.dua === 'string' ? body.dua.trim() : '';

      if (!name) {
        return sendJson(res, 400, { error: 'Guest name is required' });
      }

      const payload = await insertRsvp(
        name,
        dua || 'BarakAllahu lakuma wa baraka alaykuma wa jama’a baynakuma fi khayr',
      );
      return sendJson(res, 201, payload);
    } catch (err) {
      return sendJson(res, 500, {
        error: err instanceof Error ? err.message : 'Failed to record acceptance',
      });
    }
  }

  res.setHeader('Allow', 'GET, POST');
  return sendJson(res, 405, { error: 'Method Not Allowed' });
}
