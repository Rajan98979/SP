const express = require('express');
const path = require('path');
const fs = require('fs');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');

const { sanitizeRequest } = require('./middleware/sanitize');
const { apiLimiter } = require('./middleware/rateLimiter');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');
const { getSitemapXml, getRobotsTxt } = require('./controllers/seoController');
const { createLocalFallbackRouter } = require('./utils/localFallbackRouter');

const authRoutes = require('./routes/authRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const productRoutes = require('./routes/productRoutes');
const serviceRoutes = require('./routes/serviceRoutes');
const enquiryRoutes = require('./routes/enquiryRoutes');
const quotationRoutes = require('./routes/quotationRoutes');
const projectRoutes = require('./routes/projectRoutes');
const testimonialRoutes = require('./routes/testimonialRoutes');
const promotionRoutes = require('./routes/promotionRoutes');
const newsletterRoutes = require('./routes/newsletterRoutes');
const settingsRoutes = require('./routes/settingsRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

function createApp(options = {}) {
  const app = express();

  app.set('trust proxy', 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      contentSecurityPolicy: false,
    })
  );

  const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin) || process.env.NODE_ENV !== 'production') {
          return callback(null, true);
        }
        return callback(new Error('Origin not allowed by CORS policy'));
      },
      credentials: true,
    })
  );

  if (process.env.NODE_ENV !== 'test') {
    app.use(morgan('dev'));
  }

  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));
  app.use(cookieParser(process.env.COOKIE_SECRET || 'sp_cookie_secret'));
  app.use(sanitizeRequest);

  // Serve uploaded images & PDF brochures safely
  const uploadsDir = path.join(__dirname, 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  app.use('/uploads', express.static(uploadsDir));

  // Health Check
  app.get('/api/health', (_req, res) => {
    res.json({
      success: true,
      service: 'SP INDUSTRIES API',
      status: 'operational',
      timestamp: new Date().toISOString(),
    });
  });

  // SEO endpoints
  app.get('/sitemap.xml', (req, res, next) => {
    if (options.useLocalStore) {
      const baseUrl = (process.env.SITE_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
      const { CATEGORIES_SEED, makeProductsSeed } = require('./utils/seedData');
      const cats = Object.fromEntries(CATEGORIES_SEED.map((c, i) => [c.slug, { _id: String(i), ...c }]));
      const prods = makeProductsSeed(cats);
      const staticRoutes = ['/', '/about', '/products', '/services', '/industries', '/projects', '/clients', '/quality', '/contact'];
      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[
        ...staticRoutes.map((r) => `  <url><loc>${baseUrl}${r}</loc></url>`),
        ...prods.map((p) => `  <url><loc>${baseUrl}/products/${p.slug}</loc></url>`),
      ].join('\n')}\n</urlset>`;
      res.setHeader('Content-Type', 'application/xml');
      return res.send(xml);
    }
    return getSitemapXml(req, res, next);
  });
  app.get('/robots.txt', getRobotsTxt);

  // Rate-limited REST API
  app.use('/api', apiLimiter);
  if (options.useLocalStore) {
    app.use('/api', createLocalFallbackRouter());
  } else {
    app.use('/api/auth', authRoutes);
    app.use('/api/categories', categoryRoutes);
    app.use('/api/products', productRoutes);
    app.use('/api/services', serviceRoutes);
    app.use('/api/enquiries', enquiryRoutes);
    app.use('/api/quotations', quotationRoutes);
    app.use('/api/projects', projectRoutes);
    app.use('/api/testimonials', testimonialRoutes);
    app.use('/api/promotions', promotionRoutes);
    app.use('/api/newsletter', newsletterRoutes);
    app.use('/api/settings', settingsRoutes);
    app.use('/api/uploads', uploadRoutes);
    app.use('/api/dashboard', dashboardRoutes);
  }

  // Production SPA fallback if frontend/dist exists
  const frontendDist = path.join(__dirname, '..', 'frontend', 'dist');
  if (fs.existsSync(frontendDist)) {
    app.use(express.static(frontendDist));
    app.get('*', (req, res, next) => {
      if (req.originalUrl.startsWith('/api') || req.originalUrl.startsWith('/uploads')) {
        return next();
      }
      res.sendFile(path.join(frontendDist, 'index.html'));
    });
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
