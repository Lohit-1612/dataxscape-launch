import crypto from 'node:crypto';

export interface CloudinaryConfig {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
}

export interface CloudinaryUploadParams {
  dataUrl: string;
  filename?: string;
  folder?: string;
  env?: Record<string, string | undefined>;
}

export interface CloudinaryUploadResult {
  url: string;
  publicId: string;
}

/**
 * Resolves Cloudinary credentials from explicit env vars or CLOUDINARY_URL.
 */
export function resolveCloudinaryConfig(
  env: Record<string, string | undefined> = process.env
): CloudinaryConfig | null {
  let cloudName = env.CLOUDINARY_CLOUD_NAME?.trim() || '';
  let apiKey = env.CLOUDINARY_API_KEY?.trim() || '';
  let apiSecret = env.CLOUDINARY_API_SECRET?.trim() || '';

  if ((!cloudName || !apiKey || !apiSecret) && env.CLOUDINARY_URL) {
    try {
      const parsed = new URL(env.CLOUDINARY_URL.trim());
      if (parsed.protocol === 'cloudinary:') {
        apiKey = apiKey || decodeURIComponent(parsed.username);
        apiSecret = apiSecret || decodeURIComponent(parsed.password);
        cloudName = cloudName || parsed.hostname;
      }
    } catch {
      // Ignore malformed CLOUDINARY_URL
    }
  }

  if (!cloudName || !apiKey || !apiSecret) {
    return null;
  }

  return { cloudName, apiKey, apiSecret };
}

/**
 * Uploads a base64 DataURL directly to Cloudinary using a SHA-1 signed request.
 */
export async function uploadToCloudinary({
  dataUrl,
  filename,
  folder,
  env = process.env,
}: CloudinaryUploadParams): Promise<CloudinaryUploadResult> {
  const config = resolveCloudinaryConfig(env);
  if (!config) {
    throw new Error('Cloudinary credentials are not configured.');
  }

  const safeFolder =
    folder === 'about' || folder === 'sponsors' || folder === 'team' ? folder : 'gallery';
  const cloudFolder = `dataxscape/${safeFolder}`;
  const baseName = (filename || 'photo')
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 40);
  const publicId = `${baseName || 'photo'}_${Date.now()}`;
  const timestamp = Math.floor(Date.now() / 1000);

  // Cloudinary signature requires parameters sorted alphabetically by key
  const signaturePayload = `folder=${cloudFolder}&public_id=${publicId}&timestamp=${timestamp}${config.apiSecret}`;
  const signature = crypto.createHash('sha1').update(signaturePayload).digest('hex');

  const form = new FormData();
  form.append('file', dataUrl);
  form.append('api_key', config.apiKey);
  form.append('timestamp', String(timestamp));
  form.append('folder', cloudFolder);
  form.append('public_id', publicId);
  form.append('signature', signature);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(config.cloudName)}/image/upload`,
    {
      method: 'POST',
      body: form,
    }
  );

  const result = (await response.json()) as {
    secure_url?: string;
    public_id?: string;
    error?: { message?: string };
  };

  if (!response.ok || !result.secure_url) {
    throw new Error(result.error?.message || `Cloudinary upload failed (${response.status})`);
  }

  return {
    url: result.secure_url,
    publicId: result.public_id || `${cloudFolder}/${publicId}`,
  };
}
