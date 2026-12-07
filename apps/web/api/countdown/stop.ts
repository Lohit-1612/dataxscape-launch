import { applyCors } from '../_lib/middleware/cors.js';
import { parseJsonBody } from '../_lib/utils/body.js';

export default function handler(req: any, res: any) {
  if (applyCors(req, res)) return;

  let rem = 41 * 86400 + 21 * 3600 + 20 * 60 + 47;
  try {
    const body = parseJsonBody(req);
    if (body && typeof body.remainingSeconds === 'number') {
      rem = body.remainingSeconds;
    }
  } catch {}

  return res.status(200).json({
    success: true,
    isRunning: false,
    hasStarted: true,
    remainingSeconds: rem,
    timestamp: Date.now(),
  });
}
