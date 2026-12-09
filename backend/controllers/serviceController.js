const Service = require('../models/Service');
const { generateUniqueSlug } = require('../utils/slugify');

async function getServices(req, res, next) {
  try {
    const includeInactive = req.query.all === 'true' && Boolean(req.admin);
    const filter = includeInactive ? {} : { isActive: true };
    const services = await Service.find(filter).sort({ displayOrder: 1, title: 1 }).lean();
    res.json({ success: true, data: services });
  } catch (err) {
    next(err);
  }
}

async function createService(req, res, next) {
  try {
    const slug = await generateUniqueSlug(Service, req.body.slug || req.body.title);
    const service = await Service.create({ ...req.body, slug });
    res.status(201).json({ success: true, data: service, message: 'Service created.' });
  } catch (err) {
    next(err);
  }
}

async function updateService(req, res, next) {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found.' });
    }
    if (req.body.slug && req.body.slug !== service.slug) {
      req.body.slug = await generateUniqueSlug(Service, req.body.slug, service._id);
    }
    Object.assign(service, req.body);
    await service.save();
    res.json({ success: true, data: service, message: 'Service updated.' });
  } catch (err) {
    next(err);
  }
}

async function deleteService(req, res, next) {
  try {
    const deleted = await Service.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Service not found.' });
    }
    res.json({ success: true, message: 'Service deleted.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { getServices, createService, updateService, deleteService };
