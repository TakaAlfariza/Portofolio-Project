import sharp from 'sharp';

export interface ProcessedMedia {
  buffer: Buffer;
  contentType: string;
  extension: string;
  width?: number;
  height?: number;
}

const SUPPORTED_IMAGE_MIME = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/gif',
]);

/**
 * Compresses any uploaded raster image to WebP format with max width 1200px,
 * matching PRD NFR #1 for Lighthouse performance >= 90.
 */
export async function processImageToWebp(
  inputBuffer: Buffer,
  mimeType: string,
  maxWidth = 1200
): Promise<ProcessedMedia> {
  if (!SUPPORTED_IMAGE_MIME.has(mimeType.toLowerCase())) {
    throw new HttpError(400, 'Unsupported image format. Allowed: JPEG, PNG, WebP, AVIF.');
  }

  const pipeline = sharp(inputBuffer)
    .rotate()
    .resize({
      width: maxWidth,
      withoutEnlargement: true,
      fit: 'inside',
    })
    .webp({ quality: 85 });

  const { data, info } = await pipeline.toBuffer({ resolveWithObject: true });

  return {
    buffer: data,
    contentType: 'image/webp',
    extension: 'webp',
    width: info.width,
    height: info.height,
  };
}

/**
 * Validates that an uploaded CV file is a real PDF document using MIME and magic bytes.
 */
export function validatePdfBuffer(
  inputBuffer: Buffer,
  mimeType: string,
  originalName: string
): ProcessedMedia {
  const isPdfMime =
    mimeType.toLowerCase() === 'application/pdf' ||
    originalName.toLowerCase().endsWith('.pdf');
  if (!isPdfMime) {
    throw new HttpError(400, 'CV upload must be a valid PDF file (.pdf).');
  }

  const header = inputBuffer.subarray(0, 5).toString('ascii');
  if (header !== '%PDF-') {
    throw new HttpError(400, 'Invalid PDF file signature. Please upload a valid PDF document.');
  }

  return {
    buffer: inputBuffer,
    contentType: 'application/pdf',
    extension: 'pdf',
  };
}

export class HttpError extends Error {
  statusCode: number;
  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'HttpError';
  }
}
