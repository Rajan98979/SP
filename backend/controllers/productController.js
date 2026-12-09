const path = require('path');
const fs = require('fs');
const Product = require('../models/Product');
const Category = require('../models/Category');
const CompanySettings = require('../models/CompanySettings');
const { generateUniqueSlug } = require('../utils/slugify');
const { streamProductBrochurePdf, streamFullCataloguePdf } = require('../services/pdfService');

async function getProducts(req, res, next) {
  try {
    const {
      search = '',
      category = '',
      featured,
      productOfMonth,
      newArrival,
      fireRated,
      material = '',
      includeInactive,
      sort = 'order',
      page = 1,
      limit = 24,
    } = req.query;

    const filter = {};
    if (!(includeInactive === 'true' && req.admin)) {
      filter.isActive = true;
    }

    if (category) {
      const catDoc = await Category.findOne({ slug: category }).select('_id').lean();
      if (catDoc) {
        filter.category = catDoc._id;
      } else {
        filter.categorySlug = category;
      }
    }

    if (featured === 'true') filter.isFeatured = true;
    if (productOfMonth === 'true') filter.isProductOfMonth = true;
    if (newArrival === 'true') filter.isNewArrival = true;
    if (fireRated === 'true') filter.fireRating = { $nin: ['', 'N/A', 'Non-Rated'] };
    if (material) {
      filter.materials = { $regex: new RegExp(material.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') };
    }

    if (search && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const rx = new RegExp(escaped, 'i');
      filter.$or = [
        { name: rx },
        { sku: rx },
        { shortDescription: rx },
        { description: rx },
        { applications: rx },
        { materials: rx },
      ];
    }

    let sortObj = { displayOrder: 1, createdAt: -1 };
    if (sort === 'newest') sortObj = { createdAt: -1 };
    else if (sort === 'popular') sortObj = { viewCount: -1 };
    else if (sort === 'name') sortObj = { name: 1 };

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(100, Math.max(1, Number(limit) || 24));
    const skip = (pageNum - 1) * limitNum;

    const [items, total] = await Promise.all([
      Product.find(filter)
        .populate('category', 'name slug shortTag')
        .sort(sortObj)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Product.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: items,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (err) {
    next(err);
  }
}

async function getProductBySlugOrId(req, res, next) {
  try {
    const key = req.params.slugOrId;
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(key);
    const query = isObjectId ? { _id: key } : { slug: key };

    const product = await Product.findOne(query).populate('category', 'name slug description shortTag');
    if (!product || (!product.isActive && !req.admin)) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    if (req.query.trackView !== 'false') {
      Product.updateOne({ _id: product._id }, { $inc: { viewCount: 1 } }).catch(() => {});
    }

    const related = await Product.find({
      _id: { $ne: product._id },
      category: product.category?._id,
      isActive: true,
    })
      .select('name slug sku shortDescription images fireRating acousticRating')
      .limit(3)
      .lean();

    res.json({ success: true, data: product, related });
  } catch (err) {
    next(err);
  }
}

async function createProduct(req, res, next) {
  try {
    const categoryDoc = await Category.findById(req.body.category);
    if (!categoryDoc) {
      return res.status(400).json({ success: false, message: 'Selected category does not exist.' });
    }
    const slug = await generateUniqueSlug(Product, req.body.slug || req.body.name);

    if (req.body.isProductOfMonth) {
      await Product.updateMany({}, { isProductOfMonth: false });
    }

    const product = await Product.create({
      ...req.body,
      slug,
      categorySlug: categoryDoc.slug,
    });

    const populated = await product.populate('category', 'name slug');
    res.status(201).json({ success: true, data: populated, message: 'Product created.' });
  } catch (err) {
    next(err);
  }
}

async function updateProduct(req, res, next) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    if (req.body.category) {
      const catDoc = await Category.findById(req.body.category);
      if (!catDoc) {
        return res.status(400).json({ success: false, message: 'Selected category does not exist.' });
      }
      req.body.categorySlug = catDoc.slug;
    }

    if (req.body.slug && req.body.slug !== product.slug) {
      req.body.slug = await generateUniqueSlug(Product, req.body.slug, product._id);
    }

    if (req.body.isProductOfMonth) {
      await Product.updateMany({ _id: { $ne: product._id } }, { isProductOfMonth: false });
    }

    Object.assign(product, req.body);
    await product.save();
    const populated = await product.populate('category', 'name slug');

    res.json({ success: true, data: populated, message: 'Product updated.' });
  } catch (err) {
    next(err);
  }
}

async function deleteProduct(req, res, next) {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }
    res.json({ success: true, message: 'Product deleted.' });
  } catch (err) {
    next(err);
  }
}

async function downloadProductBrochure(req, res, next) {
  try {
    const product = await Product.findOne({ slug: req.params.slug, isActive: true })
      .populate('category', 'name slug')
      .lean();
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    if (product.brochureUrl && product.brochureUrl.startsWith('/uploads/')) {
      const localFile = path.join(__dirname, '..', product.brochureUrl);
      if (fs.existsSync(localFile)) {
        return res.download(localFile, `${product.slug}-brochure.pdf`);
      }
    } else if (product.brochureUrl && product.brochureUrl.startsWith('http')) {
      return res.redirect(product.brochureUrl);
    }

    const settings = await CompanySettings.findOne({ singletonKey: 'primary' }).lean();
    return streamProductBrochurePdf(res, product, settings);
  } catch (err) {
    next(err);
  }
}

async function downloadFullCatalogue(req, res, next) {
  try {
    const [categories, products, settings] = await Promise.all([
      Category.find({ isActive: true }).sort({ displayOrder: 1 }).lean(),
      Product.find({ isActive: true }).sort({ displayOrder: 1, name: 1 }).lean(),
      CompanySettings.findOne({ singletonKey: 'primary' }).lean(),
    ]);

    if (settings?.generalBrochureUrl && settings.generalBrochureUrl.startsWith('/uploads/')) {
      const localFile = path.join(__dirname, '..', settings.generalBrochureUrl);
      if (fs.existsSync(localFile)) {
        return res.download(localFile, 'sp-industries-catalogue.pdf');
      }
    }

    return streamFullCataloguePdf(res, categories, products, settings);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getProducts,
  getProductBySlugOrId,
  createProduct,
  updateProduct,
  deleteProduct,
  downloadProductBrochure,
  downloadFullCatalogue,
};
