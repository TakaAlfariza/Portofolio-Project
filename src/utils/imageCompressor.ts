/**
 * Client-side WebP compression preview helper matching PRD requirement:
 * maxWidth = 1200px, output format = .webp (data URL).
 */
export async function compressImageToWebp(file: File, maxWidth = 1200, quality = 0.85): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('File must be a valid image (PNG, JPG, WebP).');
  }

  const dataUrl = await readFileAsDataUrl(file);
  const img = await loadImage(dataUrl);

  const scale = img.width > maxWidth ? maxWidth / img.width : 1;
  const targetWidth = Math.round(img.width * scale);
  const targetHeight = Math.round(img.height * scale);

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return dataUrl;
  }

  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
  const webpDataUrl = canvas.toDataURL('image/webp', quality);
  return webpDataUrl;
}

export async function readPdfAsDataUrl(file: File): Promise<string> {
  if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
    throw new Error('CV file must be a PDF document (.pdf).');
  }
  return readFileAsDataUrl(file);
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read file.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Invalid image data.'));
    img.src = src;
  });
}
