const express = require('express');
const { body } = require('express-validator');
const {
  getTestimonials,
  createTestimonial,
  updateTestimonial,
  deleteTestimonial,
} = require('../controllers/testimonialController');
const { protectAdmin, optionalAdmin } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/validate');

const router = express.Router();

router.get('/', optionalAdmin, getTestimonials);
router.post(
  '/',
  protectAdmin,
  [
    body('authorName').trim().notEmpty().withMessage('Author name or label is required'),
    body('quote').trim().notEmpty().withMessage('Quote text is required'),
  ],
  handleValidationErrors,
  createTestimonial
);
router.put('/:id', protectAdmin, updateTestimonial);
router.delete('/:id', protectAdmin, deleteTestimonial);

module.exports = router;
