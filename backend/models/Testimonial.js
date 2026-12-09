const mongoose = require('mongoose');

const testimonialSchema = new mongoose.Schema(
  {
    authorName: {
      type: String,
      required: [true, 'Author label or name is required'],
      trim: true,
      maxlength: 120,
    },
    role: {
      type: String,
      trim: true,
      maxlength: 120,
      default: 'Facility Engineering Lead',
    },
    companyLabel: {
      type: String,
      trim: true,
      maxlength: 160,
      default: 'Verified Client Slot (Editable)',
    },
    sector: {
      type: String,
      trim: true,
      maxlength: 100,
      default: 'Industrial Manufacturing',
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: 5,
    },
    quote: {
      type: String,
      required: [true, 'Testimonial text is required'],
      trim: true,
      maxlength: 1200,
    },
    // Strictly enforce never presenting sample placeholders as verified real reviews
    isVerified: {
      type: Boolean,
      default: false,
      index: true,
    },
    isSampleTemplate: {
      type: Boolean,
      default: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

testimonialSchema.index({ isActive: 1, isVerified: 1, displayOrder: 1 });

module.exports = mongoose.model('Testimonial', testimonialSchema);
