/**
 * Reduce una foto (p. ej. de la cámara del iPhone, que puede pesar 3–8 MB o venir
 * en HEIC) a un JPEG de máx. 1280 px. Así el envío al análisis es rápido y
 * siempre en un formato compatible.
 */
export async function compressImage(
  file: Blob,
  maxSize = 1280,
  quality = 0.82,
): Promise<{ dataUrl: string; mimeType: string }> {
  const readAsDataUrl = () =>
    new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('No se pudo leer la foto.'));
      reader.readAsDataURL(file);
    });

  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('canvas');
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close?.();
    return { dataUrl: canvas.toDataURL('image/jpeg', quality), mimeType: 'image/jpeg' };
  } catch {
    // Si el navegador no puede decodificarla, se envía tal cual.
    return { dataUrl: await readAsDataUrl(), mimeType: file.type || 'image/jpeg' };
  }
}
