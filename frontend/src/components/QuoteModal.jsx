import { useEffect, useState } from 'react';
import { CheckCircle2, FileText, MessageSquare, X } from 'lucide-react';
import {
  submitQuotationRequest,
  isValidEmail,
  isValidPhone,
} from '../services/supabaseService';
import { useSettings } from '../hooks/useSettings';
import { buildWhatsAppLink, trackAnalyticsEvent } from '../utils/whatsapp';

const INITIAL_FORM = {
  customerName: '',
  companyName: '',
  email: '',
  phone: '',
  whatsapp: '',
  projectLocation: '',
  industry: 'Manufacturing',
  productName: '',
  doorConfiguration: 'Double Leaf Hinged',
  quantity: 1,
  widthMm: '',
  heightMm: '',
  wallThicknessMm: '',
  finishPreference: 'Powder Coated Steel',
  fireRatingRequired: 'Standard Non-Rated',
  hardwareRequirements: '',
  timeline: 'Within 4-8 weeks',
  additionalNotes: '',
  honeypot: '',
};

export default function QuoteModal({ isOpen, onClose, prefilledProduct = null }) {
  const { settings } = useSettings();
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedRef, setSubmittedRef] = useState('');
  const [submittedSummary, setSubmittedSummary] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setError('');
      setSubmittedRef('');
      setSubmittedSummary(null);
      setForm({
        ...INITIAL_FORM,
        productName: prefilledProduct?.name || 'Custom Heavy-Duty Industrial Door',
      });
    }
  }, [isOpen, prefilledProduct]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError('');

    if (form.customerName.trim().length < 2 || form.companyName.trim().length < 2) {
      setError('Please enter your full name and company name.');
      return;
    }
    if (!isValidEmail(form.email)) {
      setError('Please enter a valid business email address.');
      return;
    }
    if (!isValidPhone(form.phone)) {
      setError('Please enter a valid 7–15 digit phone number.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitQuotationRequest({
        ...form,
        productSlug: prefilledProduct?.slug || '',
      });
      setSubmittedSummary({
        quantity: form.quantity,
        productName: form.productName,
        companyName: form.companyName,
      });
      setSubmittedRef(res.quoteReference);
      setForm({
        ...INITIAL_FORM,
        productName: prefilledProduct?.name || 'Custom Heavy-Duty Industrial Door',
      });
      trackAnalyticsEvent('submit_quote', { product: form.productName, quantity: form.quantity });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/75 p-4 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quote-modal-title"
    >
      <div className="relative my-8 w-full max-w-2xl overflow-hidden rounded-xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between bg-navy-900 px-6 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <FileText className="h-5 w-5 text-amberforge-400" />
            <div>
              <h2 id="quote-modal-title" className="font-display text-lg font-bold tracking-wide">
                REQUEST INDUSTRIAL DOOR QUOTATION
              </h2>
              <p className="text-xs text-steel-300">
                Engineering estimation & custom dimension pricing
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quotation dialog"
            className="rounded p-1 text-steel-300 transition hover:bg-navy-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {submittedRef ? (
          <div className="p-8 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h3 className="mt-4 font-display text-2xl font-bold text-navy-900">
              Quotation Request Logged
            </h3>
            <p className="mt-2 text-sm text-steel-600">
              Your engineering RFQ reference number is{' '}
              <span className="font-mono font-bold text-navy-900">{submittedRef}</span>. Our
              estimation engineers will prepare your commercial proposal shortly.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <a
                href={buildWhatsAppLink(
                  settings?.whatsappNumber,
                  `Hello SP INDUSTRIES, I submitted RFQ ${submittedRef} for ${submittedSummary?.quantity || 1}x ${submittedSummary?.productName || 'Heavy Door'}. Company: ${submittedSummary?.companyName || ''}.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-md bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
              >
                <MessageSquare className="h-4 w-4" />
                Send RFQ on WhatsApp
              </a>
              <button
                type="button"
                onClick={onClose}
                className="rounded-md border border-steel-300 px-5 py-2.5 text-sm font-semibold text-steel-700 hover:bg-steel-50"
              >
                Close Window
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="max-h-[80vh] overflow-y-auto p-6 space-y-4">
            {error && (
              <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {/* Spam honeypot field */}
            <input
              type="text"
              name="honeypot"
              tabIndex={-1}
              autoComplete="off"
              value={form.honeypot}
              onChange={handleChange}
              className="hidden"
              aria-hidden="true"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-steel-700">
                  Full Name *
                </label>
                <input
                  type="text"
                  name="customerName"
                  required
                  value={form.customerName}
                  onChange={handleChange}
                  placeholder="Your Name"
                  className="mt-1 w-full rounded-md border border-steel-300 px-3 py-2 text-sm focus:border-navy-800 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-steel-700">
                  Company / Organization *
                </label>
                <input
                  type="text"
                  name="companyName"
                  required
                  value={form.companyName}
                  onChange={handleChange}
                  placeholder="Company Name"
                  className="mt-1 w-full rounded-md border border-steel-300 px-3 py-2 text-sm focus:border-navy-800 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-steel-700">
                  Business Email *
                </label>
                <input
                  type="email"
                  name="email"
                  required
                  value={form.email}
                  onChange={handleChange}
                  placeholder="name@company.com"
                  className="mt-1 w-full rounded-md border border-steel-300 px-3 py-2 text-sm focus:border-navy-800 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-steel-700">
                  Phone / Mobile *
                </label>
                <input
                  type="tel"
                  name="phone"
                  required
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="+91 ..."
                  className="mt-1 w-full rounded-md border border-steel-300 px-3 py-2 text-sm focus:border-navy-800 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-steel-700">
                  Door Model / Category
                </label>
                <input
                  type="text"
                  name="productName"
                  value={form.productName}
                  onChange={handleChange}
                  className="mt-1 w-full rounded-md border border-steel-300 px-3 py-2 text-sm focus:border-navy-800 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-steel-700">
                    Quantity *
                  </label>
                  <input
                    type="number"
                    name="quantity"
                    min="1"
                    required
                    value={form.quantity}
                    onChange={handleChange}
                    className="mt-1 w-full rounded-md border border-steel-300 px-3 py-2 text-sm focus:border-navy-800 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-steel-700">
                    Industry
                  </label>
                  <select
                    name="industry"
                    value={form.industry}
                    onChange={handleChange}
                    className="mt-1 w-full rounded-md border border-steel-300 px-3 py-2 text-sm focus:border-navy-800 focus:outline-none"
                  >
                    <option>Manufacturing</option>
                    <option>Pharmaceutical</option>
                    <option>Healthcare</option>
                    <option>Automotive</option>
                    <option>Food Processing</option>
                    <option>Warehousing</option>
                    <option>Construction</option>
                    <option>Engineering</option>
                    <option>Commercial Facility</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-steel-700">
                  Width (mm)
                </label>
                <input
                  type="text"
                  name="widthMm"
                  value={form.widthMm}
                  onChange={handleChange}
                  placeholder="e.g. 1800"
                  className="mt-1 w-full rounded-md border border-steel-300 px-3 py-2 text-sm focus:border-navy-800 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-steel-700">
                  Height (mm)
                </label>
                <input
                  type="text"
                  name="heightMm"
                  value={form.heightMm}
                  onChange={handleChange}
                  placeholder="e.g. 2100"
                  className="mt-1 w-full rounded-md border border-steel-300 px-3 py-2 text-sm focus:border-navy-800 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-steel-700">
                  Wall Thk (mm)
                </label>
                <input
                  type="text"
                  name="wallThicknessMm"
                  value={form.wallThicknessMm}
                  onChange={handleChange}
                  placeholder="e.g. 150"
                  className="mt-1 w-full rounded-md border border-steel-300 px-3 py-2 text-sm focus:border-navy-800 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-steel-700">
                  Fire Rating Requirement
                </label>
                <select
                  name="fireRatingRequired"
                  value={form.fireRatingRequired}
                  onChange={handleChange}
                  className="mt-1 w-full rounded-md border border-steel-300 px-3 py-2 text-sm focus:border-navy-800 focus:outline-none"
                >
                  <option>Standard Non-Rated</option>
                  <option>60 Min Fire-Rated</option>
                  <option>120 Min Fire-Rated</option>
                  <option>Cleanroom Airtight / Interlock</option>
                  <option>Acoustic Rated (High STC)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-steel-700">
                  Project Location / City
                </label>
                <input
                  type="text"
                  name="projectLocation"
                  value={form.projectLocation}
                  onChange={handleChange}
                  placeholder="City / Industrial Zone"
                  className="mt-1 w-full rounded-md border border-steel-300 px-3 py-2 text-sm focus:border-navy-800 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-steel-700">
                Additional Technical Notes / Hardware Needs
              </label>
              <textarea
                name="additionalNotes"
                rows={3}
                value={form.additionalNotes}
                onChange={handleChange}
                placeholder="Mention vision glass size, panic push bar, motorized drive, or installation needs..."
                className="mt-1 w-full rounded-md border border-steel-300 px-3 py-2 text-sm focus:border-navy-800 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-steel-100 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="rounded-md border border-steel-300 px-4 py-2.5 text-sm font-semibold text-steel-700 hover:bg-steel-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-md bg-navy-900 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-navy-800 disabled:opacity-60"
              >
                {submitting ? 'Submitting RFQ...' : 'Submit Free Quote Request'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
