const Enquiry = require('../models/Enquiry');
const Product = require('../models/Product');
const CompanySettings = require('../models/CompanySettings');
const { sendEnquiryNotifications } = require('../services/emailService');

async function submitEnquiry(req, res, next) {
  try {
    let productName = req.body.productName || '';
    if (req.body.product) {
      const prod = await Product.findById(req.body.product).select('name').lean();
      if (prod) productName = prod.name;
    }

    const enquiry = await Enquiry.create({
      name: req.body.name,
      company: req.body.company || '',
      email: req.body.email,
      phone: req.body.phone,
      whatsapp: req.body.whatsapp || '',
      city: req.body.city || '',
      subject: req.body.subject || (productName ? `Product Enquiry: ${productName}` : 'Business Enquiry'),
      message: req.body.message,
      type: req.body.type || (req.body.product ? 'product' : 'general'),
      product: req.body.product || null,
      productName,
      sourcePage: req.body.sourcePage || '/',
      ipAddress: req.ip || '',
    });

    const settings = await CompanySettings.findOne({ singletonKey: 'primary' }).lean();
    sendEnquiryNotifications(enquiry, settings).catch(() => {});

    res.status(201).json({
      success: true,
      message: 'Your enquiry has been submitted successfully. Our engineering team will contact you shortly.',
      data: {
        id: enquiry._id,
        enquiryRef: enquiry.enquiryRef,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function getEnquiries(req, res, next) {
  try {
    const { status = '', type = '', search = '', page = 1, limit = 25 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (type) filter.type = type;
    if (search && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const rx = new RegExp(escaped, 'i');
      filter.$or = [
        { name: rx },
        { company: rx },
        { email: rx },
        { phone: rx },
        { enquiryRef: rx },
        { productName: rx },
        { subject: rx },
      ];
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(100, Math.max(1, Number(limit) || 25));

    const [items, total] = await Promise.all([
      Enquiry.find(filter)
        .populate('product', 'name slug sku')
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
      Enquiry.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: items,
      pagination: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) },
    });
  } catch (err) {
    next(err);
  }
}

async function updateEnquiry(req, res, next) {
  try {
    const enquiry = await Enquiry.findById(req.params.id);
    if (!enquiry) {
      return res.status(404).json({ success: false, message: 'Enquiry not found.' });
    }

    if (req.body.status) {
      enquiry.status = req.body.status;
    }

    if (req.body.note && req.body.note.trim()) {
      enquiry.internalNotes.push({
        note: req.body.note.trim(),
        addedBy: req.admin?.name || 'Admin',
      });
    }

    await enquiry.save();
    res.json({ success: true, data: enquiry, message: 'Enquiry updated.' });
  } catch (err) {
    next(err);
  }
}

async function deleteEnquiry(req, res, next) {
  try {
    const deleted = await Enquiry.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Enquiry not found.' });
    }
    res.json({ success: true, message: 'Enquiry deleted.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { submitEnquiry, getEnquiries, updateEnquiry, deleteEnquiry };
