const express = require('express');
const { body } = require('express-validator');
const { submitEnquiry, getEnquiries, updateEnquiry, deleteEnquiry } = require('../controllers/enquiryController');
const { protectAdmin } = require('../middleware/auth');
const { submissionLimiter } = require('../middleware/rateLimiter');
const { handleValidationErrors } = require('../middleware/validate');

const router = express.Router();

router.post(
  '/',
  submissionLimiter,
  [
    body('name').trim().isLength({ min: 2, max: 120 }).withMessage('Please enter your name'),
    body('email').isEmail().withMessage('Please enter a valid email address'),
    body('phone').trim().isLength({ min: 6, max: 40 }).withMessage('Please enter a valid phone number'),
    body('message').trim().isLength({ min: 5, max: 4000 }).withMessage('Please enter your enquiry details'),
  ],
  handleValidationErrors,
  submitEnquiry
);

router.get('/', protectAdmin, getEnquiries);
router.put('/:id', protectAdmin, updateEnquiry);
router.delete('/:id', protectAdmin, deleteEnquiry);

module.exports = router;
