const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const { getJwtSecret } = require('../middleware/auth');
const { toSlug } = require('./slugify');
const { streamProductBrochurePdf, streamFullCataloguePdf } = require('../services/pdfService');
const { sendEnquiryNotifications, sendQuotationNotifications } = require('../services/emailService');
const { imageUpload, documentUpload } = require('../middleware/upload');
const { storeUploadedFile } = require('../services/uploadService');
const {
  CATEGORIES_SEED,
  makeProductsSeed,
  SERVICES_SEED,
  PROJECTS_SEED,
  TESTIMONIALS_SEED,
  makePromotionsSeed,
  SETTINGS_SEED,
} = require('./seedData');

const STORE_DIR = path.join(__dirname, '..', '.local-db');
const STORE_FILE = path.join(STORE_DIR, 'store.json');

function genId() {
  return crypto.randomBytes(12).toString('hex');
}

function nowIso() {
  return new Date().toISOString();
}

function createInitialStore() {
  const adminEmail = (process.env.ADMIN_SEED_EMAIL || 'admin@spindustries.com').toLowerCase();
  const adminPass = process.env.ADMIN_SEED_PASSWORD || 'ChangeMe@SP2026!';
  const adminHash = bcrypt.hashSync(adminPass, 10);

  const categories = CATEGORIES_SEED.map((c) => ({
    _id: genId(),
    ...c,
    isActive: true,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  }));
  const catMap = Object.fromEntries(categories.map((c) => [c.slug, c]));

  const products = makeProductsSeed(catMap).map((p) => ({
    _id: genId(),
    ...p,
    isActive: true,
    viewCount: 0,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  }));
  const prodMap = Object.fromEntries(products.map((p) => [p.slug, p]));

  const services = SERVICES_SEED.map((s) => ({
    _id: genId(),
    ...s,
    isActive: true,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  }));

  const projects = PROJECTS_SEED.map((pr) => ({
    _id: genId(),
    ...pr,
    isActive: true,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  }));

  const testimonials = TESTIMONIALS_SEED.map((t) => ({
    _id: genId(),
    ...t,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  }));

  const promotions = makePromotionsSeed(prodMap).map((pm) => ({
    _id: genId(),
    ...pm,
    clickCount: 0,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  }));

  return {
    admins: [
      {
        _id: genId(),
        name: process.env.ADMIN_SEED_NAME || 'SP Industries Admin',
        email: adminEmail,
        passwordHash: adminHash,
        role: 'superadmin',
        isActive: true,
        lastLoginAt: null,
      },
    ],
    categories,
    products,
    services,
    projects,
    testimonials,
    promotions,
    enquiries: [],
    quotations: [],
    subscribers: [],
    settings: { _id: genId(), ...SETTINGS_SEED },
  };
}

function loadStore() {
  if (!fs.existsSync(STORE_DIR)) fs.mkdirSync(STORE_DIR, { recursive: true });
  if (!fs.existsSync(STORE_FILE)) {
    const initial = createInitialStore();
    fs.writeFileSync(STORE_FILE, JSON.stringify(initial, null, 2));
    return initial;
  }
  return JSON.parse(fs.readFileSync(STORE_FILE, 'utf8'));
}

function saveStore(store) {
  if (!fs.existsSync(STORE_DIR)) fs.mkdirSync(STORE_DIR, { recursive: true });
  fs.writeFileSync(STORE_FILE, JSON.stringify(store, null, 2));
}

function populateProduct(product, store) {
  if (!product) return null;
  const cat = store.categories.find((c) => c._id === product.category);
  return {
    ...product,
    category: cat ? { _id: cat._id, name: cat.name, slug: cat.slug, shortTag: cat.shortTag, description: cat.description } : product.category,
  };
}

function createLocalFallbackRouter() {
  const router = express.Router();
  let store = loadStore();

  const persist = () => saveStore(store);

  const getTokenAdmin = (req) => {
    let token = req.cookies?.sp_admin_token;
    if (!token && req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.slice(7).trim();
    }
    if (!token) return null;
    try {
      const decoded = jwt.verify(token, getJwtSecret());
      const admin = store.admins.find((a) => a._id === decoded.id && a.isActive);
      if (!admin) return null;
      const { passwordHash, ...safe } = admin;
      return safe;
    } catch {
      return null;
    }
  };

  const protect = (req, res, next) => {
    const admin = getTokenAdmin(req);
    if (!admin) return res.status(401).json({ success: false, message: 'Authentication required.' });
    req.admin = admin;
    next();
  };

  const optAdmin = (req, _res, next) => {
    req.admin = getTokenAdmin(req);
    next();
  };

  // --- AUTH ---
  router.post('/auth/login', async (req, res) => {
    const { email, password } = req.body || {};
    const admin = store.admins.find((a) => a.email === String(email || '').toLowerCase() && a.isActive);
    if (!admin || !(await bcrypt.compare(String(password || ''), admin.passwordHash))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }
    admin.lastLoginAt = nowIso();
    persist();
    const token = jwt.sign({ id: admin._id, email: admin.email, role: admin.role }, getJwtSecret(), { expiresIn: '7d' });
    res.cookie('sp_admin_token', token, { httpOnly: true, sameSite: 'lax', maxAge: 7 * 86400000 });
    res.json({
      success: true,
      token,
      admin: { id: admin._id, name: admin.name, email: admin.email, role: admin.role },
    });
  });

  router.post('/auth/logout', (_req, res) => {
    res.clearCookie('sp_admin_token');
    res.json({ success: true });
  });

  router.get('/auth/me', protect, (req, res) => res.json({ success: true, admin: req.admin }));

  router.put('/auth/password', protect, async (req, res) => {
    const admin = store.admins.find((a) => a._id === req.admin._id);
    if (!admin || !(await bcrypt.compare(req.body.currentPassword || '', admin.passwordHash))) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
    }
    admin.passwordHash = await bcrypt.hash(req.body.newPassword, 10);
    persist();
    res.json({ success: true, message: 'Password updated successfully.' });
  });

  // --- CATEGORIES ---
  router.get('/categories', optAdmin, (req, res) => {
    const showAll = req.query.all === 'true' && Boolean(req.admin);
    const list = store.categories
      .filter((c) => showAll || c.isActive !== false)
      .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0))
      .map((c) => ({
        ...c,
        productCount: store.products.filter((p) => p.isActive !== false && p.category === c._id).length,
      }));
    res.json({ success: true, data: list });
  });

  router.post('/categories', protect, (req, res) => {
    const slug = toSlug(req.body.slug || req.body.name) || `cat-${Date.now()}`;
    const cat = { _id: genId(), ...req.body, slug, isActive: req.body.isActive !== false, createdAt: nowIso(), updatedAt: nowIso() };
    store.categories.push(cat);
    persist();
    res.status(201).json({ success: true, data: cat });
  });

  router.put('/categories/:id', protect, (req, res) => {
    const cat = store.categories.find((c) => c._id === req.params.id);
    if (!cat) return res.status(404).json({ success: false, message: 'Category not found.' });
    Object.assign(cat, req.body, { updatedAt: nowIso() });
    persist();
    res.json({ success: true, data: cat });
  });

  router.delete('/categories/:id', protect, (req, res) => {
    if (store.products.some((p) => p.category === req.params.id)) {
      return res.status(400).json({ success: false, message: 'Cannot delete category with assigned products.' });
    }
    store.categories = store.categories.filter((c) => c._id !== req.params.id);
    persist();
    res.json({ success: true });
  });

  // --- PRODUCTS & PDFs ---
  router.get('/products/catalogue.pdf', (_req, res) => {
    const cats = store.categories.filter((c) => c.isActive !== false);
    const prods = store.products.filter((p) => p.isActive !== false);
    return streamFullCataloguePdf(res, cats, prods, store.settings);
  });

  router.get('/products/:slug/brochure.pdf', (req, res) => {
    const prod = store.products.find((p) => p.slug === req.params.slug);
    if (!prod) return res.status(404).json({ success: false, message: 'Product not found.' });
    return streamProductBrochurePdf(res, populateProduct(prod, store), store.settings);
  });

  router.get('/products', optAdmin, (req, res) => {
    const { search = '', category = '', featured, productOfMonth, newArrival, fireRated, includeInactive, sort = 'order' } = req.query;
    let items = store.products.filter((p) => (includeInactive === 'true' && req.admin ? true : p.isActive !== false));
    if (category) items = items.filter((p) => p.categorySlug === category);
    if (featured === 'true') items = items.filter((p) => p.isFeatured);
    if (productOfMonth === 'true') items = items.filter((p) => p.isProductOfMonth);
    if (newArrival === 'true') items = items.filter((p) => p.isNewArrival);
    if (fireRated === 'true') items = items.filter((p) => p.fireRating && !['', 'N/A', 'Non-Rated'].includes(p.fireRating));
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      items = items.filter((p) =>
        [p.name, p.sku, p.shortDescription, p.description, ...(p.applications || []), ...(p.materials || [])]
          .join(' ')
          .toLowerCase()
          .includes(q)
      );
    }
    if (sort === 'name') items.sort((a, b) => a.name.localeCompare(b.name));
    else if (sort === 'popular') items.sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0));
    else if (sort === 'newest') items.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    else items.sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));

    res.json({ success: true, data: items.map((p) => populateProduct(p, store)) });
  });

  router.get('/products/:slugOrId', optAdmin, (req, res) => {
    const prod = store.products.find((p) => p._id === req.params.slugOrId || p.slug === req.params.slugOrId);
    if (!prod || (!prod.isActive && !req.admin)) return res.status(404).json({ success: false, message: 'Product not found.' });
    prod.viewCount = (prod.viewCount || 0) + 1;
    persist();
    const related = store.products
      .filter((p) => p._id !== prod._id && p.category === prod.category && p.isActive !== false)
      .slice(0, 3);
    res.json({ success: true, data: populateProduct(prod, store), related });
  });

  router.post('/products', protect, (req, res) => {
    const cat = store.categories.find((c) => c._id === req.body.category);
    if (!cat) return res.status(400).json({ success: false, message: 'Invalid category.' });
    if (req.body.isProductOfMonth) store.products.forEach((p) => (p.isProductOfMonth = false));
    const prod = {
      _id: genId(),
      ...req.body,
      slug: toSlug(req.body.slug || req.body.name) || `prod-${Date.now()}`,
      categorySlug: cat.slug,
      viewCount: 0,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };
    store.products.push(prod);
    persist();
    res.status(201).json({ success: true, data: populateProduct(prod, store) });
  });

  router.put('/products/:id', protect, (req, res) => {
    const prod = store.products.find((p) => p._id === req.params.id);
    if (!prod) return res.status(404).json({ success: false, message: 'Product not found.' });
    if (req.body.isProductOfMonth) store.products.forEach((p) => (p.isProductOfMonth = false));
    if (req.body.category) {
      const cat = store.categories.find((c) => c._id === req.body.category);
      if (cat) req.body.categorySlug = cat.slug;
    }
    Object.assign(prod, req.body, { updatedAt: nowIso() });
    persist();
    res.json({ success: true, data: populateProduct(prod, store) });
  });

  router.delete('/products/:id', protect, (req, res) => {
    store.products = store.products.filter((p) => p._id !== req.params.id);
    persist();
    res.json({ success: true });
  });

  // --- SERVICES ---
  router.get('/services', optAdmin, (req, res) => {
    const showAll = req.query.all === 'true' && Boolean(req.admin);
    const items = store.services.filter((s) => showAll || s.isActive !== false);
    res.json({ success: true, data: items });
  });

  router.post('/services', protect, (req, res) => {
    const item = { _id: genId(), ...req.body, slug: toSlug(req.body.title), isActive: true, createdAt: nowIso() };
    store.services.push(item);
    persist();
    res.status(201).json({ success: true, data: item });
  });

  router.delete('/services/:id', protect, (req, res) => {
    store.services = store.services.filter((s) => s._id !== req.params.id);
    persist();
    res.json({ success: true });
  });

  // --- PROJECTS ---
  router.get('/projects', optAdmin, (req, res) => {
    const showAll = req.query.all === 'true' && Boolean(req.admin);
    let items = store.projects.filter((p) => showAll || p.isActive !== false);
    if (req.query.type === 'verified') items = items.filter((p) => !p.isDemonstration);
    else if (req.query.type === 'demo') items = items.filter((p) => p.isDemonstration);
    res.json({ success: true, data: items });
  });

  router.post('/projects', protect, (req, res) => {
    const item = { _id: genId(), ...req.body, slug: toSlug(req.body.title), isActive: true, createdAt: nowIso() };
    store.projects.push(item);
    persist();
    res.status(201).json({ success: true, data: item });
  });

  router.delete('/projects/:id', protect, (req, res) => {
    store.projects = store.projects.filter((p) => p._id !== req.params.id);
    persist();
    res.json({ success: true });
  });

  // --- TESTIMONIALS ---
  router.get('/testimonials', optAdmin, (req, res) => {
    const showAll = req.query.all === 'true' && Boolean(req.admin);
    res.json({ success: true, data: store.testimonials.filter((t) => showAll || t.isActive !== false) });
  });

  router.post('/testimonials', protect, (req, res) => {
    const item = { _id: genId(), ...req.body, isActive: true, createdAt: nowIso() };
    store.testimonials.push(item);
    persist();
    res.status(201).json({ success: true, data: item });
  });

  router.delete('/testimonials/:id', protect, (req, res) => {
    store.testimonials = store.testimonials.filter((t) => t._id !== req.params.id);
    persist();
    res.json({ success: true });
  });

  // --- PROMOTIONS ---
  router.get('/promotions', optAdmin, (req, res) => {
    const showAll = req.query.all === 'true' && Boolean(req.admin);
    const now = new Date();
    let items = store.promotions.filter((p) => {
      if (showAll) return true;
      if (!p.isActive) return false;
      if (p.startDate && new Date(p.startDate) > now) return false;
      if (p.endDate && new Date(p.endDate) < now) return false;
      return true;
    });
    if (req.query.placement) items = items.filter((p) => p.placement === req.query.placement);
    items = items
      .sort((a, b) => (b.priority || 0) - (a.priority || 0))
      .map((p) => ({
        ...p,
        linkedProduct: p.linkedProduct ? store.products.find((pr) => pr._id === p.linkedProduct) || null : null,
      }));
    res.json({ success: true, data: items });
  });

  router.post('/promotions/:id/click', (req, res) => {
    const p = store.promotions.find((pm) => pm._id === req.params.id);
    if (p) {
      p.clickCount = (p.clickCount || 0) + 1;
      persist();
    }
    res.json({ success: true });
  });

  router.post('/promotions', protect, (req, res) => {
    const item = { _id: genId(), ...req.body, clickCount: 0, createdAt: nowIso() };
    store.promotions.push(item);
    persist();
    res.status(201).json({ success: true, data: item });
  });

  router.put('/promotions/:id', protect, (req, res) => {
    const item = store.promotions.find((p) => p._id === req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Banner not found.' });
    Object.assign(item, req.body, { updatedAt: nowIso() });
    persist();
    res.json({ success: true, data: item });
  });

  router.delete('/promotions/:id', protect, (req, res) => {
    store.promotions = store.promotions.filter((p) => p._id !== req.params.id);
    persist();
    res.json({ success: true });
  });

  // --- ENQUIRIES ---
  router.post('/enquiries', (req, res) => {
    const { name, email, phone, message } = req.body || {};
    if (!name || String(name).trim().length < 2 || !email || !String(email).includes('@') || !phone || !message) {
      return res.status(400).json({ success: false, message: 'Please provide valid name, email, phone, and enquiry message.' });
    }
    const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
    const enquiry = {
      _id: genId(),
      enquiryRef: `SPE-${stamp}-${rand}`,
      ...req.body,
      status: 'new',
      internalNotes: [],
      createdAt: nowIso(),
    };
    store.enquiries.unshift(enquiry);
    persist();
    sendEnquiryNotifications(enquiry, store.settings).catch(() => {});
    res.status(201).json({
      success: true,
      message: 'Your enquiry has been submitted successfully.',
      data: { id: enquiry._id, enquiryRef: enquiry.enquiryRef },
    });
  });

  router.get('/enquiries', protect, (req, res) => {
    let items = [...store.enquiries];
    if (req.query.status) items = items.filter((e) => e.status === req.query.status);
    if (req.query.search?.trim()) {
      const q = req.query.search.trim().toLowerCase();
      items = items.filter((e) =>
        [e.name, e.company, e.email, e.enquiryRef, e.subject].join(' ').toLowerCase().includes(q)
      );
    }
    res.json({ success: true, data: items });
  });

  router.put('/enquiries/:id', protect, (req, res) => {
    const item = store.enquiries.find((e) => e._id === req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Enquiry not found.' });
    if (req.body.status) item.status = req.body.status;
    if (req.body.note?.trim()) {
      item.internalNotes.push({ note: req.body.note.trim(), addedBy: req.admin.name, createdAt: nowIso() });
    }
    persist();
    res.json({ success: true, data: item });
  });

  router.delete('/enquiries/:id', protect, (req, res) => {
    store.enquiries = store.enquiries.filter((e) => e._id !== req.params.id);
    persist();
    res.json({ success: true });
  });

  // --- QUOTATIONS ---
  router.post('/quotations', (req, res) => {
    const { customerName, companyName, email, phone } = req.body || {};
    if (!customerName || !companyName || !email || !String(email).includes('@') || !phone) {
      return res.status(400).json({ success: false, message: 'Please provide customer name, company name, valid email, and phone.' });
    }
    const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
    const quote = {
      _id: genId(),
      quoteReference: `SPQ-${stamp}-${rand}`,
      ...req.body,
      status: 'pending',
      internalNotes: [],
      createdAt: nowIso(),
    };
    store.quotations.unshift(quote);
    persist();
    sendQuotationNotifications(quote, store.settings).catch(() => {});
    res.status(201).json({
      success: true,
      message: 'Quotation request submitted successfully.',
      data: { id: quote._id, quoteReference: quote.quoteReference },
    });
  });

  router.get('/quotations', protect, (req, res) => {
    let items = [...store.quotations];
    if (req.query.status) items = items.filter((q) => q.status === req.query.status);
    if (req.query.search?.trim()) {
      const s = req.query.search.trim().toLowerCase();
      items = items.filter((q) =>
        [q.customerName, q.companyName, q.email, q.quoteReference, q.productName].join(' ').toLowerCase().includes(s)
      );
    }
    res.json({ success: true, data: items });
  });

  router.put('/quotations/:id', protect, (req, res) => {
    const item = store.quotations.find((q) => q._id === req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Quotation not found.' });
    if (req.body.status) item.status = req.body.status;
    if (req.body.estimatedValue !== undefined) item.estimatedValue = req.body.estimatedValue;
    if (req.body.note?.trim()) {
      item.internalNotes.push({ note: req.body.note.trim(), addedBy: req.admin.name, createdAt: nowIso() });
    }
    persist();
    res.json({ success: true, data: item });
  });

  router.delete('/quotations/:id', protect, (req, res) => {
    store.quotations = store.quotations.filter((q) => q._id !== req.params.id);
    persist();
    res.json({ success: true });
  });

  // --- NEWSLETTER ---
  router.post('/newsletter/subscribe', (req, res) => {
    const email = String(req.body.email || '').toLowerCase().trim();
    if (!email || !email.includes('@')) return res.status(400).json({ success: false, message: 'Valid email is required.' });
    const exists = store.subscribers.find((s) => s.email === email);
    if (!exists) {
      store.subscribers.unshift({ _id: genId(), email, source: req.body.source || 'footer', status: 'subscribed', createdAt: nowIso() });
      persist();
    }
    res.status(201).json({ success: true, message: 'Subscribed successfully to SP INDUSTRIES technical bulletins.' });
  });

  router.get('/newsletter', protect, (_req, res) => {
    res.json({ success: true, data: store.subscribers });
  });

  router.delete('/newsletter/:id', protect, (req, res) => {
    store.subscribers = store.subscribers.filter((s) => s._id !== req.params.id);
    persist();
    res.json({ success: true });
  });

  // --- SETTINGS ---
  router.get('/settings', (_req, res) => res.json({ success: true, data: store.settings }));

  router.put('/settings', protect, (req, res) => {
    const payload = { ...req.body };
    delete payload._id;
    store.settings = { ...store.settings, ...payload };
    persist();
    res.json({ success: true, data: store.settings });
  });

  // --- UPLOADS ---
  router.post('/uploads/image', protect, imageUpload.single('file'), async (req, res, next) => {
    try {
      const result = await storeUploadedFile(req.file, req.body.folder || 'general', 'image');
      res.status(201).json({ success: true, data: result });
    } catch (e) {
      next(e);
    }
  });

  router.post('/uploads/document', protect, documentUpload.single('file'), async (req, res, next) => {
    try {
      const result = await storeUploadedFile(req.file, req.body.folder || 'brochures', 'raw');
      res.status(201).json({ success: true, data: result });
    } catch (e) {
      next(e);
    }
  });

  // --- DASHBOARD KPIs ---
  router.get('/dashboard/stats', protect, (_req, res) => {
    res.json({
      success: true,
      data: {
        kpis: {
          totalProducts: store.products.length,
          activeProducts: store.products.filter((p) => p.isActive !== false).length,
          totalCategories: store.categories.length,
          totalEnquiries: store.enquiries.filter((e) => e.status !== 'spam').length,
          newEnquiries: store.enquiries.filter((e) => e.status === 'new').length,
          totalQuotations: store.quotations.filter((q) => q.status !== 'spam').length,
          pendingQuotations: store.quotations.filter((q) => q.status === 'pending').length,
          activePromotions: store.promotions.filter((p) => p.isActive).length,
          totalSubscribers: store.subscribers.filter((s) => s.status === 'subscribed').length,
          totalProjects: store.projects.length,
        },
        recentEnquiries: store.enquiries.slice(0, 6),
        recentQuotations: store.quotations.slice(0, 6),
      },
    });
  });

  return router;
}

module.exports = { createLocalFallbackRouter };
