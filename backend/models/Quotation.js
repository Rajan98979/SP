const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema(
  {
    note: { type: String, required: true, trim: true, maxlength: 1000 },
    addedBy: { type: String, trim: true, default: 'Admin' },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const quotationSchema = new mongoose.Schema(
  {
    quoteReference: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    customerName: {
      type: String,
      required: [true, 'Customer name is required'],
      trim: true,
      maxlength: 120,
    },
    companyName: {
      type: String,
      required: [true, 'Company or organization name is required'],
      trim: true,
      maxlength: 160,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      maxlength: 40,
    },
    whatsapp: {
      type: String,
      trim: true,
      maxlength: 40,
      default: '',
    },
    projectLocation: {
      type: String,
      trim: true,
      maxlength: 180,
      default: '',
    },
    industry: {
      type: String,
      trim: true,
      maxlength: 120,
      default: 'Manufacturing',
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      default: null,
    },
    productName: {
      type: String,
      trim: true,
      maxlength: 180,
      default: 'Custom Heavy-Duty Industrial Door',
    },
    categoryName: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    doorConfiguration: {
      type: String,
      trim: true,
      maxlength: 100,
      default: 'Double Leaf Hinged',
    },
    quantity: {
      type: Number,
      min: 1,
      max: 10000,
      default: 1,
    },
    dimensions: {
      widthMm: { type: String, trim: true, maxlength: 40, default: '' },
      heightMm: { type: String, trim: true, maxlength: 40, default: '' },
      wallThicknessMm: { type: String, trim: true, maxlength: 40, default: '' },
    },
    finishPreference: {
      type: String,
      trim: true,
      maxlength: 120,
      default: 'Powder Coated Steel',
    },
    fireRatingRequired: {
      type: String,
      trim: true,
      maxlength: 100,
      default: 'Standard Non-Rated',
    },
    hardwareRequirements: {
      type: String,
      trim: true,
      maxlength: 400,
      default: '',
    },
    timeline: {
      type: String,
      trim: true,
      maxlength: 120,
      default: 'Within 4-8 weeks',
    },
    additionalNotes: {
      type: String,
      trim: true,
      maxlength: 4000,
      default: '',
    },
    status: {
      type: String,
      enum: ['pending', 'reviewing', 'sent', 'approved', 'rejected', 'spam'],
      default: 'pending',
      index: true,
    },
    estimatedValue: {
      type: String,
      trim: true,
      maxlength: 100,
      default: '',
    },
    internalNotes: {
      type: [noteSchema],
      default: [],
    },
  },
  { timestamps: true }
);

quotationSchema.pre('validate', function (next) {
  if (!this.quoteReference) {
    const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
    this.quoteReference = `SPQ-${stamp}-${rand}`;
  }
  next();
});

quotationSchema.index({ createdAt: -1 });
quotationSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('Quotation', quotationSchema);
