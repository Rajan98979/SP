const express = require('express');
const { body } = require('express-validator');
const {
  getPromotions,
  trackPromotionClick,
  createPromotion,
  updatePromotion,
  deletePromotion,
} = require('../controllers/promotionController');
const { protectAdmin, optionalAdmin } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/validate');

const router = express.Router();

router.get('/', optionalAdmin, getPromotions);
router.post('/:id/click', trackPromotionClick);

router.post(
  '/',
  protectAdmin,
  [body('title').trim().notEmpty().withMessage('Campaign title is required')],
  handleValidationErrors,
  createPromotion
);
router.put('/:id', protectAdmin, updatePromotion);
router.delete('/:id', protectAdmin, deletePromotion);

module.exports = router;
