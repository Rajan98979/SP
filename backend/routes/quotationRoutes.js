const express = require('express');
const { body } = require('express-validator');
const { submitQuotation, getQuotations, updateQuotation, deleteQuotation } = require('../controllers/quotationController');
const { protectAdmin } = require('../middleware/auth');
const { submissionLimiter } = require('../middleware/rateLimiter');
const { handleValidationErrors } = require('../middleware/validate');

const router = express.Router();

router.post(
  '/',
  submissionLimiter,
  [
    body('customerName').trim().isLength({ min: 2, max: 120 }).withMessage('Customer name is required'),
    body('companyName').trim().isLength({ min: 2, max: 160 }).withMessage('Company name is required'),
    body('email').isEmail().withMessage('Valid business email is required'),
    body('phone').trim().isLength({ min: 6, max: 40 }).withMessage('Valid phone number is required'),
    body('quantity').optional().isInt({ min: 1, max: 10000 }).withMessage('Quantity must be at least 1'),
  ],
  handleValidationErrors,
  submitQuotation
);

router.get('/', protectAdmin, getQuotations);
router.put('/:id', protectAdmin, updateQuotation);
router.delete('/:id', protectAdmin, deleteQuotation);

module.exports = router;
