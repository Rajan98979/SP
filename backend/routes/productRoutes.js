const express = require('express');
const { body } = require('express-validator');
const {
  getProducts,
  getProductBySlugOrId,
  createProduct,
  updateProduct,
  deleteProduct,
  downloadProductBrochure,
  downloadFullCatalogue,
} = require('../controllers/productController');
const { protectAdmin, optionalAdmin } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/validate');

const router = express.Router();

router.get('/catalogue.pdf', downloadFullCatalogue);
router.get('/:slug/brochure.pdf', downloadProductBrochure);
router.get('/', optionalAdmin, getProducts);
router.get('/:slugOrId', optionalAdmin, getProductBySlugOrId);

router.post(
  '/',
  protectAdmin,
  [
    body('name').trim().notEmpty().withMessage('Product name is required'),
    body('category').notEmpty().withMessage('Product category is required'),
    body('shortDescription').trim().notEmpty().withMessage('Short description is required'),
    body('description').trim().notEmpty().withMessage('Full description is required'),
  ],
  handleValidationErrors,
  createProduct
);

router.put('/:id', protectAdmin, updateProduct);
router.delete('/:id', protectAdmin, deleteProduct);

module.exports = router;
