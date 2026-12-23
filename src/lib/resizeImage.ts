/**
 * Resizes and converts an uploaded image to WebP in the browser so the Worker
 * can stream it straight into Cloudflare R2 without native C++ libraries like sharp.
 */
export async function resizeImageToWebp(
  file: File,
  maxDimension = 1400,
  quality = 0.82
): Promise<File> {
  if (
    typeof createImageBitmap !== 'function' ||
    typeof document === 'undefined' ||
    !/^image\/(jpeg|png|webp|gif)$/i.test(file.type)
  ) {
    return file;
  }

  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      bitmap.close();
      return file;
    }
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/webp', quality)
    );
    if (!blob) return file;
    const baseName = file.name.replace(/\.[^.]+$/, '') || 'dog-photo';
    return new File([blob], `${baseName}.webp`, { type: 'image/webp' });
  } catch {
    return file;
  }
}
