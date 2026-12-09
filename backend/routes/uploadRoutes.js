const express = require('express');
const { uploadImage, uploadDocument } = require('../controllers/uploadController');
const { protectAdmin } = require('../middleware/auth');
const { imageUpload, documentUpload } = require('../middleware/upload');

const router = express.Router();

router.post('/image', protectAdmin, imageUpload.single('file'), uploadImage);
router.post('/images', protectAdmin, imageUpload.array('files', 5), uploadImage);
router.post('/document', protectAdmin, documentUpload.single('file'), uploadDocument);

module.exports = router;
