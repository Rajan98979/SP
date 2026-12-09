import { Link } from 'react-router-dom';
import { ArrowRight, Flame, MessageSquare, Share2, Sparkles, Volume2 } from 'lucide-react';
import { buildWhatsAppLink } from '../utils/whatsapp';
import { useSettings } from '../hooks/useSettings';

export default function ProductCard({ product, onOpenQuote }) {
  const { settings } = useSettings();
  const primaryImage = product.images?.[0] || '/images/door-heavy-duty.png';

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/products/${product.slug}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${product.name} | SP INDUSTRIES`,
          text: product.shortDescription,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(shareUrl);
    }
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-steel-200 bg-white shadow-steel transition duration-300 hover:-translate-y-1 hover:border-navy-700/40 hover:shadow-industrial">
      {/* Product Image Header */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-steel-100">
        <Link to={`/products/${product.slug}`} className="block h-full w-full">
          <img
            src={primaryImage}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        </Link>

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {product.isProductOfMonth && (
            <span className="inline-flex items-center gap-1 rounded bg-amberforge-500 px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase text-white shadow">
              <Sparkles className="h-3 w-3" /> Product of Month
            </span>
          )}
          {product.isNewArrival && (
            <span className="rounded bg-emerald-600 px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase text-white shadow">
              New Release
            </span>
          )}
          {product.sku && (
            <span className="rounded bg-navy-900/90 px-2 py-0.5 font-mono text-[10px] font-semibold text-steel-100 backdrop-blur-sm">
              {product.sku}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleShare}
          title="Share product link"
          aria-label={`Share ${product.name}`}
          className="absolute top-3 right-3 rounded-full bg-white/90 p-2 text-navy-900 shadow transition hover:bg-navy-900 hover:text-white"
        >
          <Share2 className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Product Body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="text-[11px] font-bold uppercase tracking-wider text-navy-600">
          {product.category?.name || product.categorySlug?.replace(/-/g, ' ')}
        </div>

        <Link
          to={`/products/${product.slug}`}
          className="mt-1.5 font-display text-lg font-bold text-navy-900 leading-snug transition group-hover:text-navy-700"
        >
          {product.name}
        </Link>

        <p className="mt-2 line-clamp-2 text-sm text-steel-600 leading-relaxed">
          {product.shortDescription}
        </p>

        {/* Illustrative Key Specs Chips */}
        <div className="mt-3.5 flex flex-wrap gap-1.5 text-[11px]">
          {product.fireRating && product.fireRating !== 'N/A' && (
            <span className="inline-flex items-center gap-1 rounded bg-steel-100 px-2 py-1 font-medium text-steel-700">
              <Flame className="h-3 w-3 text-amberforge-600" />
              {product.fireRating}
            </span>
          )}
          {product.acousticRating && (
            <span className="inline-flex items-center gap-1 rounded bg-steel-100 px-2 py-1 font-medium text-steel-700">
              <Volume2 className="h-3 w-3 text-navy-700" />
              {product.acousticRating}
            </span>
          )}
        </div>

        {/* Actions */}
        <div className="mt-auto pt-5 flex flex-wrap items-center gap-2 border-t border-steel-100">
          <Link
            to={`/products/${product.slug}`}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md bg-navy-900 px-3.5 py-2.5 text-xs font-bold tracking-wide text-white transition hover:bg-navy-800"
          >
            <span>Specifications</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>

          <button
            type="button"
            onClick={() => onOpenQuote?.(product)}
            className="inline-flex flex-1 items-center justify-center rounded-md border border-navy-900 px-3.5 py-2.5 text-xs font-bold tracking-wide text-navy-900 transition hover:bg-navy-50"
          >
            Request Quote
          </button>

          <a
            href={buildWhatsAppLink(
              settings?.whatsappNumber,
              `Hello SP INDUSTRIES, I would like details and quotation for ${product.name} (${product.sku || 'Product'}).`
            )}
            target="_blank"
            rel="noopener noreferrer"
            title="WhatsApp Enquiry"
            aria-label={`WhatsApp enquiry for ${product.name}`}
            className="inline-flex items-center justify-center rounded-md border border-emerald-600/30 bg-emerald-50 p-2.5 text-emerald-700 transition hover:bg-emerald-600 hover:text-white"
          >
            <MessageSquare className="h-4 w-4" />
          </a>
        </div>
      </div>
    </article>
  );
}
