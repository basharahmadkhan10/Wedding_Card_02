import type { IncomingMessage, ServerResponse } from 'node:http';
import { getBlessingsCount, incrementBlessingsCount } from './_lib/rsvpDb.js';

function sendJson(res: ServerResponse, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method === 'GET') {
    try {
      const payload = await getBlessingsCount();
      return sendJson(res, 200, payload);
    } catch (err) {
      return sendJson(res, 200, {
        count: 100,
        dbConnected: false,
        dbReason: err instanceof Error ? err.message : 'unexpected_error',
      });
    }
  }

  if (req.method === 'POST') {
    try {
      const payload = await incrementBlessingsCount();
      return sendJson(res, 200, payload);
    } catch (err) {
      return sendJson(res, 500, {
        error: err instanceof Error ? err.message : 'Failed to increment blessings',
      });
    }
  }

  res.setHeader('Allow', 'GET, POST');
  return sendJson(res, 405, { error: 'Method Not Allowed' });
}
