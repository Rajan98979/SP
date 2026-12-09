import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  ArrowUp,
  ChevronDown,
  Download,
  Mail,
  Menu,
  MessageSquare,
  Phone,
  Send,
  X,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import QuoteModal from '../components/QuoteModal';
import AnalyticsBridge from '../components/AnalyticsBridge';
import { useSettings } from '../hooks/useSettings';
import { productApi, promotionApi } from '../services/api';
import { subscribeNewsletterSupabase } from '../services/supabaseService';
import { buildTelLink, buildWhatsAppLink, trackAnalyticsEvent } from '../utils/whatsapp';

export default function PublicLayout() {
  const { settings, categories, promotions } = useSettings();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [productsMenuOpen, setProductsMenuOpen] = useState(false);
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [quoteProduct, setQuoteProduct] = useState(null);
  const [showBackTop, setShowBackTop] = useState(false);

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterMsg, setNewsletterMsg] = useState('');
  const [newsletterErr, setNewsletterErr] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  const topStrip = promotions.find((p) => p.placement === 'top_strip');

  useEffect(() => {
    setMobileOpen(false);
    setProductsMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onScroll = () => setShowBackTop(window.scrollY > 420);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const openQuoteModal = (product = null) => {
    setQuoteProduct(product);
    setQuoteModalOpen(true);
  };

  const handleNewsletter = async (e) => {
    e.preventDefault();
    if (subscribing) return;
    setNewsletterMsg('');
    setNewsletterErr('');
    if (!newsletterEmail.trim()) return;
    setSubscribing(true);
    try {
      const res = await subscribeNewsletterSupabase(newsletterEmail, 'footer');
      setNewsletterMsg(res.message);
      setNewsletterEmail('');
    } catch (err) {
      setNewsletterErr(err.message);
    } finally {
      setSubscribing(false);
    }
  };

  const navLinkClass = ({ isActive }) =>
    `px-3 py-2 text-sm font-semibold transition rounded-md ${
      isActive ? 'text-navy-900 bg-steel-100' : 'text-steel-700 hover:text-navy-900 hover:bg-steel-50'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-white text-steel-900">
      <AnalyticsBridge />

      {/* Promotional Announcement Strip */}
      {topStrip && (
        <div className="bg-amberforge-500 text-white text-xs sm:text-sm py-2 px-4">
          <div className="mx-auto max-w-7xl flex flex-wrap items-center justify-center sm:justify-between gap-2">
            <div className="flex items-center gap-2 font-medium text-center sm:text-left">
              <span className="rounded bg-navy-900 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amberforge-400">
                {topStrip.badgeText || 'CAMPAIGN'}
              </span>
              <span>{topStrip.title}</span>
            </div>
            <Link
              to={topStrip.ctaLink || '/contact?tab=quote'}
              onClick={() => promotionApi.trackClick(topStrip._id)}
              className="font-bold underline underline-offset-4 hover:text-navy-950"
            >
              {topStrip.ctaText || 'Request Project Quote'} →
            </Link>
          </div>
        </div>
      )}

      {/* Corporate Top Contact Strip */}
      <div className="bg-navy-950 text-steel-200 text-xs py-2 border-b border-navy-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={buildTelLink(settings.phone)}
              className="inline-flex items-center gap-1.5 hover:text-white transition"
            >
              <Phone className="h-3.5 w-3.5 text-amberforge-400" />
              <span>{settings.phone}</span>
            </a>
            <a
              href={`mailto:${settings.salesEmail || settings.email}`}
              className="inline-flex items-center gap-1.5 hover:text-white transition"
            >
              <Mail className="h-3.5 w-3.5 text-amberforge-400" />
              <span>{settings.salesEmail || settings.email}</span>
            </a>
          </div>

          <div className="flex items-center gap-4">
            <Link to="/contact?tab=callback" className="text-amberforge-300 hover:text-white font-semibold transition">
              Request Callback
            </Link>
            <a
              href={productApi.catalogueUrl()}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackAnalyticsEvent('download_brochure', { type: 'topbar_catalogue' })}
              className="inline-flex items-center gap-1 text-steel-200 hover:text-white transition"
            >
              <Download className="h-3.5 w-3.5 text-amberforge-400" />
              <span>Product Catalogue PDF</span>
            </a>
            <Link to="/admin/login" className="text-steel-400 hover:text-white transition">
              Admin Portal
            </Link>
          </div>
        </div>
      </div>

      {/* Sticky Corporate Navigation Header */}
      <header className="sticky top-0 z-40 border-b border-steel-200 bg-white/95 backdrop-blur-md shadow-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-18 py-3 items-center justify-between gap-4">
            <Link to="/" aria-label="SP INDUSTRIES Home">
              <BrandLogo variant="dark" />
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
              <NavLink to="/" end className={navLinkClass}>
                Home
              </NavLink>
              <NavLink to="/about" className={navLinkClass}>
                About Us
              </NavLink>

              {/* Mega Dropdown for Products */}
              <div
                className="relative"
                onMouseEnter={() => setProductsMenuOpen(true)}
                onMouseLeave={() => setProductsMenuOpen(false)}
              >
                <NavLink
                  to="/products"
                  className={({ isActive }) =>
                    `inline-flex items-center gap-1 px-3 py-2 text-sm font-semibold rounded-md transition ${
                      isActive ? 'text-navy-900 bg-steel-100' : 'text-steel-700 hover:text-navy-900 hover:bg-steel-50'
                    }`
                  }
                >
                  <span>Products</span>
                  <ChevronDown className="h-4 w-4" />
                </NavLink>

                {productsMenuOpen && (
                  <div className="absolute left-0 top-full w-[540px] rounded-xl border border-steel-200 bg-white p-4 shadow-2xl grid grid-cols-2 gap-1.5 z-50">
                    {categories.map((cat) => (
                      <Link
                        key={cat._id}
                        to={`/products?category=${cat.slug}`}
                        className="rounded-lg px-3 py-2 text-left transition hover:bg-steel-50"
                      >
                        <div className="text-xs font-bold text-navy-900">{cat.name}</div>
                        <div className="text-[11px] text-steel-500 line-clamp-1">{cat.shortTag}</div>
                      </Link>
                    ))}
                    <div className="col-span-2 mt-2 border-t border-steel-100 pt-2 flex items-center justify-between px-2">
                      <Link to="/products" className="text-xs font-bold text-navy-700 hover:underline">
                        View All Industrial Door Categories →
                      </Link>
                      <button
                        type="button"
                        onClick={() => openQuoteModal(null)}
                        className="text-xs font-bold text-amberforge-600 hover:underline"
                      >
                        Custom Door Quote
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <NavLink to="/services" className={navLinkClass}>
                Services
              </NavLink>
              <NavLink to="/industries" className={navLinkClass}>
                Industries
              </NavLink>
              <NavLink to="/projects" className={navLinkClass}>
                Projects
              </NavLink>
              <NavLink to="/quality" className={navLinkClass}>
                Quality
              </NavLink>
              <NavLink to="/clients" className={navLinkClass}>
                Clients
              </NavLink>
              <NavLink to="/contact" className={navLinkClass}>
                Contact
              </NavLink>
            </nav>

            {/* Right CTA & Mobile Menu Toggle */}
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => openQuoteModal(null)}
                className="hidden sm:inline-flex items-center gap-2 rounded-md bg-navy-900 px-4 py-2.5 text-xs font-bold tracking-wide uppercase text-white shadow-sm transition hover:bg-navy-800"
              >
                Request Quote
              </button>

              <button
                type="button"
                onClick={() => setMobileOpen((v) => !v)}
                aria-label="Toggle mobile navigation"
                className="lg:hidden rounded-md border border-steel-200 p-2 text-navy-900 hover:bg-steel-50"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-steel-200 bg-white px-4 py-4 space-y-1 shadow-lg max-h-[80vh] overflow-y-auto">
            {[
              ['/', 'Home'],
              ['/about', 'About Us'],
              ['/products', 'Products Catalogue'],
              ['/services', 'Services'],
              ['/industries', 'Industries We Serve'],
              ['/projects', 'Projects & Gallery'],
              ['/quality', 'Quality & Certifications'],
              ['/clients', 'Clients & Testimonials'],
              ['/contact', 'Contact Us'],
            ].map(([to, label]) => (
              <Link
                key={to}
                to={to}
                className="block rounded-md px-3 py-2.5 text-sm font-semibold text-steel-800 hover:bg-steel-100"
              >
                {label}
              </Link>
            ))}
            <div className="pt-3 flex flex-col gap-2 border-t border-steel-100">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openQuoteModal(null);
                }}
                className="w-full rounded-md bg-navy-900 py-2.5 text-sm font-bold text-white"
              >
                Request a Free Quote
              </button>
              <a
                href={buildWhatsAppLink(settings.whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full text-center rounded-md bg-emerald-600 py-2.5 text-sm font-bold text-white"
              >
                WhatsApp Enquiry
              </a>
            </div>
          </div>
        )}
      </header>

      {/* Active Route View */}
      <main className="flex-1">
        <Outlet context={{ openQuoteModal }} />
      </main>

      {/* Corporate Industrial Footer */}
      <footer className="bg-navy-950 text-steel-300 border-t border-navy-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
            {/* Brand Column */}
            <div className="lg:col-span-4 space-y-4">
              <BrandLogo variant="light" />
              <p className="text-sm text-steel-300 leading-relaxed">
                {settings.aboutSummary ||
                  'SP INDUSTRIES manufactures heavy-duty industrial doors, fire-rated doorsets, cleanroom access doors, acoustic barriers, and custom-engineered steel door solutions.'}
              </p>
              <div className="text-xs text-steel-400 space-y-1.5 pt-1">
                <p>
                  <strong className="text-white">Address:</strong> {settings.address}, {settings.city},{' '}
                  {settings.state}
                </p>
                <p>
                  <strong className="text-white">Phone:</strong>{' '}
                  <a href={buildTelLink(settings.phone)} className="hover:text-white underline">
                    {settings.phone}
                  </a>
                </p>
                <p>
                  <strong className="text-white">Email:</strong>{' '}
                  <a href={`mailto:${settings.email}`} className="hover:text-white underline">
                    {settings.email}
                  </a>
                </p>
              </div>
            </div>

            {/* Quick Navigation */}
            <div className="lg:col-span-2">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
                Company
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {[
                  ['Home', '/'],
                  ['About Us', '/about'],
                  ['Services', '/services'],
                  ['Industries', '/industries'],
                  ['Projects & Gallery', '/projects'],
                  ['Quality & Certifications', '/quality'],
                  ['Clients & Testimonials', '/clients'],
                  ['Contact Us', '/contact'],
                ].map(([label, path]) => (
                  <li key={path}>
                    <Link to={path} className="hover:text-white transition">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Door Categories */}
            <div className="lg:col-span-3">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
                Industrial Doors
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {categories.slice(0, 8).map((cat) => (
                  <li key={cat._id}>
                    <Link to={`/products?category=${cat.slug}`} className="hover:text-white transition">
                      {cat.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Newsletter & Brochure */}
            <div className="lg:col-span-3 space-y-4">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
                Technical Bulletins & Offers
              </h3>
              <p className="text-xs text-steel-400 leading-relaxed">
                Subscribe for new industrial door product announcements, engineering datasheets, and factory campaigns.
              </p>
              <form onSubmit={handleNewsletter} className="space-y-2">
                <div className="flex">
                  <input
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="Enter business email"
                    className="w-full rounded-l-md border border-navy-700 bg-navy-900 px-3 py-2 text-sm text-white placeholder-steel-400 focus:border-amberforge-400 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={subscribing}
                    aria-label="Subscribe to newsletter"
                    className="rounded-r-md bg-amberforge-500 px-3.5 py-2 text-white transition hover:bg-amberforge-600 disabled:opacity-50"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </div>
                {newsletterMsg && <p className="text-xs text-emerald-400">{newsletterMsg}</p>}
                {newsletterErr && <p className="text-xs text-red-400">{newsletterErr}</p>}
              </form>

              <div className="pt-2">
                <a
                  href={productApi.catalogueUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-md border border-steel-600 bg-navy-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-navy-800"
                >
                  <Download className="h-4 w-4 text-amberforge-400" />
                  <span>Download Catalogue PDF</span>
                </a>
              </div>
            </div>
          </div>

          <div className="mt-12 border-t border-navy-800 pt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-steel-400">
            <p>© {new Date().getFullYear()} {settings.companyName || 'SP INDUSTRIES'}. All Rights Reserved.</p>
            <div className="flex items-center gap-4">
              <a href="/sitemap.xml" className="hover:text-white">
                XML Sitemap
              </a>
              <Link to="/admin/login" className="hover:text-white">
                Admin Dashboard
              </Link>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Quick Enquiry Button */}
      <a
        href={buildWhatsAppLink(
          settings.whatsappNumber,
          'Hello SP INDUSTRIES, I would like to discuss heavy-duty industrial door requirements.'
        )}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackAnalyticsEvent('whatsapp_click', { source: 'floating_button' })}
        aria-label="Chat on WhatsApp with SP INDUSTRIES"
        className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-3 text-sm font-bold text-white shadow-xl transition hover:scale-105 hover:bg-emerald-700"
      >
        <MessageSquare className="h-5 w-5" />
        <span className="hidden sm:inline">WhatsApp Enquiry</span>
      </a>

      {/* Back to Top Button */}
      {showBackTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll back to top"
          className="fixed bottom-20 right-5 z-40 rounded-full border border-steel-300 bg-white p-3 text-navy-900 shadow-lg transition hover:bg-navy-900 hover:text-white"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      )}

      {/* Global Request Quotation Modal */}
      <QuoteModal
        isOpen={quoteModalOpen}
        onClose={() => setQuoteModalOpen(false)}
        prefilledProduct={quoteProduct}
      />
    </div>
  );
}
