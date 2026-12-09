const mongoose = require('mongoose');

const promotionalBannerSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Campaign or banner title is required'],
      trim: true,
      maxlength: 160,
    },
    subtitle: {
      type: String,
      trim: true,
      maxlength: 260,
      default: '',
    },
    badgeText: {
      type: String,
      trim: true,
      maxlength: 60,
      default: 'INDUSTRIAL CAMPAIGN',
    },
    description: {
      type: String,
      trim: true,
      maxlength: 1200,
      default: '',
    },
    offerCode: {
      type: String,
      trim: true,
      uppercase: true,
      maxlength: 40,
      default: '',
    },
    ctaText: {
      type: String,
      trim: true,
      maxlength: 60,
      default: 'Explore Solution',
    },
    ctaLink: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '/products',
    },
    bannerImage: {
      type: String,
      trim: true,
      default: '/images/hero-heavy-doors.png',
    },
    placement: {
      type: String,
      enum: ['hero_slide', 'top_strip', 'promo_section', 'product_spotlight', 'new_arrival'],
      default: 'promo_section',
      index: true,
    },
    linkedProduct: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      default: null,
    },
    accentTheme: {
      type: String,
      enum: ['navy', 'steel', 'amber', 'emerald'],
      default: 'navy',
    },
    startDate: {
      type: Date,
      default: null,
    },
    endDate: {
      type: Date,
      default: null,
    },
    priority: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    clickCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

promotionalBannerSchema.index({ placement: 1, isActive: 1, priority: -1 });

module.exports = mongoose.model('PromotionalBanner', promotionalBannerSchema);
