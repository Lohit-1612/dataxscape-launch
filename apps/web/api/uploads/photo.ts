import { uploadToCloudinary } from '../_lib/cloudinary/cloudinary.js';
import { applyCors } from '../_lib/middleware/cors.js';
import { parseJsonBody } from '../_lib/utils/body.js';
import { isValidBase64Image } from '../_lib/validation/request.js';

export default async function handler(req: any, res: any) {
  if (applyCors(req, res, 'POST, OPTIONS')) return;

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = parseJsonBody(req);
    const { dataUrl, filename, folder } = body || {};

    if (!dataUrl || typeof dataUrl !== 'string') {
      return res.status(400).json({ error: 'No dataUrl provided' });
    }

    if (!isValidBase64Image(dataUrl)) {
      return res.status(400).json({ error: 'Invalid base64 DataURL' });
    }

    const uploaded = await uploadToCloudinary({ dataUrl, filename, folder });

    return res.status(200).json({
      success: true,
      url: uploaded.url,
      publicId: uploaded.publicId,
      storage: 'cloudinary',
    });
  } catch (err: any) {
    console.error('[uploads/photo] Cloudinary upload error:', err);
    return res.status(500).json({ error: err?.message || String(err) });
  }
}
