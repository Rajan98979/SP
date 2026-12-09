const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');

const UPLOADS_ROOT = path.join(__dirname, '..', 'uploads');

function ensureUploadsDir(subDir) {
  const dir = path.join(UPLOADS_ROOT, subDir);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return dir;
}

function uploadBufferToCloudinary(buffer, folder, resourceType = 'image') {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `${process.env.CLOUDINARY_FOLDER || 'sp-industries'}/${folder}`,
        resource_type: resourceType,
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    stream.end(buffer);
  });
}

async function storeUploadedFile(file, subFolder = 'images', resourceType = 'image') {
  if (!file || !file.buffer) {
    throw new Error('No file payload provided.');
  }

  if (isCloudinaryConfigured()) {
    const res = await uploadBufferToCloudinary(file.buffer, subFolder, resourceType);
    return {
      url: res.secure_url,
      storage: 'cloudinary',
      publicId: res.public_id,
      originalName: file.originalname,
      size: file.size,
    };
  }

  const targetDir = ensureUploadsDir(subFolder);
  const ext = path.extname(file.originalname || '').toLowerCase() || (resourceType === 'raw' ? '.pdf' : '.png');
  const safeBase = path
    .basename(file.originalname || 'file', ext)
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .slice(0, 40);
  const uniqueName = `${safeBase}-${Date.now()}-${crypto.randomBytes(4).toString('hex')}${ext}`;
  const fullPath = path.join(targetDir, uniqueName);

  await fs.promises.writeFile(fullPath, file.buffer);

  return {
    url: `/uploads/${subFolder}/${uniqueName}`,
    storage: 'local',
    filename: uniqueName,
    originalName: file.originalname,
    size: file.size,
  };
}

module.exports = { storeUploadedFile, UPLOADS_ROOT };
