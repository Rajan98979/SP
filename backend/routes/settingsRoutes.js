const express = require('express');
const { getSettings, updateSettings } = require('../controllers/settingsController');
const { protectAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/', getSettings);
router.put('/', protectAdmin, updateSettings);

module.exports = router;
