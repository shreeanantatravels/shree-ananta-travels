/**
 * Optimizes Cloudinary (and Unsplash) image URLs with automatic format,
 * quality, and width constraints to minimize CDN bandwidth without losing visual sharpness.
 */
export function optimizeImageUrl(url: string | undefined | null, width = 800): string {
  if (!url || typeof url !== 'string') return '';
  if (url.includes('res.cloudinary.com') && url.includes('/image/upload/')) {
    if (!url.includes('/image/upload/f_auto') && !url.includes('/image/upload/w_')) {
      return url.replace('/image/upload/', `/image/upload/f_auto,q_auto,w_${width},c_limit/`);
    }
    return url;
  }
  if (url.includes('images.unsplash.com')) {
    try {
      const parsed = new URL(url);
      parsed.searchParams.set('w', String(width));
      parsed.searchParams.set('q', '75');
      parsed.searchParams.set('auto', 'format');
      return parsed.toString();
    } catch {
      return url;
    }
  }
  return url;
}

/**
 * Generates a lightweight image poster URL from a Cloudinary video URL
 * so video cards do not download full MP4 files until the user clicks to play.
 */
export function getCloudinaryVideoPoster(url: string | undefined | null, width = 640): string | undefined {
  if (!url || typeof url !== 'string') return undefined;
  if (url.includes('res.cloudinary.com') && url.includes('/video/upload/')) {
    const transformed = url.replace(
      '/video/upload/',
      `/video/upload/so_0.1,f_auto,q_auto,w_${width},c_limit/`
    );
    return transformed.replace(/\.(mp4|webm|mov)(\?.*)?$/i, '.jpg$2');
  }
  return undefined;
}
