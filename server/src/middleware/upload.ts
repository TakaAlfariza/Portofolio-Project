import multer from 'multer';
import { HttpError } from '../utils/mediaProcessor.js';

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

export const uploadSingleFile = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_UPLOAD_BYTES,
  },
  fileFilter: (_req, file, cb) => {
    const mime = file.mimetype.toLowerCase();
    const isAllowed =
      mime.startsWith('image/') ||
      mime === 'application/pdf' ||
      file.originalname.toLowerCase().endsWith('.pdf');

    if (!isAllowed) {
      cb(new HttpError(400, 'Invalid file type. Only image files and PDF documents are allowed.'));
      return;
    }
    cb(null, true);
  },
});

export const uploadProjectFiles = uploadSingleFile.fields([
  { name: 'cover', maxCount: 1 },
  { name: 'gallery', maxCount: 10 },
]);
