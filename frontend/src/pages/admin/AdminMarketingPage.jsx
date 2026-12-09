import { useEffect, useState } from 'react';
import { Calendar, Edit2, Eye, EyeOff, Megaphone, Plus, Trash2, Upload, X } from 'lucide-react';
import {
  productCmsApi,
  promotionCmsApi,
  storageUploadApi,
} from '../../services/supabaseCmsService';
import { LoadingSpinner } from '../../components/LoadingSpinner';

const EMPTY = {
  title: '',
  subtitle: '',
  badgeText: 'INDUSTRIAL CAMPAIGN',
  description: '',
  offerCode: '',
  ctaText: 'Explore Solution',
  ctaLink: '/products',
  bannerImage: '/images/hero-heavy-doors.png',
  placement: 'promo_section',
  linkedProduct: '',
  startDate: '',
  endDate: '',
  priority: 5,
  isActive: true,
};

export default function AdminMarketingPage() {
  const [promos, setPromos] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const [prRes, prodRes] = await Promise.all([
        promotionCmsApi.list({ all: 'true' }),
        productCmsApi.list({ includeInactive: 'true', limit: 100 }),
      ]);
      setPromos(prRes.data || []);
      setProducts(prodRes.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openEdit = (p) => {
    setEditId(p._id);
    setForm({
      title: p.title || '',
      subtitle: p.subtitle || '',
      badgeText: p.badgeText || '',
      description: p.description || '',
      offerCode: p.offerCode || '',
      ctaText: p.ctaText || 'Explore Solution',
      ctaLink: p.ctaLink || '/products',
      bannerImage: p.bannerImage || '/images/hero-heavy-doors.png',
      placement: p.placement || 'promo_section',
      linkedProduct: p.linkedProduct?._id || p.linkedProduct || '',
      startDate: p.startDate ? String(p.startDate).slice(0, 10) : '',
      endDate: p.endDate ? String(p.endDate).slice(0, 10) : '',
      priority: p.priority ?? 0,
      isActive: Boolean(p.isActive),
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editId) await promotionCmsApi.update(editId, form);
      else await promotionCmsApi.create(form);
      setModalOpen(false);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleActive = async (p) => {
    setError('');
    try {
      await promotionCmsApi.update(p._id, { isActive: !p.isActive });
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (p) => {
    if (!window.confirm(`Delete campaign "${p.title}"?`)) return;
    setError('');
    try {
      await promotionCmsApi.remove(p._id);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    try {
      const res = await storageUploadApi.uploadImage(file, 'promotions');
      setForm((prev) => ({ ...prev, bannerImage: res.data.url }));
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <LoadingSpinner label="Loading marketing campaigns..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-navy-900">
            Advertising & Promotional Campaigns
          </h2>
          <p className="text-sm text-steel-600">
            Control homepage hero sliders, announcement strips, Product of the Month spotlight, and scheduled special offers.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditId(null);
            setForm(EMPTY);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-md bg-amberforge-500 px-4 py-2.5 text-xs font-bold uppercase text-white hover:bg-amberforge-600"
        >
          <Plus className="h-4 w-4" /> Create Campaign Banner
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {promos.map((p) => (
          <div key={p._id} className="overflow-hidden rounded-xl border border-steel-200 bg-white shadow-sm flex flex-col">
            <div className="relative h-40 bg-navy-900">
              <img src={p.bannerImage || '/images/hero-heavy-doors.png'} alt={p.title} className="h-full w-full object-cover opacity-80" />
              <div className="absolute top-3 left-3 flex gap-2">
                <span className="rounded bg-navy-950/90 px-2.5 py-1 text-[10px] font-bold uppercase text-amberforge-400">
                  {p.placement.replace(/_/g, ' ')}
                </span>
                <span
                  className={`rounded px-2.5 py-1 text-[10px] font-bold uppercase ${
                    p.isActive ? 'bg-emerald-600 text-white' : 'bg-steel-600 text-white'
                  }`}
                >
                  {p.isActive ? 'Active' : 'Paused'}
                </span>
              </div>
              <span className="absolute bottom-3 right-3 rounded bg-black/60 px-2 py-0.5 font-mono text-[11px] text-white">
                {p.clickCount || 0} clicks
              </span>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-amberforge-600">
                  {p.badgeText} {p.offerCode ? `• Code: ${p.offerCode}` : ''}
                </div>
                <h3 className="mt-1 font-display text-lg font-bold text-navy-900">{p.title}</h3>
                <p className="mt-1 text-xs text-steel-600 line-clamp-2">{p.subtitle || p.description}</p>
                {(p.startDate || p.endDate) && (
                  <div className="mt-2 inline-flex items-center gap-1.5 text-[11px] text-steel-500">
                    <Calendar className="h-3.5 w-3.5" />
                    Schedule: {p.startDate ? String(p.startDate).slice(0, 10) : 'Now'} →{' '}
                    {p.endDate ? String(p.endDate).slice(0, 10) : 'Ongoing'}
                  </div>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-steel-100 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => toggleActive(p)}
                  className="inline-flex items-center gap-1.5 rounded border border-steel-300 px-3 py-1.5 text-xs font-semibold text-navy-900 hover:bg-steel-50"
                >
                  {p.isActive ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  {p.isActive ? 'Deactivate' : 'Activate'}
                </button>
                <div className="space-x-2">
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    className="inline-flex items-center gap-1 rounded border border-steel-300 px-3 py-1.5 text-xs font-semibold text-navy-900"
                  >
                    <Edit2 className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(p)}
                    className="inline-flex items-center rounded border border-red-200 px-2.5 py-1.5 text-xs text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/75 p-4 overflow-y-auto">
          <div className="my-8 w-full max-w-2xl rounded-xl bg-white shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between bg-navy-900 px-6 py-4 text-white">
              <div className="flex items-center gap-2">
                <Megaphone className="h-5 w-5 text-amberforge-400" />
                <h3 className="font-display text-lg font-bold">
                  {editId ? 'Edit Campaign Banner' : 'New Promotional Campaign'}
                </h3>
              </div>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="max-h-[82vh] overflow-y-auto p-6 space-y-4">
              {error && <div className="rounded bg-red-50 p-3 text-xs text-red-700">{error}</div>}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-steel-700">Placement *</label>
                  <select
                    value={form.placement}
                    onChange={(e) => setForm({ ...form, placement: e.target.value })}
                    className="mt-1 w-full rounded border border-steel-300 px-3 py-2 text-sm"
                  >
                    <option value="hero_slide">Homepage Hero Slider</option>
                    <option value="top_strip">Top Announcement Strip</option>
                    <option value="product_spotlight">Product of the Month Spotlight</option>
                    <option value="new_arrival">New Product Announcement</option>
                    <option value="promo_section">Special Offer Section Banner</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-steel-700">Badge Text</label>
                  <input
                    type="text"
                    value={form.badgeText}
                    onChange={(e) => setForm({ ...form, badgeText: e.target.value })}
                    className="mt-1 w-full rounded border border-steel-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-steel-700">Headline / Title *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="mt-1 w-full rounded border border-steel-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-steel-700">Subtitle</label>
                <input
                  type="text"
                  value={form.subtitle}
                  onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                  className="mt-1 w-full rounded border border-steel-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-steel-700">Description</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="mt-1 w-full rounded border border-steel-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-steel-700">Offer Code</label>
                  <input
                    type="text"
                    value={form.offerCode}
                    onChange={(e) => setForm({ ...form, offerCode: e.target.value })}
                    className="mt-1 w-full rounded border border-steel-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-steel-700">CTA Label</label>
                  <input
                    type="text"
                    value={form.ctaText}
                    onChange={(e) => setForm({ ...form, ctaText: e.target.value })}
                    className="mt-1 w-full rounded border border-steel-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-steel-700">CTA Link</label>
                  <input
                    type="text"
                    value={form.ctaLink}
                    onChange={(e) => setForm({ ...form, ctaLink: e.target.value })}
                    className="mt-1 w-full rounded border border-steel-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-steel-700">Linked Product</label>
                  <select
                    value={form.linkedProduct}
                    onChange={(e) => setForm({ ...form, linkedProduct: e.target.value })}
                    className="mt-1 w-full rounded border border-steel-300 px-3 py-2 text-xs"
                  >
                    <option value="">None</option>
                    {products.map((pr) => (
                      <option key={pr._id} value={pr._id}>
                        {pr.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-steel-700">Start Date</label>
                  <input
                    type="date"
                    value={form.startDate}
                    onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                    className="mt-1 w-full rounded border border-steel-300 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-steel-700">End Date</label>
                  <input
                    type="date"
                    value={form.endDate}
                    onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                    className="mt-1 w-full rounded border border-steel-300 px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-steel-200 p-3">
                <div className="flex items-center gap-3">
                  <img src={form.bannerImage} alt="" className="h-12 w-20 rounded object-cover" />
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded border px-3 py-1.5 text-xs font-bold">
                    <Upload className="h-3.5 w-3.5" /> Upload Banner Image
                    <input type="file" accept="image/*" className="hidden" onChange={handleUpload} />
                  </label>
                </div>
                <label className="flex items-center gap-2 text-xs font-bold">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  />
                  Active Campaign
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button type="button" onClick={() => setModalOpen(false)} className="rounded border px-4 py-2 text-xs font-bold">
                  Cancel
                </button>
                <button type="submit" className="rounded bg-navy-900 px-5 py-2 text-xs font-bold text-white">
                  Save Campaign
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
