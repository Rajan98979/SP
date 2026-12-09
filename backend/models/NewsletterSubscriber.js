const mongoose = require('mongoose');

const newsletterSubscriberSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
    },
    name: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    company: {
      type: String,
      trim: true,
      maxlength: 160,
      default: '',
    },
    industry: {
      type: String,
      trim: true,
      maxlength: 100,
      default: '',
    },
    source: {
      type: String,
      trim: true,
      maxlength: 100,
      default: 'footer',
    },
    status: {
      type: String,
      enum: ['subscribed', 'unsubscribed'],
      default: 'subscribed',
      index: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('NewsletterSubscriber', newsletterSubscriberSchema);
