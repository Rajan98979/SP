const express = require('express');
const { body } = require('express-validator');
const { getProjects, createProject, updateProject, deleteProject } = require('../controllers/projectController');
const { protectAdmin, optionalAdmin } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/validate');

const router = express.Router();

router.get('/', optionalAdmin, getProjects);
router.post(
  '/',
  protectAdmin,
  [
    body('title').trim().notEmpty().withMessage('Project title is required'),
    body('scopeSummary').trim().notEmpty().withMessage('Project scope summary is required'),
  ],
  handleValidationErrors,
  createProject
);
router.put('/:id', protectAdmin, updateProject);
router.delete('/:id', protectAdmin, deleteProject);

module.exports = router;
