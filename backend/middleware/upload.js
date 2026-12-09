const multer = require('multer');
const path = require('path');

const ALLOWED_IMAGE_MIME = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
const ALLOWED_IMAGE_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp']);

const ALLOWED_DOC_MIME = new Set(['application/pdf']);
const ALLOWED_DOC_EXT = new Set(['.pdf']);

const storage = multer.memoryStorage();

const imageUpload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
    files: 5,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (ALLOWED_IMAGE_MIME.has(file.mimetype) && ALLOWED_IMAGE_EXT.has(ext)) {
      return cb(null, true);
    }
    return cb(new Error('Invalid image file type. Allowed formats: JPG, JPEG, PNG, WEBP (max 5MB).'));
  },
});

const documentUpload = multer({
  storage,
  limits: {
    fileSize: 15 * 1024 * 1024, // 15 MB
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (ALLOWED_DOC_MIME.has(file.mimetype) && ALLOWED_DOC_EXT.has(ext)) {
      return cb(null, true);
    }
    return cb(new Error('Invalid document type. Only PDF brochures/certificates are permitted (max 15MB).'));
  },
});

module.exports = { imageUpload, documentUpload };
