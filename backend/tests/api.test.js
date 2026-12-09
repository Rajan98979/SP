process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_for_sp_industries_verification_12345';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { PassThrough } = require('node:stream');
const request = require('supertest');

const { createApp } = require('../app');
const { scrubObject } = require('../middleware/sanitize');
const Admin = require('../models/Admin');
const Product = require('../models/Product');
const Enquiry = require('../models/Enquiry');
const Quotation = require('../models/Quotation');
const { signAdminToken } = require('../middleware/auth');
const { streamProductBrochurePdf, streamFullCataloguePdf } = require('../services/pdfService');
const {
  CATEGORIES_SEED,
  makeProductsSeed,
  SERVICES_SEED,
  PROJECTS_SEED,
  TESTIMONIALS_SEED,
  SETTINGS_SEED,
} = require('../utils/seedData');

const app = createApp();

describe('SP INDUSTRIES Security, Sanitization & Validation', () => {
  it('scrubObject removes NoSQL operators ($gt, $where) and dotted keys', () => {
    const dirty = {
      email: '  user@example.com\0  ',
      $where: 'malicious()',
      'nested.field': 'bad',
      filter: { $ne: '' },
      clean: 'ok',
    };
    const cleaned = scrubObject(dirty);
    assert.equal(cleaned.email, 'user@example.com');
    assert.equal(cleaned.$where, undefined);
    assert.equal(cleaned['nested.field'], undefined);
    assert.deepEqual(cleaned.filter, {});
    assert.equal(cleaned.clean, 'ok');
  });

  it('GET /api/health returns operational status', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.service, 'SP INDUSTRIES API');
  });

  it('GET /robots.txt disallows /admin and references sitemap.xml', async () => {
    const res = await request(app).get('/robots.txt');
    assert.equal(res.status, 200);
    assert.match(res.text, /Disallow: \/admin/);
    assert.match(res.text, /Sitemap: .*\/sitemap\.xml/);
  });

  it('rejects unauthenticated access to protected admin routes with 401', async () => {
    const protectedEndpoints = [
      ['get', '/api/auth/me'],
      ['get', '/api/dashboard/stats'],
      ['get', '/api/enquiries'],
      ['get', '/api/quotations'],
      ['get', '/api/newsletter'],
      ['post', '/api/products'],
      ['put', '/api/settings'],
      ['post', '/api/uploads/image'],
    ];

    for (const [method, url] of protectedEndpoints) {
      const res = await request(app)[method](url);
      assert.equal(res.status, 401, `Expected 401 for ${method.toUpperCase()} ${url}, got ${res.status}`);
    }
  });

  it('validates enquiry and quotation payloads before hitting database', async () => {
    const badEnquiry = await request(app).post('/api/enquiries').send({
      name: 'A',
      email: 'not-an-email',
      phone: '12',
      message: 'hi',
    });
    assert.equal(badEnquiry.status, 400);
    assert.equal(badEnquiry.body.success, false);

    const badQuote = await request(app).post('/api/quotations').send({
      customerName: 'R',
      companyName: 'C',
      email: 'invalid',
      phone: '123',
      quantity: 0,
    });
    assert.equal(badQuote.status, 400);
    assert.equal(badQuote.body.success, false);
  });

  it('validates login request payload format', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'bad-email',
      password: '',
    });
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
  });
});

describe('SP INDUSTRIES Mongoose Models & Password Hashing', () => {
  it('hashes and verifies Admin passwords securely with bcrypt', async () => {
    const admin = new Admin({
      name: 'Test Admin',
      email: 'test@spindustries.com',
      role: 'superadmin',
    });
    await admin.setPassword('StrongPass!2026');
    assert.ok(admin.passwordHash.startsWith('$2'));
    assert.notEqual(admin.passwordHash, 'StrongPass!2026');

    const ok = await admin.comparePassword('StrongPass!2026');
    const bad = await admin.comparePassword('WrongPassword');
    assert.equal(ok, true);
    assert.equal(bad, false);

    const token = signAdminToken(admin);
    assert.equal(typeof token, 'string');
    assert.equal(token.split('.').length, 3);
  });

  it('generates reference codes for Enquiries and Quotations on validate', async () => {
    const enq = new Enquiry({
      name: 'Rajesh Sharma',
      email: 'rajesh@example.com',
      phone: '+919999999999',
      message: 'Need 4 cleanroom doors for Unit B.',
    });
    await enq.validate();
    assert.match(enq.enquiryRef, /^SPE-\d{8}-[A-Z0-9]{4}$/);

    const quote = new Quotation({
      customerName: 'Anita Patel',
      companyName: 'Apex Engineering',
      email: 'anita@example.com',
      phone: '+918888888888',
      quantity: 3,
    });
    await quote.validate();
    assert.match(quote.quoteReference, /^SPQ-\d{8}-[A-Z0-9]{4}$/);
  });

  it('validates Product model schema against seed structure', async () => {
    const fakeCatId = '650000000000000000000001';
    const catMap = Object.fromEntries(
      CATEGORIES_SEED.map((c, idx) => [c.slug, { _id: `65000000000000000000000${idx}`, ...c }])
    );
    const seedProducts = makeProductsSeed(catMap);
    assert.equal(CATEGORIES_SEED.length, 10);
    assert.equal(seedProducts.length, 10);

    const prod = new Product({ ...seedProducts[0], category: fakeCatId });
    await prod.validate();
    assert.equal(prod.specifications[0].isIllustrative, true);
  });
});

describe('SP INDUSTRIES Seed Authenticity & PDF Generation', () => {
  it('enforces strict non-fabrication policy for projects, testimonials, and certifications', () => {
    assert.equal(SERVICES_SEED.length, 7);
    assert.ok(PROJECTS_SEED.every((p) => p.isDemonstration === true));
    assert.ok(TESTIMONIALS_SEED.every((t) => t.isVerified === false && t.isSampleTemplate === true));
    assert.deepEqual(SETTINGS_SEED.certifications, []);
    assert.deepEqual(SETTINGS_SEED.awards, []);
    assert.deepEqual(SETTINGS_SEED.clientLogos, []);
  });

  it('streams valid binary PDF buffers for product datasheet and full catalogue', async () => {
    const capturePdf = (fn) =>
      new Promise((resolve, reject) => {
        const chunks = [];
        const stream = new PassThrough();
        stream.setHeader = () => {};
        stream.on('data', (d) => chunks.push(d));
        stream.on('end', () => resolve(Buffer.concat(chunks)));
        stream.on('error', reject);
        fn(stream);
      });

    const catMap = Object.fromEntries(
      CATEGORIES_SEED.map((c, idx) => [c.slug, { _id: `65000000000000000000000${idx}`, ...c }])
    );
    const sampleProducts = makeProductsSeed(catMap);

    const singlePdf = await capturePdf((res) =>
      streamProductBrochurePdf(res, { ...sampleProducts[0], category: { name: 'Heavy Duty Industrial Doors' } }, SETTINGS_SEED)
    );
    assert.ok(singlePdf.length > 1000);
    assert.equal(singlePdf.subarray(0, 5).toString(), '%PDF-');

    const fullPdf = await capturePdf((res) =>
      streamFullCataloguePdf(res, CATEGORIES_SEED, sampleProducts, SETTINGS_SEED)
    );
    assert.ok(fullPdf.length > 1500);
    assert.equal(fullPdf.subarray(0, 5).toString(), '%PDF-');
  });
});

describe('SP INDUSTRIES End-to-End Local Store API Flow', () => {
  const localApp = createApp({ useLocalStore: true });

  it('serves all 10 categories, 10 products, enquiry/quotation submission, admin login, and PDF download', async () => {
    const catRes = await request(localApp).get('/api/categories');
    assert.equal(catRes.status, 200);
    assert.equal(catRes.body.data.length, 10);

    const prodRes = await request(localApp).get('/api/products');
    assert.equal(prodRes.status, 200);
    assert.equal(prodRes.body.data.length, 10);

    const enqRes = await request(localApp).post('/api/enquiries').send({
      name: 'Test Buyer',
      email: 'buyer@example.com',
      phone: '+919876543210',
      message: 'Requesting heavy steel doors details.',
    });
    assert.equal(enqRes.status, 201);
    assert.match(enqRes.body.data.enquiryRef, /^SPE-/);

    const quoteRes = await request(localApp).post('/api/quotations').send({
      customerName: 'Test Engineer',
      companyName: 'Industrial Test Co',
      email: 'eng@example.com',
      phone: '+919876543211',
      quantity: 4,
    });
    assert.equal(quoteRes.status, 201);
    assert.match(quoteRes.body.data.quoteReference, /^SPQ-/);

    const loginRes = await request(localApp).post('/api/auth/login').send({
      email: 'admin@spindustries.com',
      password: 'ChangeMe@SP2026!',
    });
    assert.equal(loginRes.status, 200);
    assert.ok(loginRes.body.token);

    const statsRes = await request(localApp)
      .get('/api/dashboard/stats')
      .set('Authorization', `Bearer ${loginRes.body.token}`);
    assert.equal(statsRes.status, 200);
    assert.equal(statsRes.body.data.kpis.totalProducts, 10);

    const pdfRes = await request(localApp).get('/api/products/catalogue.pdf');
    assert.equal(pdfRes.status, 200);
    assert.equal(pdfRes.headers['content-type'], 'application/pdf');
  });
});
