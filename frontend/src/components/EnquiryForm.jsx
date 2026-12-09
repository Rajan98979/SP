import { useState } from 'react';
import { CheckCircle2, MessageSquare, Send } from 'lucide-react';
import {
  submitContactEnquiry,
  isValidEmail,
  isValidPhone,
} from '../services/supabaseService';
import { useSettings } from '../hooks/useSettings';
import { buildWhatsAppLink, trackAnalyticsEvent } from '../utils/whatsapp';

export default function EnquiryForm({
  product = null,
  sourcePage = '/',
  type = 'general',
  defaultSubject = '',
  compact = false,
}) {
  const { settings } = useSettings();
  const [form, setForm] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    whatsapp: '',
    city: '',
    subject: defaultSubject || (product ? `Enquiry: ${product.name}` : 'Heavy-Duty Doors Enquiry'),
    message: '',
    honeypot: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [refCode, setRefCode] = useState('');

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError('');

    if (form.name.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!isValidEmail(form.email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!isValidPhone(form.phone)) {
      setError('Please enter a valid 7–15 digit phone number.');
      return;
    }
    if (form.message.trim().length < 5) {
      setError('Please enter your enquiry details (at least 5 characters).');
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitContactEnquiry({
        ...form,
        productSlug: product?.slug || '',
        productName: product?.name || '',
        type: product ? 'product' : type,
        sourcePage,
      });
      setRefCode(res.referenceCode);
      trackAnalyticsEvent('submit_enquiry', {
        type: product ? 'product' : type,
        subject: form.subject,
      });
      setForm({
        name: '',
        company: '',
        email: '',
        phone: '',
        whatsapp: '',
        city: '',
        subject: defaultSubject || (product ? `Enquiry: ${product.name}` : 'Heavy-Duty Doors Enquiry'),
        message: '',
        honeypot: '',
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (refCode) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-6 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
        <h3 className="mt-3 font-display text-xl font-bold text-navy-900">Enquiry Received</h3>
        <p className="mt-1.5 text-sm text-steel-700">
          Reference <span className="font-mono font-bold text-navy-900">{refCode}</span> has been
          recorded in our system. Our technical sales desk will follow up promptly.
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <a
            href={buildWhatsAppLink(
              settings?.whatsappNumber,
              `Hello SP INDUSTRIES, I submitted enquiry ${refCode}${product ? ` regarding ${product.name}` : ''}.`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-md bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
          >
            <MessageSquare className="h-4 w-4" />
            Chat on WhatsApp
          </a>
          <button
            type="button"
            onClick={() => setRefCode('')}
            className="rounded-md border border-steel-300 bg-white px-4 py-2 text-xs font-semibold text-steel-700 hover:bg-steel-50"
          >
            Send Another Enquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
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

      <div className={`grid grid-cols-1 ${compact ? '' : 'sm:grid-cols-2'} gap-4`}>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wide text-steel-700">
            Full Name *
          </label>
          <input
            type="text"
            name="name"
            required
            value={form.name}
            onChange={handleChange}
            placeholder="Your full name"
            className="mt-1 w-full rounded-md border border-steel-300 bg-white px-3.5 py-2.5 text-sm focus:border-navy-800 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wide text-steel-700">
            Company Name
          </label>
          <input
            type="text"
            name="company"
            value={form.company}
            onChange={handleChange}
            placeholder="Organization / Plant name"
            className="mt-1 w-full rounded-md border border-steel-300 bg-white px-3.5 py-2.5 text-sm focus:border-navy-800 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wide text-steel-700">
            Email Address *
          </label>
          <input
            type="email"
            name="email"
            required
            value={form.email}
            onChange={handleChange}
            placeholder="name@company.com"
            className="mt-1 w-full rounded-md border border-steel-300 bg-white px-3.5 py-2.5 text-sm focus:border-navy-800 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wide text-steel-700">
            Phone Number *
          </label>
          <input
            type="tel"
            name="phone"
            required
            value={form.phone}
            onChange={handleChange}
            placeholder="+91 ..."
            className="mt-1 w-full rounded-md border border-steel-300 bg-white px-3.5 py-2.5 text-sm focus:border-navy-800 focus:outline-none"
          />
        </div>
      </div>

      {!compact && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-steel-700">
              City / Industrial Zone
            </label>
            <input
              type="text"
              name="city"
              value={form.city}
              onChange={handleChange}
              placeholder="City / Location"
              className="mt-1 w-full rounded-md border border-steel-300 bg-white px-3.5 py-2.5 text-sm focus:border-navy-800 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-steel-700">
              Subject
            </label>
            <input
              type="text"
              name="subject"
              value={form.subject}
              onChange={handleChange}
              className="mt-1 w-full rounded-md border border-steel-300 bg-white px-3.5 py-2.5 text-sm focus:border-navy-800 focus:outline-none"
            />
          </div>
        </div>
      )}

      <div>
        <label className="block text-xs font-bold uppercase tracking-wide text-steel-700">
          Project Requirement / Message *
        </label>
        <textarea
          name="message"
          rows={compact ? 3 : 4}
          required
          value={form.message}
          onChange={handleChange}
          placeholder="Tell us about your industrial door sizes, application environment, quantity, or installation timeline..."
          className="mt-1 w-full rounded-md border border-steel-300 bg-white px-3.5 py-2.5 text-sm focus:border-navy-800 focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-md bg-navy-900 px-6 py-3 text-sm font-bold tracking-wide text-white transition hover:bg-navy-800 disabled:opacity-60"
      >
        <Send className="h-4 w-4" />
        <span>{submitting ? 'Submitting Enquiry...' : 'Submit Business Enquiry'}</span>
      </button>
    </form>
  );
}
