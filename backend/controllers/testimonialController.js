const Testimonial = require('../models/Testimonial');

async function getTestimonials(req, res, next) {
  try {
    const includeAll = req.query.all === 'true' && Boolean(req.admin);
    const verifiedOnly = req.query.verifiedOnly === 'true';
    const filter = includeAll ? {} : { isActive: true };
    if (verifiedOnly) filter.isVerified = true;

    const items = await Testimonial.find(filter)
      .sort({ isVerified: -1, displayOrder: 1, createdAt: -1 })
      .lean();
    res.json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
}

async function createTestimonial(req, res, next) {
  try {
    const item = await Testimonial.create(req.body);
    res.status(201).json({ success: true, data: item, message: 'Testimonial saved.' });
  } catch (err) {
    next(err);
  }
}

async function updateTestimonial(req, res, next) {
  try {
    const updated = await Testimonial.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Testimonial not found.' });
    }
    res.json({ success: true, data: updated, message: 'Testimonial updated.' });
  } catch (err) {
    next(err);
  }
}

async function deleteTestimonial(req, res, next) {
  try {
    const deleted = await Testimonial.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Testimonial not found.' });
    }
    res.json({ success: true, message: 'Testimonial deleted.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { getTestimonials, createTestimonial, updateTestimonial, deleteTestimonial };
