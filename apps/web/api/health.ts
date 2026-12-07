import { applyCors } from './_lib/middleware/cors.js';

export default function handler(req: any, res: any) {
  if (applyCors(req, res, 'GET, OPTIONS')) return;

  return res.status(200).json({
    status: 'ok',
    service: 'dataxscape-web-api',
    timestamp: Date.now(),
  });
}
