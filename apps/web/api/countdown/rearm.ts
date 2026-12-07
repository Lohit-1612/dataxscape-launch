import { applyCors } from '../_lib/middleware/cors.js';

export default function handler(req: any, res: any) {
  if (applyCors(req, res)) return;

  return res.status(200).json({
    success: true,
    isRunning: false,
    hasStarted: false,
    timestamp: Date.now(),
  });
}
