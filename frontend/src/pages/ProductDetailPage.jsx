import { useEffect, useState } from 'react';
import { Link, useOutletContext, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  FileText,
  Info,
  Maximize2,
  MessageSquare,
  Share2,
} from 'lucide-react';
import { productCmsApi } from '../services/supabaseCmsService';
import { useSettings } from '../hooks/useSettings';
import { useSEO } from '../hooks/useSEO';
import { buildWhatsAppLink, trackAnalyticsEvent } from '../utils/whatsapp';
import { LoadingSpinner } from '../components/LoadingSpinner';
import ProductCard from '../components/ProductCard';
import EnquiryForm from '../components/EnquiryForm';
import ImageLightbox from '../components/ImageLightbox';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const { openQuoteModal } = useOutletContext();
  const { settings } = useSettings();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeImage, setActiveImage] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      setError('');
      setActiveImage(0);
      try {
        const res = await productCmsApi.get(slug);
        if (!mounted) return;
        setProduct(res.data);
        setRelated(res.related || []);
        trackAnalyticsEvent('view_product', { sku: res.data?.sku, name: res.data?.name });
      } catch (err) {
        if (mounted) setError(err.message);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [slug]);

  useSEO({
    title: product?.seo?.title || product?.name || 'Industrial Door Details',
    description: product?.seo?.description || product?.shortDescription,
    keywords: product?.seo?.keywords || product?.applications?.join(', '),
    ogImage: product?.seo?.ogImage || product?.images?.[0],
    schema: product
      ? {
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: product.name,
          sku: product.sku,
          description: product.shortDescription,
          brand: { '@type': 'Brand', name: 'SP INDUSTRIES' },
          category: product.category?.name,
        }
      : null,
  });

  if (loading) return <LoadingSpinner label="Loading technical specifications..." />;

  if (error || !product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-navy-900">Product Not Found</h1>
        <p className="mt-2 text-steel-600">{error || 'This door model may have been archived.'}</p>
        <Link
          to="/products"
          className="mt-6 inline-flex items-center gap-2 rounded-md bg-navy-900 px-5 py-2.5 text-sm font-bold text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Product Catalogue
        </Link>
      </div>
    );
  }

  const images = product.images?.length ? product.images : ['/images/door-heavy-duty.png'];

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: product.name, text: product.shortDescription, url });
        return;
      } catch {
        // Fallback
      }
    }
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(url);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2500);
    }
  };

  return (
    <div className="bg-steel-50 min-h-screen">
      {/* Breadcrumb Bar */}
      <div className="border-b border-steel-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-2 text-xs text-steel-600">
          <nav className="flex flex-wrap items-center gap-2">
            <Link to="/" className="hover:text-navy-900">Home</Link>
            <span>/</span>
            <Link to="/products" className="hover:text-navy-900">Products</Link>
            {product.category && (
              <>
                <span>/</span>
                <Link to={`/products?category=${product.category.slug}`} className="hover:text-navy-900">
                  {product.category.name}
                </Link>
              </>
            )}
            <span>/</span>
            <span className="font-semibold text-navy-900">{product.name}</span>
          </nav>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 rounded-md border border-steel-200 px-3 py-1 font-semibold text-navy-900 hover:bg-steel-50"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>{copiedShare ? 'Link Copied!' : 'Share Product'}</span>
          </button>
        </div>
      </div>

      {/* Main Product Showcase */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left: Gallery */}
          <div className="lg:col-span-6 space-y-4">
            <div className="relative overflow-hidden rounded-2xl border border-steel-200 bg-white shadow-steel group">
              <img
                src={images[activeImage] || images[0]}
                alt={product.name}
                className="aspect-[4/3] w-full object-cover"
              />
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label="Enlarge product photograph"
                className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-md bg-navy-900/85 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm hover:bg-navy-900"
              >
                <Maximize2 className="h-3.5 w-3.5" /> Zoom View
              </button>
            </div>

            {images.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {images.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActiveImage(i)}
                    className={`overflow-hidden rounded-lg border-2 transition ${
                      i === activeImage ? 'border-navy-900 shadow-sm' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt={`${product.name} view ${i + 1}`} className="aspect-[4/3] w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Summary & Actions */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                {product.category && (
                  <span className="rounded bg-navy-900/10 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-navy-800">
                    {product.category.name}
                  </span>
                )}
                {product.sku && (
                  <span className="rounded bg-steel-200 px-2.5 py-1 font-mono text-xs font-bold text-steel-800">
                    SKU: {product.sku}
                  </span>
                )}
                {product.isProductOfMonth && (
                  <span className="rounded bg-amberforge-500 px-2.5 py-1 text-xs font-bold uppercase text-white">
                    Product of the Month
                  </span>
                )}
              </div>

              <h1 className="mt-3 font-display text-3xl sm:text-4xl font-extrabold text-navy-900 leading-tight">
                {product.name}
              </h1>

              <p className="mt-4 text-steel-700 leading-relaxed">{product.description}</p>
            </div>

            {/* Key Features */}
            {product.keyFeatures?.length > 0 && (
              <div className="rounded-xl border border-steel-200 bg-white p-5">
                <h2 className="font-display text-base font-bold uppercase tracking-wider text-navy-900">
                  Key Engineering Features
                </h2>
                <ul className="mt-3 space-y-2">
                  {product.keyFeatures.map((feat, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-steel-700">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-amberforge-600 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Quick CTA Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => openQuoteModal(product)}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-navy-900 px-5 py-3.5 text-sm font-bold text-white shadow hover:bg-navy-800 transition"
              >
                <FileText className="h-4 w-4 text-amberforge-400" />
                Request a Free Quote
              </button>

              <a
                href="#product-enquiry"
                className="inline-flex items-center justify-center gap-2 rounded-lg border-2 border-navy-900 px-5 py-3.5 text-sm font-bold text-navy-900 hover:bg-navy-50 transition"
              >
                Enquire Now
              </a>

              <a
                href={buildWhatsAppLink(
                  settings.whatsappNumber,
                  `Hello SP INDUSTRIES, I want technical specifications and quotation for ${product.name} (${product.sku}).`
                )}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackAnalyticsEvent('whatsapp_click', { product: product.sku })}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-700 transition"
              >
                <MessageSquare className="h-4 w-4" />
                WhatsApp Enquiry
              </a>

              <a
                href={product.brochureUrl || productCmsApi.brochureUrl(product.slug)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackAnalyticsEvent('download_brochure', { product: product.slug })}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-steel-300 bg-white px-5 py-3 text-sm font-bold text-navy-900 hover:bg-steel-100 transition"
              >
                <Download className="h-4 w-4 text-amberforge-600" />
                Datasheet Brochure (PDF)
              </a>
            </div>
          </div>
        </div>

        {/* Technical Specifications + Available Sizes/Materials */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 rounded-2xl border border-steel-200 bg-white p-6 sm:p-8 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-2xl font-extrabold text-navy-900">
                Technical Specifications
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-[11px] font-bold text-amber-800">
                <Info className="h-3.5 w-3.5" /> Illustrative Standard Spec
              </span>
            </div>

            <p className="mt-2 text-xs text-steel-500">
              {product.specsDisclaimer}
            </p>

            <div className="mt-5 overflow-hidden rounded-lg border border-steel-200">
              <table className="w-full text-left text-sm">
                <thead className="bg-navy-900 text-white text-xs uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3">Parameter</th>
                    <th className="px-4 py-3">Illustrative Specification</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-steel-200">
                  {(product.specifications || []).map((spec, idx) => (
                    <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-steel-50'}>
                      <td className="px-4 py-3 font-semibold text-navy-900">{spec.label}</td>
                      <td className="px-4 py-3 font-mono text-xs sm:text-sm text-steel-700">
                        {spec.value} {spec.unit}
                      </td>
                    </tr>
                  ))}
                  {product.leadTime && (
                    <tr className="bg-white">
                      <td className="px-4 py-3 font-semibold text-navy-900">Estimated Lead Time</td>
                      <td className="px-4 py-3 text-steel-700">{product.leadTime}</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-2xl border border-steel-200 bg-white p-6 shadow-sm space-y-5">
              {product.availableSizes?.length > 0 && (
                <div>
                  <h3 className="font-display text-sm font-bold uppercase tracking-wider text-navy-900">
                    Available Door Sizes
                  </h3>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {product.availableSizes.map((size) => (
                      <span
                        key={size}
                        className="rounded-md border border-steel-200 bg-steel-50 px-3 py-1.5 font-mono text-xs font-semibold text-navy-900"
                      >
                        {size}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {product.materials?.length > 0 && (
                <div>
                  <h3 className="font-display text-sm font-bold uppercase tracking-wider text-navy-900">
                    Materials & Construction
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {product.materials.map((m) => (
                      <span key={m} className="rounded bg-navy-900/5 px-2.5 py-1 text-xs font-semibold text-navy-800">
                        {m}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {product.finishes?.length > 0 && (
                <div>
                  <h3 className="font-display text-sm font-bold uppercase tracking-wider text-navy-900">
                    Surface Finishes
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {product.finishes.map((f) => (
                      <span key={f} className="rounded bg-steel-100 px-2.5 py-1 text-xs font-medium text-steel-700">
                        {f}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {product.applications?.length > 0 && (
                <div>
                  <h3 className="font-display text-sm font-bold uppercase tracking-wider text-navy-900">
                    Recommended Applications
                  </h3>
                  <ul className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-steel-700">
                    {product.applications.map((app) => (
                      <li key={app} className="flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-amberforge-500" />
                        {app}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Direct Product Enquiry Form */}
        <div
          id="product-enquiry"
          className="mt-12 rounded-2xl border border-steel-200 bg-white p-6 sm:p-8 shadow-steel"
        >
          <div className="max-w-3xl">
            <span className="text-xs font-bold uppercase tracking-wider text-amberforge-600">
              Product Technical Desk
            </span>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-navy-900">
              Enquire About {product.name}
            </h2>
            <p className="mt-1 mb-6 text-sm text-steel-600">
              Need GA drawings, opening customizations, or delivery scheduling? Send your project message directly to our engineers.
            </p>
            <EnquiryForm product={product} sourcePage={`/products/${product.slug}`} />
          </div>
        </div>

        {/* Related Doors */}
        {related.length > 0 && (
          <div className="mt-14">
            <h2 className="font-display text-2xl font-extrabold text-navy-900">
              Related Industrial Door Solutions
            </h2>
            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((rel) => (
                <ProductCard key={rel._id} product={rel} onOpenQuote={openQuoteModal} />
              ))}
            </div>
          </div>
        )}
      </section>

      {lightboxOpen && (
        <ImageLightbox
          images={images.map((src, i) => ({ src, caption: `${product.name} — View ${i + 1}` }))}
          currentIndex={activeImage}
          onClose={() => setLightboxOpen(false)}
          onNavigate={setActiveImage}
        />
      )}
    </div>
  );
}
