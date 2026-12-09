const express = require('express');
const { body } = require('express-validator');
const { subscribeNewsletter, getSubscribers, deleteSubscriber } = require('../controllers/newsletterController');
const { protectAdmin } = require('../middleware/auth');
const { submissionLimiter } = require('../middleware/rateLimiter');
const { handleValidationErrors } = require('../middleware/validate');

const router = express.Router();

router.post(
  '/subscribe',
  submissionLimiter,
  [body('email').isEmail().withMessage('Please enter a valid email address')],
  handleValidationErrors,
  subscribeNewsletter
);

router.get('/', protectAdmin, getSubscribers);
router.delete('/:id', protectAdmin, deleteSubscriber);

module.exports = router;
