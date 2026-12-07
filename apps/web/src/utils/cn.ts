export { cn } from '@dataxscape/ui';

export function normalizeImageUrl(rawUrl?: string): string {
  const url = (rawUrl || '').trim();
  if (!url) return '';

  if (/drive\.google\.com/i.test(url)) {
    const fileMatch = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
    const idParamMatch = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    const fileId = fileMatch?.[1] || idParamMatch?.[1];
    if (fileId && !url.includes('/thumbnail?')) {
      return `https://drive.google.com/thumbnail?id=${fileId}&sz=w600`;
    }
  }

  return url;
}
