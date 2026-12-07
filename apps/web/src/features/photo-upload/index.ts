import { apiPost } from '@/services/api/api-client';
import { API_ENDPOINTS } from '@/services/api/api-endpoints';
import { compressImage } from '@/services/storage/storage.service';
import type { UploadPhotoRequest, UploadPhotoResponse } from '@dataxscape/shared';

export async function uploadCompressedPhoto(
  file: File,
  folder: UploadPhotoRequest['folder'] = 'gallery',
  maxWidth = 1400,
  maxHeight = 900,
  quality = 0.88
): Promise<string> {
  const compressedDataUrl = await compressImage(file, maxWidth, maxHeight, quality);
  try {
    const result = await apiPost<UploadPhotoResponse, UploadPhotoRequest>(
      API_ENDPOINTS.uploadPhoto,
      {
        dataUrl: compressedDataUrl,
        filename: file.name,
        folder,
      }
    );
    if (result?.url) {
      return result.url;
    }
  } catch (err) {
    console.warn('Server upload error, falling back to local persistent store:', err);
  }
  return compressedDataUrl;
}
