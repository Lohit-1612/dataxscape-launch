import { applyCors } from '../_lib/middleware/cors.js';
import { parseJsonBody } from '../_lib/utils/body.js';

export default function handler(req: any, res: any) {
  if (applyCors(req, res)) return;

  let rem = 53 * 86400;
  let epoch = Date.now() + rem * 1000;

  try {
    const body = parseJsonBody(req);
    if (body?.targetEpoch && typeof body.targetEpoch === 'number') {
      epoch = body.targetEpoch;
      rem = Math.max(0, Math.ceil((epoch - Date.now()) / 1000));
    } else if (body?.targetDate) {
      const t = new Date(body.targetDate).getTime();
      if (!isNaN(t)) {
        epoch = t;
        rem = Math.max(0, Math.ceil((t - Date.now()) / 1000));
      }
    } else if (typeof body?.remainingSeconds === 'number') {
      rem = body.remainingSeconds;
      epoch = Date.now() + rem * 1000;
    }
  } catch {}

  return res.status(200).json({
    success: true,
    isRunning: true,
    hasStarted: true,
    remainingSeconds: rem,
    targetEpoch: epoch,
    timestamp: Date.now(),
  });
}
