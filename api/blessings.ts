import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getBlessingsCount, incrementBlessingsCount } from './_lib/rsvpDb.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'GET') {
    try {
      const payload = await getBlessingsCount();
      return res.status(200).json(payload);
    } catch {
      return res.status(200).json({ count: 100, dbConnected: false });
    }
  }

  if (req.method === 'POST') {
    try {
      const payload = await incrementBlessingsCount();
      return res.status(200).json(payload);
    } catch {
      return res.status(500).json({ error: 'Failed to increment blessings' });
    }
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ error: 'Method Not Allowed' });
}
