const SMALL_FILE_BYTES = 80 * 1024;

function loadImageElement(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to decode image'));
    img.src = src;
  });
}

/**
 * Downscales and compresses an image File to JPEG using an HTML5 canvas.
 * Falls back safely to the original file for small (<80 KB), GIF/SVG, or non-decodable inputs.
 */
export async function compressImage(file, { maxSize = 400, quality = 0.82 } = {}) {
  if (!file || typeof file.type !== 'string' || !file.type.startsWith('image/')) {
    return file;
  }
  if (file.type === 'image/gif' || file.type === 'image/svg+xml') {
    return file;
  }
  if (typeof file.size === 'number' && file.size > 0 && file.size < SMALL_FILE_BYTES) {
    return file;
  }
  if (typeof document === 'undefined' || typeof URL === 'undefined') {
    return file;
  }

  let objectUrl = null;
  let bitmap = null;

  try {
    let source = null;
    let width = 0;
    let height = 0;

    if (typeof Image !== 'undefined') {
      try {
        objectUrl = URL.createObjectURL(file);
        const img = await loadImageElement(objectUrl);
        source = img;
        width = img.naturalWidth || img.width;
        height = img.naturalHeight || img.height;
      } catch {
        source = null;
      }
    }

    if (!source && typeof createImageBitmap === 'function') {
      bitmap = await createImageBitmap(file);
      source = bitmap;
      width = bitmap.width;
      height = bitmap.height;
    }

    if (!source || !width || !height) {
      return file;
    }

    let targetWidth = width;
    let targetHeight = height;

    if (width > maxSize || height > maxSize) {
      const ratio = Math.min(maxSize / width, maxSize / height);
      targetWidth = Math.max(1, Math.round(width * ratio));
      targetHeight = Math.max(1, Math.round(height * ratio));
    }

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return file;
    }

    // Fill white background so transparent PNGs/WebPs encode cleanly as JPEG.
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, targetWidth, targetHeight);
    ctx.drawImage(source, 0, 0, targetWidth, targetHeight);

    const blob = await new Promise((resolve) => {
      canvas.toBlob(resolve, 'image/jpeg', quality);
    });

    if (!blob || blob.size === 0) {
      return file;
    }

    if (
      blob.size >= file.size &&
      (file.type === 'image/jpeg' || file.type === 'image/png' || file.type === 'image/webp')
    ) {
      return file;
    }

    const baseName = (file.name || 'image').replace(/\.[^/.]+$/, '');
    return new File([blob], `${baseName}.jpg`, {
      type: 'image/jpeg',
      lastModified: Date.now(),
    });
  } catch {
    return file;
  } finally {
    if (bitmap && typeof bitmap.close === 'function') {
      bitmap.close();
    }
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
    }
  }
}
