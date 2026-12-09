const Category = require('../models/Category');
const Product = require('../models/Product');
const { generateUniqueSlug } = require('../utils/slugify');

async function getCategories(req, res, next) {
  try {
    const includeInactive = req.query.all === 'true' && Boolean(req.admin);
    const filter = includeInactive ? {} : { isActive: true };

    const categories = await Category.find(filter).sort({ displayOrder: 1, name: 1 }).lean();
    const counts = await Product.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);
    const countMap = new Map(counts.map((c) => [String(c._id), c.count]));

    const enriched = categories.map((cat) => ({
      ...cat,
      productCount: countMap.get(String(cat._id)) || 0,
    }));

    res.json({ success: true, data: enriched });
  } catch (err) {
    next(err);
  }
}

async function getCategoryBySlug(req, res, next) {
  try {
    const category = await Category.findOne({ slug: req.params.slug }).lean();
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found.' });
    }
    res.json({ success: true, data: category });
  } catch (err) {
    next(err);
  }
}

async function createCategory(req, res, next) {
  try {
    const slug = await generateUniqueSlug(Category, req.body.slug || req.body.name);
    const category = await Category.create({ ...req.body, slug });
    res.status(201).json({ success: true, data: category, message: 'Category created.' });
  } catch (err) {
    next(err);
  }
}

async function updateCategory(req, res, next) {
  try {
    const existing = await Category.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Category not found.' });
    }
    const oldSlug = existing.slug;
    if (req.body.name && !req.body.slug) {
      req.body.slug = existing.slug;
    } else if (req.body.slug && req.body.slug !== existing.slug) {
      req.body.slug = await generateUniqueSlug(Category, req.body.slug, existing._id);
    }

    Object.assign(existing, req.body);
    await existing.save();

    if (oldSlug !== existing.slug) {
      await Product.updateMany({ category: existing._id }, { categorySlug: existing.slug });
    }

    res.json({ success: true, data: existing, message: 'Category updated.' });
  } catch (err) {
    next(err);
  }
}

async function deleteCategory(req, res, next) {
  try {
    const linkedProducts = await Product.countDocuments({ category: req.params.id });
    if (linkedProducts > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete category while ${linkedProducts} product(s) are assigned to it.`,
      });
    }
    const deleted = await Category.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Category not found.' });
    }
    res.json({ success: true, message: 'Category deleted.' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getCategories,
  getCategoryBySlug,
  createCategory,
  updateCategory,
  deleteCategory,
};
