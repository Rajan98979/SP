const PromotionalBanner = require('../models/PromotionalBanner');

async function getPromotions(req, res, next) {
  try {
    const { placement = '', all } = req.query;
    const isAdminAll = all === 'true' && Boolean(req.admin);

    const filter = {};
    if (placement) filter.placement = placement;

    if (!isAdminAll) {
      const now = new Date();
      filter.isActive = true;
      filter.$and = [
        { $or: [{ startDate: null }, { startDate: { $lte: now } }] },
        { $or: [{ endDate: null }, { endDate: { $gte: now } }] },
      ];
    }

    const banners = await PromotionalBanner.find(filter)
      .populate('linkedProduct', 'name slug sku images shortDescription')
      .sort({ priority: -1, createdAt: -1 })
      .lean();

    res.json({ success: true, data: banners });
  } catch (err) {
    next(err);
  }
}

async function trackPromotionClick(req, res, next) {
  try {
    await PromotionalBanner.updateOne({ _id: req.params.id }, { $inc: { clickCount: 1 } });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
}

async function createPromotion(req, res, next) {
  try {
    const payload = { ...req.body };
    if (!payload.startDate) payload.startDate = null;
    if (!payload.endDate) payload.endDate = null;
    if (!payload.linkedProduct) payload.linkedProduct = null;

    const banner = await PromotionalBanner.create(payload);
    const populated = await banner.populate('linkedProduct', 'name slug sku images');
    res.status(201).json({ success: true, data: populated, message: 'Promotional campaign created.' });
  } catch (err) {
    next(err);
  }
}

async function updatePromotion(req, res, next) {
  try {
    const payload = { ...req.body };
    if (payload.startDate === '') payload.startDate = null;
    if (payload.endDate === '') payload.endDate = null;
    if (payload.linkedProduct === '') payload.linkedProduct = null;

    const updated = await PromotionalBanner.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    }).populate('linkedProduct', 'name slug sku images');

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Promotional banner not found.' });
    }
    res.json({ success: true, data: updated, message: 'Promotional campaign updated.' });
  } catch (err) {
    next(err);
  }
}

async function deletePromotion(req, res, next) {
  try {
    const deleted = await PromotionalBanner.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Promotional banner not found.' });
    }
    res.json({ success: true, message: 'Promotional campaign deleted.' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getPromotions,
  trackPromotionClick,
  createPromotion,
  updatePromotion,
  deletePromotion,
};
