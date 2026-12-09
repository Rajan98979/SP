const express = require('express');
const { body } = require('express-validator');
const { loginAdmin, logoutAdmin, getCurrentAdmin, changePassword } = require('../controllers/authController');
const { protectAdmin } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimiter');
const { handleValidationErrors } = require('../middleware/validate');

const router = express.Router();

router.post(
  '/login',
  authLimiter,
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isString().notEmpty().withMessage('Password is required'),
  ],
  handleValidationErrors,
  loginAdmin
);

router.post('/logout', logoutAdmin);
router.get('/me', protectAdmin, getCurrentAdmin);
router.put(
  '/password',
  protectAdmin,
  [
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    body('newPassword')
      .isLength({ min: 8 })
      .withMessage('New password must be at least 8 characters long'),
  ],
  handleValidationErrors,
  changePassword
);

module.exports = router;
