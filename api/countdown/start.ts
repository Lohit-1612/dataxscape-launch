export default function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  let rem = 53 * 86400;
  let epoch = Date.now() + rem * 1000;

  try {
    let body = req.body;
    if (typeof body === 'string' && body.trim().length > 0) {
      body = JSON.parse(body);
    }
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
