const { storeUploadedFile } = require('../services/uploadService');

async function uploadImage(req, res, next) {
  try {
    if (!req.file && (!req.files || req.files.length === 0)) {
      return res.status(400).json({ success: false, message: 'Please choose an image file to upload.' });
    }

    const folder = (req.body.folder || 'general').replace(/[^a-zA-Z0-9_-]/g, '');

    if (req.files && req.files.length > 0) {
      const results = await Promise.all(
        req.files.map((file) => storeUploadedFile(file, folder, 'image'))
      );
      return res.status(201).json({ success: true, data: results });
    }

    const result = await storeUploadedFile(req.file, folder, 'image');
    res.status(201).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

async function uploadDocument(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please choose a PDF file to upload.' });
    }
    const folder = (req.body.folder || 'brochures').replace(/[^a-zA-Z0-9_-]/g, '');
    const result = await storeUploadedFile(req.file, folder, 'raw');
    res.status(201).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

module.exports = { uploadImage, uploadDocument };
