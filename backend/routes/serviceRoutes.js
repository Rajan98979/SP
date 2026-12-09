const express = require('express');
const { body } = require('express-validator');
const { getServices, createService, updateService, deleteService } = require('../controllers/serviceController');
const { protectAdmin, optionalAdmin } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/validate');

const router = express.Router();

router.get('/', optionalAdmin, getServices);
router.post(
  '/',
  protectAdmin,
  [
    body('title').trim().notEmpty().withMessage('Service title is required'),
    body('shortDescription').trim().notEmpty().withMessage('Short description is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
  ],
  handleValidationErrors,
  createService
);
router.put('/:id', protectAdmin, updateService);
router.delete('/:id', protectAdmin, deleteService);

module.exports = router;
