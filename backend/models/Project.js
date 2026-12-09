const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Project title is required'],
      trim: true,
      maxlength: 180,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    sector: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
      default: 'Manufacturing',
    },
    location: {
      type: String,
      trim: true,
      maxlength: 140,
      default: 'Demonstration Facility (Editable)',
    },
    completionYear: {
      type: String,
      trim: true,
      maxlength: 30,
      default: 'Illustrative Scope',
    },
    doorTypesUsed: {
      type: [String],
      default: [],
    },
    scopeSummary: {
      type: String,
      required: true,
      trim: true,
      maxlength: 450,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 4000,
      default: '',
    },
    images: {
      type: [String],
      default: ['/images/project-facility-corridor.png'],
    },
    clientLabel: {
      type: String,
      trim: true,
      maxlength: 160,
      default: 'Demonstration Project Showcase',
    },
    // Strictly distinguish demonstration placeholders from admin-verified completed client projects
    isDemonstration: {
      type: Boolean,
      default: true,
      index: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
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

projectSchema.index({ isActive: 1, isDemonstration: 1, displayOrder: 1 });

module.exports = mongoose.model('Project', projectSchema);
