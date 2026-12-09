import { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Wrench } from 'lucide-react';
import { serviceCmsApi } from '../services/supabaseCmsService';
import { useSEO } from '../hooks/useSEO';
import { LoadingSpinner } from '../components/LoadingSpinner';

export default function ServicesPage() {
  const { openQuoteModal } = useOutletContext();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useSEO({
    title: 'Industrial Door Services',
    description:
      'Custom door manufacturing, industrial door installation, preventive maintenance, repair & replacement, technical consultation, and after-sales support by SP INDUSTRIES.',
  });

  useEffect(() => {
    serviceCmsApi
      .list()
      .then((res) => setServices(res.data || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-steel-50 min-h-screen">
      <section className="bg-navy-950 text-white py-14 bg-navy-grid">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-amberforge-400">
            Lifecycle Industrial Engineering
          </span>
          <h1 className="mt-2 font-display text-3xl sm:text-5xl font-extrabold">
            Services & Engineering Support
          </h1>
          <p className="mt-3 max-w-2xl text-steel-200 text-base">
            From aperture consultation and CNC fabrication to anchored site installation, emergency repair, and annual preventive maintenance contracts.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        {loading ? (
          <LoadingSpinner label="Loading service divisions..." />
        ) : (
          <div className="space-y-8">
            {services.map((srv, idx) => (
              <article
                key={srv._id}
                className="overflow-hidden rounded-2xl border border-steel-200 bg-white shadow-steel grid grid-cols-1 lg:grid-cols-12"
              >
                <div className={`lg:col-span-4 relative min-h-[240px] ${idx % 2 === 1 ? 'lg:order-2' : ''}`}>
                  <img
                    src={srv.image || '/images/hero-manufacturing-plant.png'}
                    alt={srv.title}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute top-4 left-4 rounded bg-navy-900/90 px-3 py-1 font-mono text-xs font-bold text-amberforge-400">
                    0{idx + 1} / SERVICE DIVISION
                  </div>
                </div>

                <div className="lg:col-span-8 p-7 sm:p-9 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-navy-600">
                      <Wrench className="h-4 w-4 text-amberforge-600" />
                      <span>SP INDUSTRIES Engineering Service</span>
                    </div>
                    <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-extrabold text-navy-900">
                      {srv.title}
                    </h2>
                    <p className="mt-3 text-steel-600 leading-relaxed">{srv.description}</p>

                    {srv.deliverables?.length > 0 && (
                      <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {srv.deliverables.map((del, i) => (
                          <div key={i} className="flex items-start gap-2 rounded-lg bg-steel-50 p-3 text-xs text-steel-700">
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
                            <span>{del}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {srv.processSteps?.length > 0 && (
                      <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-steel-100 pt-4">
                        {srv.processSteps.map((step) => (
                          <div key={step.stepNumber} className="text-xs">
                            <span className="font-mono font-bold text-amberforge-600">
                              STEP 0{step.stepNumber}
                            </span>
                            <div className="font-bold text-navy-900 mt-0.5">{step.title}</div>
                            <p className="text-steel-500 mt-0.5">{step.description}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-3 pt-4 border-t border-steel-100">
                    <button
                      type="button"
                      onClick={() => openQuoteModal({ name: `Service: ${srv.title}` })}
                      className="inline-flex items-center gap-2 rounded-md bg-navy-900 px-5 py-2.5 text-xs font-bold uppercase tracking-wide text-white hover:bg-navy-800"
                    >
                      Request Service Proposal <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    <Link
                      to="/contact"
                      className="text-xs font-bold text-navy-800 hover:text-amberforge-600 px-3 py-2"
                    >
                      Speak with Technical Team →
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
