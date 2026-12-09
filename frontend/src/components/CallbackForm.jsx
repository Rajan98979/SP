import { useState } from 'react';
import { CheckCircle2, Clock, PhoneCall } from 'lucide-react';
import { submitCallbackRequest, isValidPhone } from '../services/supabaseService';
import { trackAnalyticsEvent } from '../utils/whatsapp';

const TIME_SLOTS = [
  'Immediate / As Soon As Possible',
  'Morning (09:30 AM - 12:30 PM)',
  'Afternoon (12:30 PM - 03:30 PM)',
  'Evening (03:30 PM - 06:30 PM)',
];

export default function CallbackForm({ sourcePage = '/contact', defaultTopic = 'Industrial Door Consultation' }) {
  const [form, setForm] = useState({
    full_name: '',
    company_name: '',
    phone: '',
    preferred_time: TIME_SLOTS[1],
    topic: defaultTopic,
    honeypot: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [refCode, setRefCode] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError('');

    if (form.full_name.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!isValidPhone(form.phone)) {
      setError('Please enter a valid 7–15 digit phone number.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitCallbackRequest({
        ...form,
        sourcePage,
      });
      setRefCode(res.referenceCode);
      trackAnalyticsEvent('submit_callback', { topic: form.topic });
      setForm({
        full_name: '',
        company_name: '',
        phone: '',
        preferred_time: TIME_SLOTS[1],
        topic: defaultTopic,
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
        <h3 className="mt-3 font-display text-xl font-bold text-navy-900">
          Callback Request Confirmed
        </h3>
        <p className="mt-1.5 text-sm text-steel-700">
          Reference <span className="font-mono font-bold text-navy-900">{refCode}</span> has been saved. An SP INDUSTRIES engineer will call you during your preferred window.
        </p>
        <button
          type="button"
          onClick={() => setRefCode('')}
          className="mt-4 rounded-md border border-steel-300 bg-white px-4 py-2 text-xs font-semibold text-steel-700 hover:bg-steel-50"
        >
          Schedule Another Callback
        </button>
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
        name="website_url"
        tabIndex={-1}
        autoComplete="off"
        value={form.honeypot}
        onChange={(e) => setForm({ ...form, honeypot: e.target.value })}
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
            required
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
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
            value={form.company_name}
            onChange={(e) => setForm({ ...form, company_name: e.target.value })}
            placeholder="Organization / Plant name"
            className="mt-1 w-full rounded-md border border-steel-300 bg-white px-3.5 py-2.5 text-sm focus:border-navy-800 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wide text-steel-700">
            Phone Number *
          </label>
          <input
            type="tel"
            required
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="+91 ..."
            className="mt-1 w-full rounded-md border border-steel-300 bg-white px-3.5 py-2.5 text-sm focus:border-navy-800 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wide text-steel-700">
            Preferred Callback Window *
          </label>
          <div className="relative mt-1">
            <Clock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-steel-400" />
            <select
              value={form.preferred_time}
              onChange={(e) => setForm({ ...form, preferred_time: e.target.value })}
              className="w-full rounded-md border border-steel-300 bg-white pl-9 pr-3 py-2.5 text-sm focus:border-navy-800 focus:outline-none"
            >
              {TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold uppercase tracking-wide text-steel-700">
          Topic / Door Requirement
        </label>
        <input
          type="text"
          value={form.topic}
          onChange={(e) => setForm({ ...form, topic: e.target.value })}
          placeholder="e.g. Fire-rated doors pricing, site measurement, cleanroom door spec"
          className="mt-1 w-full rounded-md border border-steel-300 bg-white px-3.5 py-2.5 text-sm focus:border-navy-800 focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-md bg-navy-900 px-6 py-3 text-sm font-bold tracking-wide text-white transition hover:bg-navy-800 disabled:opacity-60"
      >
        <PhoneCall className="h-4 w-4 text-amberforge-400" />
        <span>{submitting ? 'Scheduling Callback...' : 'Request Engineering Callback'}</span>
      </button>
    </form>
  );
}
