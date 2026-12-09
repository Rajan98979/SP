const Project = require('../models/Project');
const { generateUniqueSlug } = require('../utils/slugify');

async function getProjects(req, res, next) {
  try {
    const { sector = '', type = '', all } = req.query;
    const filter = {};
    if (!(all === 'true' && req.admin)) {
      filter.isActive = true;
    }
    if (sector) filter.sector = sector;
    if (type === 'verified') filter.isDemonstration = false;
    else if (type === 'demo') filter.isDemonstration = true;

    const items = await Project.find(filter).sort({ isDemonstration: 1, displayOrder: 1, createdAt: -1 }).lean();
    res.json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
}

async function createProject(req, res, next) {
  try {
    const slug = await generateUniqueSlug(Project, req.body.slug || req.body.title);
    const project = await Project.create({ ...req.body, slug });
    res.status(201).json({ success: true, data: project, message: 'Project added.' });
  } catch (err) {
    next(err);
  }
}

async function updateProject(req, res, next) {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }
    if (req.body.slug && req.body.slug !== project.slug) {
      req.body.slug = await generateUniqueSlug(Project, req.body.slug, project._id);
    }
    Object.assign(project, req.body);
    await project.save();
    res.json({ success: true, data: project, message: 'Project updated.' });
  } catch (err) {
    next(err);
  }
}

async function deleteProject(req, res, next) {
  try {
    const deleted = await Project.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }
    res.json({ success: true, message: 'Project deleted.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { getProjects, createProject, updateProject, deleteProject };
