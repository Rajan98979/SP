import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, FileText, PhoneCall, ShieldCheck } from 'lucide-react';
import { promotionCmsApi } from '../services/supabaseCmsService';

const FALLBACK_SLIDES = [
  {
    _id: 'default-1',
    badgeText: 'HEAVY-DUTY STEEL DOORSETS',
    title: 'ENGINEERING STRONGER SPACES WITH SP INDUSTRIES',
    subtitle:
      'Premium Heavy-Duty Doors. Reliable Industrial Solutions. Built for Strength, Safety and Performance.',
    bannerImage: '/images/hero-heavy-doors.png',
    ctaText: 'Explore Our Products',
    ctaLink: '/products',
  },
  {
    _id: 'default-2',
    badgeText: 'CLEANROOM & PHARMA ACCESS',
    title: 'HYGIENIC FLUSH CLEANROOM & FIRE-RATED DOOR SYSTEMS',
    subtitle:
      'Precision-engineered modular steel doorsets crafted for controlled pharmaceutical, healthcare, and high-tech facilities.',
    bannerImage: '/images/hero-cleanroom-doors.png',
    ctaText: 'View Cleanroom Series',
    ctaLink: '/products?category=cleanroom-doors',
  },
  {
    _id: 'default-3',
    badgeText: 'PRECISION FABRICATION',
    title: 'CUSTOM CNC DOOR MANUFACTURING & TURNKEY INSTALLATION',
    subtitle:
      'Built-to-order heavy industrial portals backed by CAD engineering drawings, anchoring installation, and after-sales support.',
    bannerImage: '/images/hero-manufacturing-plant.png',
    ctaText: 'Request a Free Quote',
    ctaLink: '/contact?tab=quote',
  },
];

export default function HeroSlider({ heroSlides = [], onOpenQuote }) {
  const slides = heroSlides.length > 0 ? heroSlides : FALLBACK_SLIDES;
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (slides.length <= 1 || paused) return undefined;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [slides.length, paused]);

  useEffect(() => {
    if (current >= slides.length) setCurrent(0);
  }, [slides.length, current]);

  const active = slides[current] || slides[0];

  const handleSlideClick = (slide) => {
    if (slide._id && !String(slide._id).startsWith('default-')) {
      promotionCmsApi.trackClick(slide._id);
    }
  };

  return (
    <section
      className="relative w-full overflow-hidden bg-navy-950 text-white"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-label="SP INDUSTRIES Featured Industrial Doors Showcase"
    >
      {/* Background Image Slides */}
      <div className="relative min-h-[540px] sm:min-h-[600px] lg:min-h-[650px] flex items-center">
        {slides.map((slide, idx) => (
          <div
            key={slide._id || idx}
            className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
              idx === current ? 'opacity-100 z-0' : 'opacity-0 -z-10'
            }`}
          >
            <img
              src={slide.bannerImage || '/images/hero-heavy-doors.png'}
              alt={slide.title}
              className="h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-navy-950/95 via-navy-900/80 to-navy-950/35" />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-950/85 via-transparent to-navy-950/30" />
          </div>
        ))}

        {/* Architectural Grid Overlay */}
        <div className="pointer-events-none absolute inset-0 bg-navy-grid opacity-30" />

        {/* Foreground Hero Content */}
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-steel-400/30 bg-navy-900/80 px-3.5 py-1.5 text-xs font-semibold tracking-widest uppercase text-amberforge-400 backdrop-blur-sm">
              <ShieldCheck className="h-4 w-4 text-amberforge-400" />
              <span>{active.badgeText || 'INDUSTRIAL DOOR ENGINEERING'}</span>
            </div>

            <h1 className="mt-5 font-display text-3xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight leading-[1.08] text-white">
              {active.title || 'ENGINEERING STRONGER SPACES WITH SP INDUSTRIES'}
            </h1>

            <p className="mt-4 sm:mt-5 max-w-2xl text-base sm:text-lg text-steel-200 leading-relaxed">
              {active.subtitle ||
                'Premium Heavy-Duty Doors. Reliable Industrial Solutions. Built for Strength, Safety and Performance.'}
            </p>

            {/* Primary CTA Cluster */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to={active.ctaLink || '/products'}
                onClick={() => handleSlideClick(active)}
                className="inline-flex items-center gap-2 rounded-md bg-amberforge-500 px-6 py-3.5 text-sm font-bold tracking-wide text-white shadow-lg transition hover:bg-amberforge-600 focus:outline-none focus:ring-2 focus:ring-amberforge-400"
              >
                <span>{active.ctaText || 'Explore Our Products'}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <button
                type="button"
                onClick={() => onOpenQuote?.()}
                className="inline-flex items-center gap-2 rounded-md border border-steel-300/40 bg-white/10 px-6 py-3.5 text-sm font-bold tracking-wide text-white backdrop-blur-sm transition hover:bg-white hover:text-navy-900"
              >
                <FileText className="h-4 w-4" />
                <span>Request a Free Quote</span>
              </button>

              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-md border border-transparent px-4 py-3.5 text-sm font-semibold text-steel-200 transition hover:text-white hover:underline underline-offset-4"
              >
                <PhoneCall className="h-4 w-4 text-amberforge-400" />
                <span>Contact Our Team</span>
              </Link>
            </div>

            {/* Key Engineering Pillar Strip */}
            <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-3 border-t border-white/15 pt-6">
              {[
                ['10 Categories', 'Complete Door Portfolio'],
                ['Custom Sizes', 'Built to Site Blueprints'],
                ['Heavy Gauge GI/SS', 'Industrial-Grade Steel'],
                ['Turnkey Support', 'Fabrication to AMC'],
              ].map(([k, v]) => (
                <div key={k} className="pr-3">
                  <div className="font-display text-sm sm:text-base font-bold text-white">{k}</div>
                  <div className="text-xs text-steel-300">{v}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Slider Arrows & Dots */}
        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => setCurrent((prev) => (prev - 1 + slides.length) % slides.length)}
              aria-label="Previous slide"
              className="hidden md:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-navy-950/60 text-white backdrop-blur-sm transition hover:bg-navy-800"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setCurrent((prev) => (prev + 1) % slides.length)}
              aria-label="Next slide"
              className="hidden md:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-navy-950/60 text-white backdrop-blur-sm transition hover:bg-navy-800"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
              {slides.map((s, idx) => (
                <button
                  key={s._id || idx}
                  type="button"
                  onClick={() => setCurrent(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`h-2 rounded-full transition-all ${
                    idx === current ? 'w-8 bg-amberforge-400' : 'w-2.5 bg-white/40 hover:bg-white/70'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
