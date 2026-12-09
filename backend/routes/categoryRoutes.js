const express = require('express');
const { body } = require('express-validator');
const {
  getCategories,
  getCategoryBySlug,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../controllers/categoryController');
const { protectAdmin, optionalAdmin } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/validate');

const router = express.Router();

router.get('/', optionalAdmin, getCategories);
router.get('/:slug', getCategoryBySlug);

router.post(
  '/',
  protectAdmin,
  [body('name').trim().notEmpty().withMessage('Category name is required')],
  handleValidationErrors,
  createCategory
);

router.put('/:id', protectAdmin, updateCategory);
router.delete('/:id', protectAdmin, deleteCategory);

module.exports = router;
