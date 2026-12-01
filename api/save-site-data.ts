import { saveSiteDataToDb } from './_lib/mongodb.js';

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    let body = req.body;
    if (typeof body === 'string' && body.trim().length > 0) {
      body = JSON.parse(body);
    }

    if (!body || typeof body !== 'object') {
      return res.status(400).json({ error: 'Invalid site data payload' });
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
    console.error('[save-site-data] MongoDB write error:', err);
    return res.status(500).json({ error: err?.message || String(err) });
  }
}
