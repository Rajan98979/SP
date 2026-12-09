const CompanySettings = require('../models/CompanySettings');

async function getSettings(_req, res, next) {
  try {
    let settings = await CompanySettings.findOne({ singletonKey: 'primary' }).lean();
    if (!settings) {
      settings = await CompanySettings.create({ singletonKey: 'primary' });
    }
    res.json({ success: true, data: settings });
  } catch (err) {
    next(err);
  }
}

async function updateSettings(req, res, next) {
  try {
    const payload = { ...req.body };
    delete payload._id;
    delete payload.singletonKey;

    const updated = await CompanySettings.findOneAndUpdate(
      { singletonKey: 'primary' },
      { $set: payload },
      { new: true, upsert: true, runValidators: true }
    );

    res.json({ success: true, data: updated, message: 'Company settings updated.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { getSettings, updateSettings };
