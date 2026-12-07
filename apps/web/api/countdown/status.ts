import { applyCors } from '../_lib/middleware/cors.js';

export default function handler(req: any, res: any) {
  if (applyCors(req, res)) return;

  return res.status(200).json({
    status: 'ok',
    message: 'DataXscape 2K27 Countdown API (Cloud Sync Active via MQTT WSS)',
    timestamp: Date.now(),
  });
}
