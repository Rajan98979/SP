const mongoose = require('mongoose');

const certificationSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    issuer: { type: String, trim: true, maxlength: 160, default: '' },
    certificateCode: { type: String, trim: true, maxlength: 100, default: '' },
    validUntil: { type: String, trim: true, maxlength: 60, default: '' },
    documentUrl: { type: String, trim: true, default: '' },
    description: { type: String, trim: true, maxlength: 600, default: '' },
    isVerified: { type: Boolean, default: false },
  },
  { _id: true }
);

const awardSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    awardingBody: { type: String, trim: true, maxlength: 160, default: '' },
    year: { type: String, trim: true, maxlength: 20, default: '' },
    description: { type: String, trim: true, maxlength: 600, default: '' },
    documentUrl: { type: String, trim: true, default: '' },
    isVerified: { type: Boolean, default: false },
  },
  { _id: true }
);

const clientLogoSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 140 },
    sector: { type: String, trim: true, maxlength: 100, default: '' },
    logoUrl: { type: String, trim: true, default: '' },
    websiteUrl: { type: String, trim: true, default: '' },
    isVerified: { type: Boolean, default: false },
  },
  { _id: true }
);

const teamMemberSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    role: { type: String, required: true, trim: true, maxlength: 120 },
    department: { type: String, trim: true, maxlength: 100, default: 'Engineering' },
    bio: { type: String, trim: true, maxlength: 600, default: '' },
    photoUrl: { type: String, trim: true, default: '' },
    isPlaceholder: { type: Boolean, default: true },
  },
  { _id: true }
);

const companySettingsSchema = new mongoose.Schema(
  {
    singletonKey: {
      type: String,
      unique: true,
      default: 'primary',
    },
    companyName: { type: String, trim: true, default: 'SP INDUSTRIES' },
    tagline: {
      type: String,
      trim: true,
      default: 'Heavy Doors Manufacturing & Industrial Solutions',
    },
    heroHeadline: {
      type: String,
      trim: true,
      default: 'ENGINEERING STRONGER SPACES WITH SP INDUSTRIES',
    },
    heroSubheadline: {
      type: String,
      trim: true,
      default:
        'Premium Heavy-Duty Doors. Reliable Industrial Solutions. Built for Strength, Safety and Performance.',
    },
    aboutSummary: { type: String, trim: true, default: '' },
    mission: { type: String, trim: true, default: '' },
    vision: { type: String, trim: true, default: '' },
    historySummary: { type: String, trim: true, default: '' },
    qualityCommitment: { type: String, trim: true, default: '' },
    safetyCommitment: { type: String, trim: true, default: '' },
    // Editable placeholder contact details
    address: {
      type: String,
      trim: true,
      default: 'Plot No. [Editable Placeholder], Industrial Manufacturing Estate, Sector II',
    },
    city: { type: String, trim: true, default: 'Industrial Hub (Editable)' },
    state: { type: String, trim: true, default: 'State (Editable)' },
    country: { type: String, trim: true, default: 'India' },
    postalCode: { type: String, trim: true, default: '000000' },
    phone: { type: String, trim: true, default: '+91-000-000-0000 (Placeholder)' },
    secondaryPhone: { type: String, trim: true, default: '' },
    whatsappNumber: { type: String, trim: true, default: '910000000000' },
    email: { type: String, trim: true, default: 'info@spindustries-example.com' },
    salesEmail: { type: String, trim: true, default: 'sales@spindustries-example.com' },
    businessHours: {
      type: String,
      trim: true,
      default: 'Mon - Sat: 09:00 AM - 06:30 PM (Editable)',
    },
    mapEmbedUrl: {
      type: String,
      trim: true,
      default:
        'https://www.openstreetmap.org/export/embed.html?bbox=72.80%2C19.05%2C72.95%2C19.15&layer=mapnik',
    },
    googleMapsLink: {
      type: String,
      trim: true,
      default: 'https://maps.google.com/?q=Industrial+Estate',
    },
    socialLinks: {
      linkedin: { type: String, trim: true, default: '' },
      facebook: { type: String, trim: true, default: '' },
      instagram: { type: String, trim: true, default: '' },
      youtube: { type: String, trim: true, default: '' },
      twitter: { type: String, trim: true, default: '' },
    },
    analytics: {
      googleAnalyticsId: { type: String, trim: true, default: '' },
      googleSearchConsoleMeta: { type: String, trim: true, default: '' },
      metaPixelId: { type: String, trim: true, default: '' },
    },
    seoDefaults: {
      title: {
        type: String,
        trim: true,
        default: 'SP INDUSTRIES | Heavy-Duty Industrial Doors & Engineering Solutions',
      },
      description: {
        type: String,
        trim: true,
        default:
          'SP INDUSTRIES manufactures heavy-duty industrial doors, steel doors, fire-rated doors, cleanroom doorsets, acoustic doors, and custom-engineered automated industrial access systems.',
      },
      keywords: {
        type: String,
        trim: true,
        default:
          'heavy duty industrial doors, industrial steel doors, fire rated doors, cleanroom doors, acoustic doors, sliding industrial doors, SP INDUSTRIES',
      },
    },
    generalBrochureUrl: { type: String, trim: true, default: '/api/products/catalogue.pdf' },
    certifications: { type: [certificationSchema], default: [] },
    awards: { type: [awardSchema], default: [] },
    clientLogos: { type: [clientLogoSchema], default: [] },
    teamMembers: { type: [teamMemberSchema], default: [] },
    manufacturingCapabilities: [
      {
        title: { type: String, trim: true },
        description: { type: String, trim: true },
        specHighlight: { type: String, trim: true },
      },
    ],
    whyChooseUs: [
      {
        title: { type: String, trim: true },
        description: { type: String, trim: true },
        badge: { type: String, trim: true },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('CompanySettings', companySettingsSchema);
