import { saveSiteDataToDb } from '../_lib/database/mongodb.js';
import { applyCors } from '../_lib/middleware/cors.js';
import { parseJsonBody } from '../_lib/utils/body.js';
import { isPlainObject } from '../_lib/validation/request.js';

export default async function handler(req: any, res: any) {
  if (applyCors(req, res, 'POST, OPTIONS')) return;

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = parseJsonBody(req);
    if (!isPlainObject(body)) {
      return res.status(400).json({ error: 'Invalid site data payload' });
    }

    if (isPlainObject(body.countdown) && !body.countdown.updatedAt) {
      body.countdown.updatedAt = Date.now();
    }

    const saved = await saveSiteDataToDb(body);
    if (!saved) {
      return res.status(500).json({ error: 'MONGODB_URI is not configured' });
    }

    return res.status(200).json({
      success: true,
      storage: 'mongodb',
      message: 'Saved to MongoDB Atlas successfully',
    });
  } catch (err: any) {
    console.error('[site-data/save] MongoDB write error:', err);
    return res.status(500).json({ error: err?.message || String(err) });
  }
}
