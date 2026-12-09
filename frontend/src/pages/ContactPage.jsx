import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Clock, FileText, Mail, MapPin, MessageSquare, Phone, PhoneCall } from 'lucide-react';
import { useSettings } from '../hooks/useSettings';
import { useSEO } from '../hooks/useSEO';
import { productCmsApi } from '../services/supabaseCmsService';
import {
  submitQuotationRequest,
  isValidEmail,
  isValidPhone,
} from '../services/supabaseService';
import { buildTelLink, buildWhatsAppLink, trackAnalyticsEvent } from '../utils/whatsapp';
import EnquiryForm from '../components/EnquiryForm';
import CallbackForm from '../components/CallbackForm';

const INITIAL_QUOTE = {
  customerName: '',
  companyName: '',
  email: '',
  phone: '',
  projectLocation: '',
  industry: 'Manufacturing',
  product: '',
  productName: 'Heavy Duty Industrial Door',
  doorConfiguration: 'Double Leaf Hinged',
  quantity: 1,
  widthMm: '',
  heightMm: '',
  wallThicknessMm: '',
  finishPreference: 'Powder Coated Steel',
  fireRatingRequired: 'Standard Non-Rated',
  timeline: 'Within 4-8 weeks',
  additionalNotes: '',
  honeypot: '',
};

export default function ContactPage() {
  const { settings } = useSettings();
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const activeTab =
    tabParam === 'quote' ? 'quote' : tabParam === 'callback' ? 'callback' : 'enquiry';

  const [products, setProducts] = useState([]);
  const [quoteForm, setQuoteForm] = useState(INITIAL_QUOTE);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [quoteError, setQuoteError] = useState('');
  const [quoteRef, setQuoteRef] = useState('');

  useSEO({
    title: 'Contact Us & Request a Free Quote',
    description:
      'Contact SP INDUSTRIES for industrial door specifications, custom quotes, callback scheduling, technical consultations, and WhatsApp sales support.',
  });

  useEffect(() => {
    productCmsApi
      .list({ limit: 50 })
      .then((res) => setProducts(res.data || []))
      .catch(() => {});
  }, []);

  const switchTab = (tab) => {
    const next = new URLSearchParams(searchParams);
    if (tab === 'quote' || tab === 'callback') next.set('tab', tab);
    else next.delete('tab');
    setSearchParams(next, { replace: true });
  };

  const handleQuoteSubmit = async (e) => {
    e.preventDefault();
    if (quoteLoading) return;
    setQuoteError('');

    if (quoteForm.customerName.trim().length < 2 || quoteForm.companyName.trim().length < 2) {
      setQuoteError('Please enter your full name and company name.');
      return;
    }
    if (!isValidEmail(quoteForm.email)) {
      setQuoteError('Please enter a valid business email address.');
      return;
    }
    if (!isValidPhone(quoteForm.phone)) {
      setQuoteError('Please enter a valid 7–15 digit phone number.');
      return;
    }

    setQuoteLoading(true);
    try {
      const selectedProd = products.find((p) => p._id === quoteForm.product || p.slug === quoteForm.product);
      const res = await submitQuotationRequest({
        ...quoteForm,
        productSlug: selectedProd?.slug || '',
        productName: selectedProd ? selectedProd.name : quoteForm.productName,
      });
      setQuoteRef(res.quoteReference);
      setQuoteForm(INITIAL_QUOTE);
      trackAnalyticsEvent('submit_quote', { source: 'contact_page' });
    } catch (err) {
      setQuoteError(err.message);
    } finally {
      setQuoteLoading(false);
    }
  };

  return (
    <div className="bg-steel-50 min-h-screen">
      <section className="bg-navy-950 text-white py-14 bg-navy-grid">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-amberforge-400">
            Connect With Our Team
          </span>
          <h1 className="mt-2 font-display text-3xl sm:text-5xl font-extrabold">
            Contact Us & Quotation Desk
          </h1>
          <p className="mt-3 max-w-2xl text-steel-200 text-base">
            Submit a business enquiry, request a detailed custom quotation with aperture dimensions, or schedule an engineering callback.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Editable Contact Details & Map */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-steel-200 bg-white p-6 sm:p-7 shadow-steel space-y-5">
            <h2 className="font-display text-2xl font-bold text-navy-900">
              {settings.companyName || 'SP INDUSTRIES'}
            </h2>

            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 shrink-0 text-amberforge-600 mt-0.5" />
                <div>
                  <div className="font-bold text-navy-900">Manufacturing & Office Address</div>
                  <p className="text-steel-600">
                    {settings.address}, {settings.city}, {settings.state} {settings.postalCode},{' '}
                    {settings.country}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 shrink-0 text-amberforge-600 mt-0.5" />
                <div>
                  <div className="font-bold text-navy-900">Phone / Click-to-Call</div>
                  <a href={buildTelLink(settings.phone)} className="text-navy-700 font-semibold hover:underline block">
                    {settings.phone}
                  </a>
                  {settings.secondaryPhone && (
                    <a href={buildTelLink(settings.secondaryPhone)} className="text-steel-600 hover:underline block">
                      {settings.secondaryPhone}
                    </a>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 shrink-0 text-amberforge-600 mt-0.5" />
                <div>
                  <div className="font-bold text-navy-900">Business & Sales Email</div>
                  <a href={`mailto:${settings.email}`} className="text-navy-700 hover:underline block">
                    {settings.email}
                  </a>
                  {settings.salesEmail && (
                    <a href={`mailto:${settings.salesEmail}`} className="text-steel-600 hover:underline block">
                      {settings.salesEmail}
                    </a>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="h-5 w-5 shrink-0 text-amberforge-600 mt-0.5" />
                <div>
                  <div className="font-bold text-navy-900">Working Hours</div>
                  <p className="text-steel-600">{settings.businessHours}</p>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <a
                href={buildWhatsAppLink(
                  settings.whatsappNumber,
                  'Hello SP INDUSTRIES team, I would like to request industrial door details.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 py-3 text-sm font-bold text-white shadow hover:bg-emerald-700 transition"
              >
                <MessageSquare className="h-4 w-4" />
                Direct WhatsApp Sales Desk
              </a>
            </div>
          </div>

          {/* Interactive Location Map */}
          <div className="overflow-hidden rounded-2xl border border-steel-200 bg-white shadow-steel">
            <div className="flex items-center justify-between border-b border-steel-100 px-5 py-3">
              <span className="font-display text-sm font-bold text-navy-900">Facility Location Map</span>
              {settings.googleMapsLink && (
                <a
                  href={settings.googleMapsLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-bold text-navy-700 hover:underline"
                >
                  Open in Google Maps →
                </a>
              )}
            </div>
            <iframe
              title="SP INDUSTRIES Location Map"
              src={
                settings.mapEmbedUrl ||
                'https://www.openstreetmap.org/export/embed.html?bbox=72.80%2C19.05%2C72.95%2C19.15&layer=mapnik'
              }
              className="h-64 w-full border-0"
              loading="lazy"
            />
          </div>
        </div>

        {/* Right: Tabbed Enquiry, Quotation & Callback Forms */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-steel-200 bg-white p-6 sm:p-8 shadow-industrial">
            <div className="flex flex-wrap gap-2 border-b border-steel-200 pb-4 mb-6">
              <button
                type="button"
                onClick={() => switchTab('enquiry')}
                className={`rounded-lg px-4 py-2.5 text-sm font-bold transition ${
                  activeTab === 'enquiry'
                    ? 'bg-navy-900 text-white shadow-sm'
                    : 'bg-steel-100 text-steel-700 hover:bg-steel-200'
                }`}
              >
                General Business Enquiry
              </button>
              <button
                type="button"
                onClick={() => switchTab('quote')}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold transition ${
                  activeTab === 'quote'
                    ? 'bg-amberforge-500 text-white shadow-sm'
                    : 'bg-steel-100 text-steel-700 hover:bg-steel-200'
                }`}
              >
                <FileText className="h-4 w-4" />
                Product Quotation Form (RFQ)
              </button>
              <button
                type="button"
                onClick={() => switchTab('callback')}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold transition ${
                  activeTab === 'callback'
                    ? 'bg-navy-900 text-white shadow-sm'
                    : 'bg-steel-100 text-steel-700 hover:bg-steel-200'
                }`}
              >
                <PhoneCall className="h-4 w-4" />
                Request Callback
              </button>
            </div>

            {activeTab === 'enquiry' ? (
              <div>
                <h2 className="font-display text-2xl font-bold text-navy-900">
                  Send Us an Enquiry
                </h2>
                <p className="mt-1 mb-5 text-sm text-steel-600">
                  Have a general question, partnership proposal, or installation requirement? Complete the form below.
                </p>
                <EnquiryForm sourcePage="/contact" />
              </div>
            ) : activeTab === 'callback' ? (
              <div>
                <h2 className="font-display text-2xl font-bold text-navy-900">
                  Schedule an Engineering Callback
                </h2>
                <p className="mt-1 mb-5 text-sm text-steel-600">
                  Share your phone number and preferred time window, and our technical sales team will call you back.
                </p>
                <CallbackForm sourcePage="/contact" />
              </div>
            ) : quoteRef ? (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-8 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
                <h3 className="mt-3 font-display text-2xl font-bold text-navy-900">
                  Quotation Request Submitted
                </h3>
                <p className="mt-2 text-sm text-steel-700">
                  Reference: <span className="font-mono font-bold text-navy-900">{quoteRef}</span>. Our engineering sales team will prepare your custom quotation shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setQuoteRef('')}
                  className="mt-5 rounded-md bg-navy-900 px-5 py-2.5 text-xs font-bold text-white"
                >
                  Submit Another Quotation
                </button>
              </div>
            ) : (
              <form onSubmit={handleQuoteSubmit} className="space-y-4">
                <h2 className="font-display text-2xl font-bold text-navy-900">
                  Request a Custom Industrial Door Quotation
                </h2>
                {quoteError && (
                  <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {quoteError}
                  </div>
                )}

                {/* Spam honeypot field */}
                <input
                  type="text"
                  name="honeypot"
                  tabIndex={-1}
                  autoComplete="off"
                  value={quoteForm.honeypot}
                  onChange={(e) => setQuoteForm({ ...quoteForm, honeypot: e.target.value })}
                  className="hidden"
                  aria-hidden="true"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-steel-700">Customer Name *</label>
                    <input
                      type="text"
                      required
                      value={quoteForm.customerName}
                      onChange={(e) => setQuoteForm({ ...quoteForm, customerName: e.target.value })}
                      className="mt-1 w-full rounded-md border border-steel-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-steel-700">Company Name *</label>
                    <input
                      type="text"
                      required
                      value={quoteForm.companyName}
                      onChange={(e) => setQuoteForm({ ...quoteForm, companyName: e.target.value })}
                      className="mt-1 w-full rounded-md border border-steel-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-steel-700">Business Email *</label>
                    <input
                      type="email"
                      required
                      value={quoteForm.email}
                      onChange={(e) => setQuoteForm({ ...quoteForm, email: e.target.value })}
                      className="mt-1 w-full rounded-md border border-steel-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-steel-700">Phone Number *</label>
                    <input
                      type="tel"
                      required
                      value={quoteForm.phone}
                      onChange={(e) => setQuoteForm({ ...quoteForm, phone: e.target.value })}
                      className="mt-1 w-full rounded-md border border-steel-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-steel-700">Select Door Model</label>
                    <select
                      value={quoteForm.product}
                      onChange={(e) => setQuoteForm({ ...quoteForm, product: e.target.value })}
                      className="mt-1 w-full rounded-md border border-steel-300 px-3 py-2 text-sm"
                    >
                      <option value="">Custom Heavy-Duty Industrial Door</option>
                      {products.map((p) => (
                        <option key={p._id} value={p._id}>
                          {p.name} ({p.sku})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase text-steel-700">Quantity *</label>
                      <input
                        type="number"
                        min="1"
                        required
                        value={quoteForm.quantity}
                        onChange={(e) => setQuoteForm({ ...quoteForm, quantity: e.target.value })}
                        className="mt-1 w-full rounded-md border border-steel-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-steel-700">Industry</label>
                      <select
                        value={quoteForm.industry}
                        onChange={(e) => setQuoteForm({ ...quoteForm, industry: e.target.value })}
                        className="mt-1 w-full rounded-md border border-steel-300 px-3 py-2 text-sm"
                      >
                        <option>Manufacturing</option>
                        <option>Pharmaceutical</option>
                        <option>Healthcare</option>
                        <option>Automotive</option>
                        <option>Food Processing</option>
                        <option>Warehousing</option>
                        <option>Construction</option>
                        <option>Engineering</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold uppercase text-steel-700">Width (mm)</label>
                    <input
                      type="text"
                      placeholder="1800"
                      value={quoteForm.widthMm}
                      onChange={(e) => setQuoteForm({ ...quoteForm, widthMm: e.target.value })}
                      className="mt-1 w-full rounded-md border border-steel-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-steel-700">Height (mm)</label>
                    <input
                      type="text"
                      placeholder="2100"
                      value={quoteForm.heightMm}
                      onChange={(e) => setQuoteForm({ ...quoteForm, heightMm: e.target.value })}
                      className="mt-1 w-full rounded-md border border-steel-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-steel-700">Wall Thk (mm)</label>
                    <input
                      type="text"
                      placeholder="150"
                      value={quoteForm.wallThicknessMm}
                      onChange={(e) => setQuoteForm({ ...quoteForm, wallThicknessMm: e.target.value })}
                      className="mt-1 w-full rounded-md border border-steel-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-steel-700">
                    Additional Specifications & Site Details
                  </label>
                  <textarea
                    rows={3}
                    value={quoteForm.additionalNotes}
                    onChange={(e) => setQuoteForm({ ...quoteForm, additionalNotes: e.target.value })}
                    placeholder="Specify finish RAL shade, vision panel, panic hardware, or installation needs..."
                    className="mt-1 w-full rounded-md border border-steel-300 px-3 py-2 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={quoteLoading}
                  className="rounded-md bg-navy-900 px-6 py-3 text-sm font-bold text-white hover:bg-navy-800 disabled:opacity-60"
                >
                  {quoteLoading ? 'Submitting Quotation Request...' : 'Submit Free Quotation Request'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
