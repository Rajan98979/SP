import { Link } from 'react-router-dom';
import { ArrowRight, Award, Download, Megaphone, Sparkles, Tag } from 'lucide-react';
import { productCmsApi, promotionCmsApi } from '../services/supabaseCmsService';
import { trackAnalyticsEvent } from '../utils/whatsapp';

export default function PromoShowcase({ promotions = [], productOfMonth = null, onOpenQuote }) {
  const spotlight = promotions.find((p) => p.placement === 'product_spotlight');
  const newArrival = promotions.find((p) => p.placement === 'new_arrival');
  const promoBanners = promotions.filter((p) => p.placement === 'promo_section');

  const pomProduct = spotlight?.linkedProduct || productOfMonth;

  return (
    <section className="py-16 bg-steel-50 border-y border-steel-200">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Product of the Month Spotlight */}
        {(spotlight || pomProduct) && (
          <div className="overflow-hidden rounded-2xl bg-navy-900 text-white shadow-industrial grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-5 relative min-h-[260px]">
              <img
                src={spotlight?.bannerImage || pomProduct?.images?.[0] || '/images/door-heavy-duty.png'}
                alt={spotlight?.title || pomProduct?.name}
                className="h-full w-full object-cover"
              />
              <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-amberforge-500 px-3 py-1 text-xs font-bold tracking-wider uppercase text-white shadow">
                <Award className="h-3.5 w-3.5" />
                {spotlight?.badgeText || 'PRODUCT OF THE MONTH'}
              </span>
            </div>

            <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-center">
              <div className="text-xs font-bold uppercase tracking-[0.16em] text-amberforge-400">
                Featured Industrial Spotlight
              </div>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold text-white">
                {spotlight?.title || pomProduct?.name}
              </h2>
              <p className="mt-3 text-sm sm:text-base text-steel-200 leading-relaxed">
                {spotlight?.description || spotlight?.subtitle || pomProduct?.shortDescription}
              </p>

              {spotlight?.offerCode && (
                <div className="mt-4 inline-flex w-fit items-center gap-2 rounded border border-amberforge-400/40 bg-navy-800 px-3 py-1.5 font-mono text-xs text-amberforge-300">
                  <Tag className="h-3.5 w-3.5" /> Campaign Ref: {spotlight.offerCode}
                </div>
              )}

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to={spotlight?.ctaLink || `/products/${pomProduct?.slug || ''}`}
                  onClick={() => spotlight?._id && promotionCmsApi.trackClick(spotlight._id)}
                  className="inline-flex items-center gap-2 rounded-md bg-amberforge-500 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-amberforge-600"
                >
                  <span>{spotlight?.ctaText || 'Inspect Specifications'}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => onOpenQuote?.(pomProduct)}
                  className="inline-flex items-center gap-2 rounded-md border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-white hover:text-navy-900"
                >
                  Request Custom Quote
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Promotional Banners & New Release Announcements + Catalogue PDF Card */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {newArrival && (
            <div className="flex flex-col justify-between rounded-xl border border-steel-200 bg-white p-6 shadow-steel">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                  <Sparkles className="h-3.5 w-3.5" /> {newArrival.badgeText || 'NEW RELEASE'}
                </span>
                <h3 className="mt-3 font-display text-xl font-bold text-navy-900">
                  {newArrival.title}
                </h3>
                <p className="mt-2 text-sm text-steel-600 leading-relaxed">
                  {newArrival.subtitle || newArrival.description}
                </p>
              </div>
              <Link
                to={newArrival.ctaLink || '/products'}
                onClick={() => promotionCmsApi.trackClick(newArrival._id)}
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-navy-800 hover:text-amberforge-600"
              >
                <span>{newArrival.ctaText || 'Explore New Series'}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}

          {promoBanners.slice(0, newArrival ? 1 : 2).map((promo) => (
            <div
              key={promo._id}
              className="flex flex-col justify-between rounded-xl border border-amberforge-400/40 bg-gradient-to-br from-amber-50/70 to-white p-6 shadow-steel"
            >
              <div>
                <span className="inline-flex items-center gap-1.5 rounded bg-amberforge-500 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                  <Megaphone className="h-3.5 w-3.5" /> {promo.badgeText || 'SPECIAL CAMPAIGN'}
                </span>
                <h3 className="mt-3 font-display text-xl font-bold text-navy-900">
                  {promo.title}
                </h3>
                <p className="mt-2 text-sm text-steel-700 leading-relaxed">
                  {promo.subtitle || promo.description}
                </p>
                {promo.offerCode && (
                  <p className="mt-2 font-mono text-xs font-semibold text-navy-800">
                    Code: {promo.offerCode}
                  </p>
                )}
              </div>
              <Link
                to={promo.ctaLink || '/contact?tab=quote'}
                onClick={() => promotionCmsApi.trackClick(promo._id)}
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-navy-900 hover:text-amberforge-600"
              >
                <span>{promo.ctaText || 'Claim Campaign Offer'}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ))}

          {/* Downloadable PDF Catalogue */}
          <div className="flex flex-col justify-between rounded-xl border border-navy-800/20 bg-navy-800 p-6 text-white shadow-steel">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded bg-white/15 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-steel-100">
                <Download className="h-3.5 w-3.5" /> ENGINEERING BROCHURE
              </span>
              <h3 className="mt-3 font-display text-xl font-bold">
                SP INDUSTRIES Product Catalogue (PDF)
              </h3>
              <p className="mt-2 text-sm text-steel-200 leading-relaxed">
                Download our complete industrial door engineering catalogue covering all 10 door categories and illustrative specs.
              </p>
            </div>
            <a
              href={productCmsApi.catalogueUrl()}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackAnalyticsEvent('download_brochure', { type: 'full_catalogue' })}
              className="mt-5 inline-flex items-center justify-center gap-2 rounded-md bg-white px-4 py-2.5 text-sm font-bold text-navy-900 transition hover:bg-steel-100"
            >
              <Download className="h-4 w-4" />
              <span>Download Full Catalogue PDF</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
