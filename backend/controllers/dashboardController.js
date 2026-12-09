const Product = require('../models/Product');
const Category = require('../models/Category');
const Enquiry = require('../models/Enquiry');
const Quotation = require('../models/Quotation');
const PromotionalBanner = require('../models/PromotionalBanner');
const NewsletterSubscriber = require('../models/NewsletterSubscriber');
const Project = require('../models/Project');

async function getDashboardStats(_req, res, next) {
  try {
    const [
      totalProducts,
      activeProducts,
      totalCategories,
      totalEnquiries,
      newEnquiries,
      totalQuotations,
      pendingQuotations,
      activePromotions,
      totalSubscribers,
      totalProjects,
      recentEnquiries,
      recentQuotations,
      categoryStats,
    ] = await Promise.all([
      Product.countDocuments(),
      Product.countDocuments({ isActive: true }),
      Category.countDocuments(),
      Enquiry.countDocuments({ status: { $ne: 'spam' } }),
      Enquiry.countDocuments({ status: 'new' }),
      Quotation.countDocuments({ status: { $ne: 'spam' } }),
      Quotation.countDocuments({ status: 'pending' }),
      PromotionalBanner.countDocuments({ isActive: true }),
      NewsletterSubscriber.countDocuments({ status: 'subscribed' }),
      Project.countDocuments(),
      Enquiry.find()
        .sort({ createdAt: -1 })
        .limit(6)
        .select('enquiryRef name company email phone productName subject status createdAt')
        .lean(),
      Quotation.find()
        .sort({ createdAt: -1 })
        .limit(6)
        .select('quoteReference customerName companyName productName quantity status createdAt')
        .lean(),
      Product.aggregate([
        { $group: { _id: '$categorySlug', count: { $sum: 1 }, views: { $sum: '$viewCount' } } },
        { $sort: { count: -1 } },
      ]),
    ]);

    res.json({
      success: true,
      data: {
        kpis: {
          totalProducts,
          activeProducts,
          totalCategories,
          totalEnquiries,
          newEnquiries,
          totalQuotations,
          pendingQuotations,
          activePromotions,
          totalSubscribers,
          totalProjects,
        },
        recentEnquiries,
        recentQuotations,
        categoryStats,
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getDashboardStats };
