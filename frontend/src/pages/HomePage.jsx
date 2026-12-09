import { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Cog,
  Factory,
  HardHat,
  Layers,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import HeroSlider from '../components/HeroSlider';
import ProductCard from '../components/ProductCard';
import PromoShowcase from '../components/PromoShowcase';
import TestimonialSlider from '../components/TestimonialSlider';
import EnquiryForm from '../components/EnquiryForm';
import { SkeletonCard } from '../components/LoadingSpinner';
import { useSettings } from '../hooks/useSettings';
import { useSEO } from '../hooks/useSEO';
import { productCmsApi, projectCmsApi, testimonialCmsApi } from '../services/supabaseCmsService';

const INDUSTRIES_PREVIEW = [
  { name: 'Pharmaceutical', desc: 'Flush airtight cleanroom doors & airlock interlocks' },
  { name: 'Manufacturing', desc: 'Heavy-duty reinforced plant bay & machine-zone doors' },
  { name: 'Healthcare', desc: 'Hygienic stainless surgical & ICU corridor doorsets' },
  { name: 'Automotive', desc: 'High-cycle sliding & acoustic dyno-bay portals' },
  { name: 'Food Processing', desc: 'Washdown SS304 hygienic & insulated cold-zone doors' },
  { name: 'Warehousing', desc: 'Wide-span forklift sliding & dock access doors' },
  { name: 'Construction', desc: 'Fire-rated compartmentation & egress steel doors' },
  { name: 'Engineering', desc: 'Custom oversized portals & blast/security builds' },
];

export default function HomePage() {
  const { openQuoteModal } = useOutletContext();
  const { settings, categories, promotions } = useSettings();

  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [productOfMonth, setProductOfMonth] = useState(null);
  const [projects, setProjects] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);

  useSEO({
    title: 'Heavy Doors Manufacturing & Industrial Solutions',
    description: settings?.seoDefaults?.description,
    keywords: settings?.seoDefaults?.keywords,
    ogImage: '/images/hero-heavy-doors.png',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: settings.companyName || 'SP INDUSTRIES',
      description: settings.tagline,
      url: typeof window !== 'undefined' ? window.location.origin : '',
      email: settings.email,
      telephone: settings.phone,
    },
  });

  useEffect(() => {
    let mounted = true;
    async function loadHome() {
      try {
        const [prodRes, pomRes, projRes, testRes] = await Promise.all([
          productCmsApi.list({ featured: 'true', limit: 6 }).catch(() => ({ data: [] })),
          productCmsApi.list({ productOfMonth: 'true', limit: 1 }).catch(() => ({ data: [] })),
          projectCmsApi.list().catch(() => ({ data: [] })),
          testimonialCmsApi.list().catch(() => ({ data: [] })),
        ]);
        if (!mounted) return;
        setFeaturedProducts(prodRes.data || []);
        setProductOfMonth(pomRes.data?.[0] || null);
        setProjects((projRes.data || []).slice(0, 3));
        setTestimonials(testRes.data || []);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    loadHome();
    return () => {
      mounted = false;
    };
  }, []);

  const heroSlides = promotions.filter((p) => p.placement === 'hero_slide');

  return (
    <div>
      {/* 1. Hero Automatic Slider */}
      <HeroSlider heroSlides={heroSlides} onOpenQuote={openQuoteModal} />

      {/* 2. Company Introduction & Engineering Credibility */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-block rounded bg-navy-900/5 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-navy-800">
              Industrial Door Manufacturing Partner
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-navy-900 leading-tight">
              Built for Structural Strength, Safety Compliance & Long-Term Performance
            </h2>
            <p className="text-steel-600 leading-relaxed">
              {settings.aboutSummary}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {[
                'CNC Laser & Press-Brake Precision',
                'Custom Site Dimensions & Framing',
                'Heavy-Gauge GI & SS304/316 Steel',
                'Turnkey Installation & AMC Support',
              ].map((item) => (
                <div key={item} className="flex items-center gap-2.5 text-sm font-semibold text-navy-900">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-amberforge-600" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
            <div className="pt-3 flex flex-wrap gap-3">
              <Link
                to="/about"
                className="inline-flex items-center gap-2 rounded-md bg-navy-900 px-5 py-3 text-sm font-bold text-white hover:bg-navy-800 transition"
              >
                <span>Company Profile & Capabilities</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/quality"
                className="inline-flex items-center gap-2 rounded-md border border-steel-300 px-5 py-3 text-sm font-bold text-navy-900 hover:bg-steel-50 transition"
              >
                Quality Standards
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 relative">
            <div className="overflow-hidden rounded-2xl border border-steel-200 shadow-industrial">
              <img
                src="/images/hero-manufacturing-plant.png"
                alt="SP INDUSTRIES CNC Door Fabrication Floor"
                className="w-full h-auto object-cover"
              />
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3">
              {[
                ['10', 'Door Categories'],
                ['CAD / GA', 'Drawing Support'],
                ['Turnkey', 'Supply & Install'],
              ].map(([num, label]) => (
                <div
                  key={label}
                  className="rounded-xl border border-steel-200 bg-steel-50 p-4 text-center"
                >
                  <div className="font-display text-xl font-extrabold text-navy-900">{num}</div>
                  <div className="mt-0.5 text-xs font-medium text-steel-600">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Advertising & Promotion Showcase */}
      <PromoShowcase
        promotions={promotions}
        productOfMonth={productOfMonth}
        onOpenQuote={openQuoteModal}
      />

      {/* 4. Product Categories Directory */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-amberforge-600">
                Complete Product Portfolio
              </span>
              <h2 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-navy-900">
                Industrial Door Categories
              </h2>
            </div>
            <Link
              to="/products"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-navy-800 hover:text-amberforge-600"
            >
              Browse Full Catalogue <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {categories.map((cat) => (
              <Link
                key={cat._id}
                to={`/products?category=${cat.slug}`}
                className="group flex flex-col justify-between rounded-xl border border-steel-200 bg-steel-50/60 p-5 transition hover:-translate-y-1 hover:border-navy-700 hover:bg-white hover:shadow-steel"
              >
                <div>
                  <div className="aspect-[16/10] mb-4 overflow-hidden rounded-lg bg-steel-200">
                    <img
                      src={cat.image || '/images/door-heavy-duty.png'}
                      alt={cat.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  </div>
                  <h3 className="font-display text-base font-bold text-navy-900 group-hover:text-navy-700">
                    {cat.name}
                  </h3>
                  <p className="mt-1 text-xs text-steel-600 line-clamp-2">{cat.shortTag}</p>
                </div>
                <div className="mt-4 flex items-center justify-between text-xs font-bold text-navy-700">
                  <span>{cat.productCount || 1}+ Solutions</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Featured Heavy Door Products */}
      <section className="py-16 sm:py-20 bg-steel-50 border-t border-steel-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-amberforge-600">
                Engineered Flagships
              </span>
              <h2 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-navy-900">
                Featured Heavy Door Solutions
              </h2>
            </div>
            <Link
              to="/products"
              className="inline-flex items-center gap-1.5 rounded-md bg-navy-900 px-4 py-2 text-xs font-bold uppercase tracking-wide text-white hover:bg-navy-800"
            >
              View All Products <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {loading
              ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
              : featuredProducts.map((product) => (
                  <ProductCard
                    key={product._id}
                    product={product}
                    onOpenQuote={openQuoteModal}
                  />
                ))}
          </div>
        </div>
      </section>

      {/* 6. Why Choose SP INDUSTRIES & Manufacturing Capabilities */}
      <section className="py-16 sm:py-20 bg-navy-950 text-white bg-navy-grid">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-amberforge-400">
                Why Choose SP INDUSTRIES
              </span>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold">
                Industrial Engineering Without Compromise
              </h2>
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(settings.whyChooseUs || []).map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-navy-700 bg-navy-900/80 p-5 backdrop-blur-sm"
                  >
                    <div className="text-[11px] font-bold uppercase tracking-wider text-amberforge-400">
                      {item.badge}
                    </div>
                    <h3 className="mt-1.5 font-display text-lg font-bold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-xs text-steel-300 leading-relaxed">{item.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-amberforge-400">
                Shop-Floor Infrastructure
              </span>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold">
                Manufacturing Capabilities
              </h2>
              <div className="mt-8 space-y-4">
                {(settings.manufacturingCapabilities || []).map((cap, idx) => (
                  <div
                    key={idx}
                    className="flex gap-4 rounded-xl border border-white/10 bg-white/5 p-5"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amberforge-500/20 text-amberforge-400">
                      {idx === 0 ? (
                        <Cog className="h-5 w-5" />
                      ) : idx === 1 ? (
                        <Layers className="h-5 w-5" />
                      ) : idx === 2 ? (
                        <Sparkles className="h-5 w-5" />
                      ) : (
                        <Factory className="h-5 w-5" />
                      )}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-base font-bold text-white">{cap.title}</h3>
                        {cap.specHighlight && (
                          <span className="rounded bg-navy-800 px-2 py-0.5 text-[10px] font-bold uppercase text-steel-200">
                            {cap.specHighlight}
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 text-xs text-steel-300 leading-relaxed">
                        {cap.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Industries We Serve */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-amberforge-600">
                Cross-Sector Applications
              </span>
              <h2 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-navy-900">
                Industries We Serve
              </h2>
            </div>
            <Link
              to="/industries"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-navy-800 hover:text-amberforge-600"
            >
              View Sector Solutions <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {INDUSTRIES_PREVIEW.map((ind) => (
              <Link
                key={ind.name}
                to="/industries"
                className="rounded-xl border border-steel-200 bg-steel-50/70 p-5 transition hover:border-navy-800 hover:bg-white hover:shadow-steel"
              >
                <Building2 className="h-6 w-6 text-navy-700" />
                <h3 className="mt-3 font-display text-lg font-bold text-navy-900">{ind.name}</h3>
                <p className="mt-1 text-xs text-steel-600 leading-relaxed">{ind.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Projects & Installation Showcases */}
      <section className="py-16 sm:py-20 bg-steel-50 border-t border-steel-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-amberforge-600">
                Installations & Engineering Gallery
              </span>
              <h2 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-navy-900">
                Project & Capability Showcases
              </h2>
            </div>
            <Link
              to="/projects"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-navy-800 hover:text-amberforge-600"
            >
              Open Full Gallery <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {projects.map((proj) => (
              <div
                key={proj._id}
                className="overflow-hidden rounded-xl border border-steel-200 bg-white shadow-steel flex flex-col"
              >
                <div className="relative aspect-[16/10] bg-steel-200">
                  <img
                    src={proj.images?.[0] || '/images/project-facility-corridor.png'}
                    alt={proj.title}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                  <span
                    className={`absolute top-3 left-3 rounded px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider shadow ${
                      proj.isDemonstration
                        ? 'bg-navy-900/90 text-amberforge-300'
                        : 'bg-emerald-600 text-white'
                    }`}
                  >
                    {proj.isDemonstration ? 'Demonstration Showcase' : 'Verified Project'}
                  </span>
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <div className="text-xs font-bold uppercase tracking-wide text-navy-600">
                    {proj.sector}
                  </div>
                  <h3 className="mt-1 font-display text-lg font-bold text-navy-900">{proj.title}</h3>
                  <p className="mt-2 text-xs text-steel-600 leading-relaxed flex-1">
                    {proj.scopeSummary}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Quality & Safety Highlight Bar */}
      <section className="py-12 bg-navy-900 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-start gap-4 max-w-2xl">
            <div className="rounded-lg bg-amberforge-500/20 p-3 text-amberforge-400">
              <ShieldCheck className="h-8 w-8" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold">
                Rigorous Quality Assurance & Operational Safety
              </h2>
              <p className="mt-1 text-sm text-steel-200">
                {settings.qualityCommitment}
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <Link
              to="/quality"
              className="rounded-md bg-white px-5 py-2.5 text-sm font-bold text-navy-900 hover:bg-steel-100"
            >
              Quality & Certifications
            </Link>
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 rounded-md border border-white/30 px-5 py-2.5 text-sm font-bold text-white hover:bg-white/10"
            >
              <Wrench className="h-4 w-4" /> Services & AMC
            </Link>
          </div>
        </div>
      </section>

      {/* 10. Testimonials + Direct Enquiry Conversion Section */}
      <section className="py-16 sm:py-20 bg-white bg-engineering-grid">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-5">
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-amberforge-600">
              Client Voices & Feedback
            </span>
            <h2 className="font-display text-3xl font-extrabold text-navy-900">
              Partnering With Industrial Operations Teams
            </h2>
            <p className="text-sm text-steel-600 leading-relaxed">
              We publish only genuine, verified client testimonials alongside clearly labelled sample formats where feedback is awaiting partner sign-off.
            </p>
            <TestimonialSlider testimonials={testimonials} />

            <div className="rounded-xl bg-navy-900 p-6 text-white flex items-center justify-between gap-4">
              <div>
                <div className="font-display text-lg font-bold">Need Custom Sizing or BOQ Pricing?</div>
                <p className="text-xs text-steel-300 mt-1">
                  Submit doorway dimensions for a tailored industrial quotation.
                </p>
              </div>
              <button
                type="button"
                onClick={() => openQuoteModal(null)}
                className="shrink-0 rounded-md bg-amberforge-500 px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-white hover:bg-amberforge-600"
              >
                Free Quote
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-steel-200 bg-white p-6 sm:p-8 shadow-industrial">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amberforge-600">
              <HardHat className="h-4 w-4" /> Business & Technical Enquiry Desk
            </div>
            <h3 className="mt-1 font-display text-2xl font-extrabold text-navy-900">
              Send Your Industrial Door Requirements
            </h3>
            <p className="mt-1 mb-6 text-sm text-steel-600">
              Reach our manufacturing sales team directly for technical data, lead times, or custom project enquiries.
            </p>
            <EnquiryForm sourcePage="/" />
          </div>
        </div>
      </section>
    </div>
  );
}
