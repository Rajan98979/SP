const mongoose = require('mongoose');

const processStepSchema = new mongoose.Schema(
  {
    stepNumber: { type: Number, required: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 400, default: '' },
  },
  { _id: false }
);

const serviceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Service title is required'],
      trim: true,
      maxlength: 140,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    shortDescription: {
      type: String,
      required: true,
      trim: true,
      maxlength: 400,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 4000,
    },
    iconName: {
      type: String,
      trim: true,
      default: 'Wrench',
    },
    image: {
      type: String,
      trim: true,
      default: '/images/hero-manufacturing-plant.png',
    },
    deliverables: {
      type: [String],
      default: [],
    },
    processSteps: {
      type: [processStepSchema],
      default: [],
    },
    industries: {
      type: [String],
      default: [],
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

serviceSchema.index({ displayOrder: 1, isActive: 1 });

module.exports = mongoose.model('Service', serviceSchema);
