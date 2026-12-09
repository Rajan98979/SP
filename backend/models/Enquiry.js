const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema(
  {
    note: { type: String, required: true, trim: true, maxlength: 1000 },
    addedBy: { type: String, trim: true, default: 'Admin' },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const enquirySchema = new mongoose.Schema(
  {
    enquiryRef: {
      type: String,
      unique: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Customer name is required'],
      trim: true,
      maxlength: 120,
    },
    company: {
      type: String,
      trim: true,
      maxlength: 160,
      default: '',
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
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
    city: {
      type: String,
      trim: true,
      maxlength: 100,
      default: '',
    },
    subject: {
      type: String,
      trim: true,
      maxlength: 200,
      default: 'Industrial Door Business Enquiry',
    },
    message: {
      type: String,
      required: [true, 'Enquiry message is required'],
      trim: true,
      maxlength: 4000,
    },
    type: {
      type: String,
      enum: ['general', 'product', 'service', 'campaign'],
      default: 'general',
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
      default: '',
    },
    sourcePage: {
      type: String,
      trim: true,
      maxlength: 200,
      default: '/',
    },
    status: {
      type: String,
      enum: ['new', 'in_review', 'contacted', 'quoted', 'closed', 'spam'],
      default: 'new',
      index: true,
    },
    internalNotes: {
      type: [noteSchema],
      default: [],
    },
    ipAddress: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { timestamps: true }
);

enquirySchema.pre('validate', function (next) {
  if (!this.enquiryRef) {
    const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
    this.enquiryRef = `SPE-${stamp}-${rand}`;
  }
  next();
});

enquirySchema.index({ createdAt: -1 });
enquirySchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('Enquiry', enquirySchema);
