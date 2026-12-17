import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getLatestRsvps, insertRsvp } from './_lib/rsvpDb.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'GET') {
    try {
      const rawPage = Array.isArray(req.query.page) ? req.query.page[0] : req.query.page;
      const pageNum = Math.max(1, Number.parseInt(String(rawPage ?? '1'), 10) || 1);
      const payload = await getLatestRsvps(pageNum);
      return res.status(200).json(payload);
    } catch {
      return res.status(200).json({
        items: [],
        totalCount: 0,
        page: 1,
        totalPages: 1,
        dbConnected: false,
      });
    }
  }

  if (req.method === 'POST') {
    try {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      const name = typeof body?.name === 'string' ? body.name.trim() : '';
      const dua = typeof body?.dua === 'string' ? body.dua.trim() : '';

      if (!name) {
        return res.status(400).json({ error: 'Guest name is required' });
      }

      const payload = await insertRsvp(
        name,
        dua || 'BarakAllahu lakuma wa baraka alaykuma wa jama’a baynakuma fi khayr',
      );
      return res.status(201).json(payload);
    } catch {
      return res.status(500).json({ error: 'Failed to record acceptance' });
    }
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ error: 'Method Not Allowed' });
}
