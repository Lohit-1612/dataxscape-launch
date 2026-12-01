import { uploadToCloudinary } from './_lib/cloudinary.js';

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

    const { dataUrl, filename, folder } = body || {};
    if (!dataUrl || typeof dataUrl !== 'string') {
      return res.status(400).json({ error: 'No dataUrl provided' });
    }

    if (!/^data:([^;]+);base64,(.+)$/.test(dataUrl)) {
      return res.status(400).json({ error: 'Invalid base64 DataURL' });
    }

    const uploaded = await uploadToCloudinary({
      dataUrl,
      filename,
      folder,
    });

    return res.status(200).json({
      success: true,
      url: uploaded.url,
      publicId: uploaded.publicId,
      storage: 'cloudinary',
    });
  } catch (err: any) {
    console.error('[upload-photo] Cloudinary upload error:', err);
    return res.status(500).json({ error: err?.message || String(err) });
  }
}
