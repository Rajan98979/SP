const NewsletterSubscriber = require('../models/NewsletterSubscriber');
const { sendMailSafe } = require('../services/emailService');

async function subscribeNewsletter(req, res, next) {
  try {
    const email = String(req.body.email).toLowerCase().trim();
    const existing = await NewsletterSubscriber.findOne({ email });

    if (existing) {
      if (existing.status === 'unsubscribed') {
        existing.status = 'subscribed';
        if (req.body.name) existing.name = req.body.name;
        if (req.body.company) existing.company = req.body.company;
        if (req.body.industry) existing.industry = req.body.industry;
        await existing.save();
        return res.json({
          success: true,
          message: 'Your subscription to SP INDUSTRIES updates has been reactivated.',
        });
      }
      return res.json({
        success: true,
        message: 'You are already subscribed to SP INDUSTRIES technical bulletins and offers.',
      });
    }

    await NewsletterSubscriber.create({
      email,
      name: req.body.name || '',
      company: req.body.company || '',
      industry: req.body.industry || '',
      source: req.body.source || 'footer',
    });

    sendMailSafe({
      to: email,
      subject: 'Welcome to SP INDUSTRIES Engineering & Product Updates',
      text: 'Thank you for subscribing to SP INDUSTRIES product launches, catalogues, and heavy-door bulletins.',
      html: '<p>Thank you for subscribing to <strong>SP INDUSTRIES</strong> technical updates and new industrial door announcements.</p>',
    }).catch(() => {});

    res.status(201).json({
      success: true,
      message: 'Subscribed successfully to SP INDUSTRIES product bulletins and offers.',
    });
  } catch (err) {
    next(err);
  }
}

async function getSubscribers(req, res, next) {
  try {
    const { status = '', search = '' } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (search && search.trim()) {
      const rx = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ email: rx }, { name: rx }, { company: rx }];
    }
    const items = await NewsletterSubscriber.find(filter).sort({ createdAt: -1 }).lean();
    res.json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
}

async function deleteSubscriber(req, res, next) {
  try {
    const deleted = await NewsletterSubscriber.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Subscriber not found.' });
    }
    res.json({ success: true, message: 'Subscriber removed.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { subscribeNewsletter, getSubscribers, deleteSubscriber };
