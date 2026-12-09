import { useEffect, useState } from 'react';
import { useOutletContext, useSearchParams } from 'react-router-dom';
import { Download, Filter, Search, SlidersHorizontal, X } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { SkeletonCard } from '../components/LoadingSpinner';
import { useSettings } from '../hooks/useSettings';
import { useSEO } from '../hooks/useSEO';
import { productCmsApi } from '../services/supabaseCmsService';
import { trackAnalyticsEvent } from '../utils/whatsapp';

export default function ProductsPage() {
  const { openQuoteModal } = useOutletContext();
  const { categories } = useSettings();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCategory = searchParams.get('category') || '';
  const initialSearch = searchParams.get('search') || '';

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [fireRatedOnly, setFireRatedOnly] = useState(false);
  const [sortBy, setSortBy] = useState('order');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setSelectedCategory(searchParams.get('category') || '');
  }, [searchParams]);

  const activeCategoryObj = categories.find((c) => c.slug === selectedCategory);

  useSEO({
    title: activeCategoryObj ? activeCategoryObj.name : 'Industrial Door Products Catalogue',
    description:
      activeCategoryObj?.seoDescription ||
      'Browse heavy-duty industrial doors, steel doors, fire-rated doors, cleanroom doors, acoustic doors, sliding & automated door systems.',
  });

  useEffect(() => {
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await productCmsApi.list({
          category: selectedCategory,
          search: searchQuery,
          fireRated: fireRatedOnly ? 'true' : undefined,
          sort: sortBy,
          limit: 50,
        });
        setProducts(res.data || []);
      } finally {
        setLoading(false);
      }
    }, 220);

    return () => clearTimeout(timer);
  }, [selectedCategory, searchQuery, fireRatedOnly, sortBy]);

  const handleSelectCategory = (slug) => {
    setSelectedCategory(slug);
    const next = new URLSearchParams(searchParams);
    if (slug) next.set('category', slug);
    else next.delete('category');
    setSearchParams(next, { replace: true });
  };

  return (
    <div className="bg-steel-50 min-h-screen">
      {/* Header Banner */}
      <section className="bg-navy-950 text-white py-12 bg-navy-grid border-b border-navy-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-wrap items-end justify-between gap-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-amberforge-400">
              Industrial Door Catalogue
            </span>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold">
              {activeCategoryObj ? activeCategoryObj.name : 'Heavy-Duty & Specialized Door Systems'}
            </h1>
            <p className="mt-2 max-w-2xl text-sm sm:text-base text-steel-200">
              {activeCategoryObj?.description ||
                'Explore all 10 industrial door categories engineered by SP INDUSTRIES. Specifications listed are illustrative standard builds and fully customizable to site drawings.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href={productCmsApi.catalogueUrl()}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackAnalyticsEvent('download_brochure', { type: 'products_page_pdf' })}
              className="inline-flex items-center gap-2 rounded-md border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold text-white hover:bg-white hover:text-navy-900 transition"
            >
              <Download className="h-4 w-4" /> Download Full PDF Catalogue
            </a>
            <button
              type="button"
              onClick={() => openQuoteModal(null)}
              className="rounded-md bg-amberforge-500 px-5 py-2.5 text-xs font-bold uppercase tracking-wide text-white hover:bg-amberforge-600 transition"
            >
              Custom Door Quote
            </button>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Category Filter Sidebar */}
        <aside className="lg:col-span-3 space-y-5">
          <div className="rounded-xl border border-steel-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between border-b border-steel-100 pb-3">
              <div className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-navy-900">
                <Filter className="h-4 w-4 text-amberforge-600" /> Categories
              </div>
              {selectedCategory && (
                <button
                  type="button"
                  onClick={() => handleSelectCategory('')}
                  className="text-xs font-semibold text-navy-700 hover:underline"
                >
                  Reset
                </button>
              )}
            </div>

            <div className="mt-3 space-y-1">
              <button
                type="button"
                onClick={() => handleSelectCategory('')}
                className={`w-full flex items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-semibold transition ${
                  selectedCategory === ''
                    ? 'bg-navy-900 text-white'
                    : 'text-steel-700 hover:bg-steel-100'
                }`}
              >
                <span>All Door Categories</span>
              </button>

              {categories.map((cat) => (
                <button
                  key={cat._id}
                  type="button"
                  onClick={() => handleSelectCategory(cat.slug)}
                  className={`w-full flex items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-semibold transition ${
                    selectedCategory === cat.slug
                      ? 'bg-navy-900 text-white'
                      : 'text-steel-700 hover:bg-steel-100'
                  }`}
                >
                  <span className="pr-2">{cat.name}</span>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] ${
                      selectedCategory === cat.slug
                        ? 'bg-white/20 text-white'
                        : 'bg-steel-100 text-steel-600'
                    }`}
                  >
                    {cat.productCount || 0}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Engineering Quick Filter */}
          <div className="rounded-xl border border-steel-200 bg-white p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-navy-900">
              <SlidersHorizontal className="h-4 w-4 text-amberforge-600" /> Filter Options
            </div>
            <label className="flex items-center gap-2.5 text-sm text-steel-700 cursor-pointer">
              <input
                type="checkbox"
                checked={fireRatedOnly}
                onChange={(e) => setFireRatedOnly(e.target.checked)}
                className="h-4 w-4 rounded border-steel-300 text-navy-900"
              />
              <span>Fire-Rated / Project-Rated Options</span>
            </label>
          </div>
        </aside>

        {/* Product Search & Results Grid */}
        <div className="lg:col-span-9 space-y-6">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between rounded-xl border border-steel-200 bg-white p-4 shadow-sm">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-steel-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search door name, SKU (e.g. SP-HD900), material, or application..."
                className="w-full rounded-lg border border-steel-200 bg-steel-50 pl-10 pr-9 py-2.5 text-sm focus:border-navy-800 focus:bg-white focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-steel-400 hover:text-steel-700"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-steel-500">Sort:</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-lg border border-steel-200 bg-steel-50 px-3 py-2 text-xs font-semibold text-navy-900 focus:border-navy-800 focus:outline-none"
              >
                <option value="order">Recommended</option>
                <option value="newest">Newest Series</option>
                <option value="popular">Most Viewed</option>
                <option value="name">Name (A-Z)</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-steel-600 px-1">
            <span>
              Showing <strong className="text-navy-900">{products.length}</strong> engineered door solution(s)
            </span>
            <span className="italic">Note: Technical specifications shown are illustrative standard configurations.</span>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-xl border border-dashed border-steel-300 bg-white p-12 text-center">
              <h3 className="font-display text-xl font-bold text-navy-900">No Matching Door Models Found</h3>
              <p className="mt-2 text-sm text-steel-600">
                Try clearing filters or request a custom-fabricated heavy door tailored to your opening dimensions.
              </p>
              <div className="mt-5 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setFireRatedOnly(false);
                    handleSelectCategory('');
                  }}
                  className="rounded-md border border-steel-300 px-4 py-2 text-xs font-bold text-steel-700"
                >
                  Reset Filters
                </button>
                <button
                  type="button"
                  onClick={() => openQuoteModal(null)}
                  className="rounded-md bg-navy-900 px-4 py-2 text-xs font-bold text-white"
                >
                  Request Custom Fabrication
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {products.map((p) => (
                <ProductCard key={p._id} product={p} onOpenQuote={openQuoteModal} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
