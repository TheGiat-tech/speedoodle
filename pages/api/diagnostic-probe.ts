import type { NextApiRequest, NextApiResponse } from 'next';
import { randomBytes } from 'node:crypto';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Cache-Control', 'private, no-store, max-age=0');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).end();
  }
  const size = req.query.load === '1' ? 1024 * 1024 : 16;
  res.setHeader('Content-Type', 'application/octet-stream');
  res.setHeader('Content-Length', size);
  // Synthetic bytes only. No application-side persistence or logging.
  return res.status(200).end(randomBytes(size));
}
