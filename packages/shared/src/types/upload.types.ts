export interface UploadPhotoRequest {
  dataUrl: string;
  filename?: string;
  folder?: 'about' | 'gallery' | 'sponsors' | 'team';
}

export interface UploadPhotoResponse {
  success: boolean;
  url: string;
  publicId?: string;
  storage: 'cloudinary' | 'local';
}
