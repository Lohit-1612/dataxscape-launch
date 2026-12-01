import fs from 'node:fs';
import path from 'node:path';
import { getSiteDataFromDb, saveSiteDataToDb } from './_lib/mongodb.js';

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Cache-Control', 'no-store, max-age=0');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const dbData = await getSiteDataFromDb();
    if (dbData) {
      return res.status(200).json(dbData);
    }

    // Seed from bundled public/site-data.json on first run if available
    const fallbackPath = path.resolve(process.cwd(), 'public/site-data.json');
    if (fs.existsSync(fallbackPath)) {
      const fallbackData = JSON.parse(fs.readFileSync(fallbackPath, 'utf8'));
      saveSiteDataToDb(fallbackData).catch((err) => {
        console.warn('[site-data] Seed to MongoDB note:', err);
      });
      return res.status(200).json(fallbackData);
    }

    return res.status(404).json({ error: 'Site data not found' });
  } catch (err: any) {
    console.error('[site-data] MongoDB read error, falling back to static JSON:', err);
    try {
      const fallbackPath = path.resolve(process.cwd(), 'public/site-data.json');
      if (fs.existsSync(fallbackPath)) {
        const fallbackData = JSON.parse(fs.readFileSync(fallbackPath, 'utf8'));
        return res.status(200).json(fallbackData);
      }
    } catch {}
    return res.status(500).json({ error: err?.message || String(err) });
  }
}
