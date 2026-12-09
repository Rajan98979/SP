const Quotation = require('../models/Quotation');
const Product = require('../models/Product');
const CompanySettings = require('../models/CompanySettings');
const { sendQuotationNotifications } = require('../services/emailService');

async function submitQuotation(req, res, next) {
  try {
    let productName = req.body.productName || 'Custom Heavy-Duty Industrial Door';
    let categoryName = req.body.categoryName || '';

    if (req.body.product) {
      const prod = await Product.findById(req.body.product).populate('category', 'name').lean();
      if (prod) {
        productName = prod.name;
        categoryName = prod.category?.name || categoryName;
      }
    }

    const quotation = await Quotation.create({
      customerName: req.body.customerName,
      companyName: req.body.companyName,
      email: req.body.email,
      phone: req.body.phone,
      whatsapp: req.body.whatsapp || '',
      projectLocation: req.body.projectLocation || '',
      industry: req.body.industry || 'Manufacturing',
      product: req.body.product || null,
      productName,
      categoryName,
      doorConfiguration: req.body.doorConfiguration || 'Double Leaf Hinged',
      quantity: Number(req.body.quantity) || 1,
      dimensions: {
        widthMm: req.body.dimensions?.widthMm || req.body.widthMm || '',
        heightMm: req.body.dimensions?.heightMm || req.body.heightMm || '',
        wallThicknessMm: req.body.dimensions?.wallThicknessMm || req.body.wallThicknessMm || '',
      },
      finishPreference: req.body.finishPreference || 'Powder Coated Steel',
      fireRatingRequired: req.body.fireRatingRequired || 'Standard Non-Rated',
      hardwareRequirements: req.body.hardwareRequirements || '',
      timeline: req.body.timeline || 'Within 4-8 weeks',
      additionalNotes: req.body.additionalNotes || '',
    });

    const settings = await CompanySettings.findOne({ singletonKey: 'primary' }).lean();
    sendQuotationNotifications(quotation, settings).catch(() => {});

    res.status(201).json({
      success: true,
      message: 'Quotation request submitted successfully. Our estimation desk will respond shortly.',
      data: {
        id: quotation._id,
        quoteReference: quotation.quoteReference,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function getQuotations(req, res, next) {
  try {
    const { status = '', search = '', page = 1, limit = 25 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (search && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const rx = new RegExp(escaped, 'i');
      filter.$or = [
        { quoteReference: rx },
        { customerName: rx },
        { companyName: rx },
        { email: rx },
        { productName: rx },
        { projectLocation: rx },
      ];
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(100, Math.max(1, Number(limit) || 25));

    const [items, total] = await Promise.all([
      Quotation.find(filter)
        .populate('product', 'name slug sku')
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
      Quotation.countDocuments(filter),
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

async function updateQuotation(req, res, next) {
  try {
    const quote = await Quotation.findById(req.params.id);
    if (!quote) {
      return res.status(404).json({ success: false, message: 'Quotation request not found.' });
    }
    if (req.body.status) quote.status = req.body.status;
    if (req.body.estimatedValue !== undefined) quote.estimatedValue = req.body.estimatedValue;
    if (req.body.note && req.body.note.trim()) {
      quote.internalNotes.push({
        note: req.body.note.trim(),
        addedBy: req.admin?.name || 'Admin',
      });
    }
    await quote.save();
    res.json({ success: true, data: quote, message: 'Quotation updated.' });
  } catch (err) {
    next(err);
  }
}

async function deleteQuotation(req, res, next) {
  try {
    const deleted = await Quotation.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Quotation request not found.' });
    }
    res.json({ success: true, message: 'Quotation deleted.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { submitQuotation, getQuotations, updateQuotation, deleteQuotation };
