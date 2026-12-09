import { Link, useOutletContext } from 'react-router-dom';
import { Award, CheckCircle2, Compass, Factory, ShieldCheck, Target, Users } from 'lucide-react';
import { useSettings } from '../hooks/useSettings';
import { useSEO } from '../hooks/useSEO';

export default function AboutPage() {
  const { openQuoteModal } = useOutletContext();
  const { settings } = useSettings();

  useSEO({
    title: 'About Us',
    description:
      'Learn about SP INDUSTRIES—heavy-duty industrial doors manufacturer, engineering capabilities, quality commitment, and leadership.',
  });

  return (
    <div>
      {/* Page Banner */}
      <section className="bg-navy-950 text-white py-16 bg-navy-grid">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-amberforge-400">
            Corporate Profile
          </span>
          <h1 className="mt-2 font-display text-3xl sm:text-5xl font-extrabold">
            About SP INDUSTRIES
          </h1>
          <p className="mt-4 max-w-3xl text-steel-200 text-base sm:text-lg leading-relaxed">
            {settings.tagline} — combining heavy-gauge steel engineering, precision fabrication, and reliable on-site execution.
          </p>
        </div>
      </section>

      {/* Introduction & History */}
      <section className="py-16 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <h2 className="font-display text-3xl font-extrabold text-navy-900">
              Engineering Doorsets Built to Withstand Real Industrial Duty
            </h2>
            <p className="text-steel-700 leading-relaxed">{settings.aboutSummary}</p>
            <p className="text-steel-600 leading-relaxed">{settings.historySummary}</p>
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => openQuoteModal(null)}
                className="rounded-md bg-navy-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-navy-800"
              >
                Request Custom Quote
              </button>
              <Link
                to="/products"
                className="rounded-md border border-steel-300 px-5 py-2.5 text-sm font-bold text-navy-900 hover:bg-steel-50"
              >
                Explore Products
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 overflow-hidden rounded-2xl border border-steel-200 shadow-industrial">
            <img
              src="/images/hero-heavy-doors.png"
              alt="SP INDUSTRIES Heavy Doorset Assembly"
              className="w-full h-auto object-cover"
            />
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-16 bg-steel-50 border-y border-steel-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="rounded-2xl border border-steel-200 bg-white p-8 shadow-steel">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-navy-900 text-amberforge-400">
              <Target className="h-6 w-6" />
            </div>
            <h2 className="mt-4 font-display text-2xl font-bold text-navy-900">Our Mission</h2>
            <p className="mt-3 text-steel-600 leading-relaxed">{settings.mission}</p>
          </div>

          <div className="rounded-2xl border border-steel-200 bg-white p-8 shadow-steel">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-navy-900 text-amberforge-400">
              <Compass className="h-6 w-6" />
            </div>
            <h2 className="mt-4 font-display text-2xl font-bold text-navy-900">Our Vision</h2>
            <p className="mt-3 text-steel-600 leading-relaxed">{settings.vision}</p>
          </div>
        </div>
      </section>

      {/* Manufacturing Capabilities & Quality Commitment */}
      <section className="py-16 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-3xl">
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-amberforge-600">
              Production Infrastructure
            </span>
            <h2 className="mt-1 font-display text-3xl font-extrabold text-navy-900">
              Manufacturing Capabilities & Quality Commitment
            </h2>
            <p className="mt-3 text-steel-600">{settings.qualityCommitment}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {(settings.manufacturingCapabilities || []).map((cap, idx) => (
              <div key={idx} className="rounded-xl border border-steel-200 bg-steel-50 p-6">
                <div className="flex items-center gap-3">
                  <Factory className="h-5 w-5 text-navy-800" />
                  <h3 className="font-display text-xl font-bold text-navy-900">{cap.title}</h3>
                </div>
                <p className="mt-2 text-sm text-steel-600 leading-relaxed">{cap.description}</p>
                {cap.specHighlight && (
                  <div className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-amberforge-600">
                    <CheckCircle2 className="h-4 w-4" /> {cap.specHighlight}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Why Choose Us */}
          <div className="rounded-2xl bg-navy-900 p-8 sm:p-10 text-white">
            <div className="flex items-center gap-2 text-amberforge-400 text-xs font-bold uppercase tracking-wider">
              <ShieldCheck className="h-4 w-4" /> Industrial Advantage
            </div>
            <h3 className="mt-2 font-display text-2xl sm:text-3xl font-bold">
              Why Facility Engineers Choose SP INDUSTRIES
            </h3>
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {(settings.whyChooseUs || []).map((item, idx) => (
                <div key={idx} className="rounded-xl border border-white/10 bg-white/5 p-5">
                  <Award className="h-5 w-5 text-amberforge-400" />
                  <h4 className="mt-3 font-display text-lg font-bold">{item.title}</h4>
                  <p className="mt-1.5 text-xs text-steel-300 leading-relaxed">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Team Introduction (Editable Placeholder Aware) */}
      <section className="py-16 bg-steel-50 border-t border-steel-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-amberforge-600">
                Leadership & Engineering Desk
              </span>
              <h2 className="mt-1 font-display text-3xl font-extrabold text-navy-900">
                Our Engineering & Operations Team
              </h2>
            </div>
            <span className="rounded-full border border-steel-300 bg-white px-3 py-1 text-xs font-semibold text-steel-600">
              Editable via Admin Settings
            </span>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            {(settings.teamMembers || []).map((member, idx) => (
              <div key={idx} className="rounded-xl border border-steel-200 bg-white p-6 shadow-steel">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-navy-900 text-amberforge-400">
                    <Users className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-bold text-navy-900">{member.name}</h3>
                    <p className="text-xs font-semibold text-navy-600">{member.role}</p>
                  </div>
                </div>
                <p className="mt-4 text-sm text-steel-600 leading-relaxed">{member.bio}</p>
                {member.isPlaceholder && (
                  <div className="mt-3 text-[11px] font-medium text-steel-400">
                    Department: {member.department} • Placeholder profile editable in Admin
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
