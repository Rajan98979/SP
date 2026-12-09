import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, ShieldCheck } from 'lucide-react';
import { clientCmsApi, testimonialCmsApi } from '../services/supabaseCmsService';
import { useSettings } from '../hooks/useSettings';
import { useSEO } from '../hooks/useSEO';
import TestimonialSlider from '../components/TestimonialSlider';
import { LoadingSpinner } from '../components/LoadingSpinner';

export default function ClientsPage() {
  const { settings } = useSettings();
  const [testimonials, setTestimonials] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);

  useSEO({
    title: 'Clients & Testimonials',
    description:
      'Verified industrial partners and client feedback for SP INDUSTRIES heavy-duty doors and engineering services.',
  });

  useEffect(() => {
    Promise.all([
      testimonialCmsApi.list().catch(() => ({ data: [] })),
      clientCmsApi.list().catch(() => ({ data: [] })),
    ])
      .then(([testRes, cliRes]) => {
        setTestimonials(testRes.data || []);
        setClients(cliRes.data || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const legacyClients = (settings.clientLogos || []).filter((c) => c.isVerified);
  const seenNames = new Set(clients.map((c) => c.name?.trim().toLowerCase()));
  const verifiedClients = [
    ...clients.filter((c) => c.isVerified),
    ...legacyClients.filter((c) => !seenNames.has(c.name?.trim().toLowerCase())),
  ];
  const verifiedTestimonials = testimonials.filter((t) => t.isVerified);

  return (
    <div className="bg-steel-50 min-h-screen">
      <section className="bg-navy-950 text-white py-14 bg-navy-grid">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-amberforge-400">
            Client Partnerships
          </span>
          <h1 className="mt-2 font-display text-3xl sm:text-5xl font-extrabold">
            Clients & Testimonials
          </h1>
          <p className="mt-3 max-w-2xl text-steel-200 text-base">
            We strictly showcase only authentic, verified client logos and authorized customer feedback from commissioned industrial installations.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 space-y-14">
        {/* Verified Client Logo Gallery */}
        <div>
          <h2 className="font-display text-2xl font-extrabold text-navy-900">
            Verified Client Partners
          </h2>

          {verifiedClients.length > 0 ? (
            <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {verifiedClients.map((client, idx) => (
                <div
                  key={client._id || idx}
                  className="flex flex-col items-center justify-center rounded-xl border border-steel-200 bg-white p-6 text-center shadow-sm"
                >
                  {client.logoUrl ? (
                    <img
                      src={client.logoUrl}
                      alt={client.name}
                      className="max-h-14 w-auto object-contain"
                    />
                  ) : (
                    <Building2 className="h-8 w-8 text-navy-700" />
                  )}
                  <div className="mt-3 font-display text-sm font-bold text-navy-900">
                    {client.name}
                  </div>
                  {client.sector && (
                    <div className="text-[11px] text-steel-500">{client.sector}</div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-xl border border-dashed border-steel-300 bg-white p-8 text-center">
              <Building2 className="mx-auto h-10 w-10 text-steel-400" />
              <h3 className="mt-3 font-display text-lg font-bold text-navy-900">
                Client Logo Showcase Ready for Verified Additions
              </h3>
              <p className="mt-1 max-w-xl mx-auto text-sm text-steel-600">
                To maintain strict authenticity, no invented client names or logos are displayed. Verified partner logos appear here upon client authorization.
              </p>
            </div>
          )}
        </div>

        {/* Testimonials Section */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
            <div>
              <h2 className="font-display text-2xl font-extrabold text-navy-900">
                Customer Reviews & Testimonials
              </h2>
              <p className="text-sm text-steel-600">
                {verifiedTestimonials.length > 0
                  ? `${verifiedTestimonials.length} verified client testimonial(s)`
                  : 'Showing editable template slots until verified client reviews are added.'}
              </p>
            </div>
            <Link
              to="/contact"
              className="inline-flex items-center gap-1.5 rounded-md bg-navy-900 px-4 py-2 text-xs font-bold text-white hover:bg-navy-800"
            >
              <ShieldCheck className="h-4 w-4 text-amberforge-400" /> Partner With Us
            </Link>
          </div>

          {loading ? (
            <LoadingSpinner label="Loading client testimonials..." />
          ) : (
            <TestimonialSlider testimonials={testimonials} />
          )}
        </div>
      </section>
    </div>
  );
}
