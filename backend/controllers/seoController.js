const Product = require('../models/Product');
const Category = require('../models/Category');

async function getSitemapXml(req, res, next) {
  try {
    const baseUrl = (process.env.SITE_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
    const staticRoutes = [
      '/',
      '/about',
      '/products',
      '/services',
      '/industries',
      '/projects',
      '/clients',
      '/quality',
      '/contact',
    ];

    const [products, categories] = await Promise.all([
      Product.find({ isActive: true }).select('slug updatedAt').lean(),
      Category.find({ isActive: true }).select('slug updatedAt').lean(),
    ]);

    const urls = [
      ...staticRoutes.map((route) => ({
        loc: `${baseUrl}${route}`,
        lastmod: new Date().toISOString().split('T')[0],
        priority: route === '/' ? '1.0' : '0.8',
      })),
      ...categories.map((c) => ({
        loc: `${baseUrl}/products?category=${encodeURIComponent(c.slug)}`,
        lastmod: (c.updatedAt || new Date()).toISOString().split('T')[0],
        priority: '0.7',
      })),
      ...products.map((p) => ({
        loc: `${baseUrl}/products/${encodeURIComponent(p.slug)}`,
        lastmod: (p.updatedAt || new Date()).toISOString().split('T')[0],
        priority: '0.9',
      })),
    ];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;

    res.setHeader('Content-Type', 'application/xml');
    res.send(xml);
  } catch (err) {
    next(err);
  }
}

function getRobotsTxt(req, res) {
  const baseUrl = (process.env.SITE_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
  res.setHeader('Content-Type', 'text/plain');
  res.send(`User-agent: *
Allow: /
Disallow: /admin
Disallow: /api/admin

Sitemap: ${baseUrl}/sitemap.xml
`);
}

module.exports = { getSitemapXml, getRobotsTxt };
