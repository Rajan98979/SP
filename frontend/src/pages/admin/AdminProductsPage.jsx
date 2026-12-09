import { useEffect, useState } from 'react';
import { Edit2, Plus, Star, Trash2, Upload, X } from 'lucide-react';
import {
  categoryCmsApi,
  productCmsApi,
  storageUploadApi,
} from '../../services/supabaseCmsService';
import { LoadingSpinner } from '../../components/LoadingSpinner';

const EMPTY_FORM = {
  name: '',
  sku: '',
  category: '',
  shortDescription: '',
  description: '',
  images: ['/images/door-heavy-duty.png'],
  specifications: [{ label: 'Leaf Thickness', value: '50', unit: 'mm (Illustrative)', isIllustrative: true }],
  availableSizes: ['1000 x 2100 mm', '1800 x 2100 mm'],
  materials: ['Galvanized Steel (GI)'],
  finishes: ['Powder Coated Navy Blue'],
  applications: ['Industrial Manufacturing'],
  keyFeatures: ['Heavy-duty structural reinforcement'],
  fireRating: '',
  acousticRating: '',
  leadTime: '3 - 5 Weeks',
  brochureUrl: '',
  isFeatured: false,
  isProductOfMonth: false,
  isNewArrival: false,
  isActive: true,
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [pRes, cRes] = await Promise.all([
        productCmsApi.list({ includeInactive: 'true', limit: 100 }),
        categoryCmsApi.list(true),
      ]);
      setProducts(pRes.data || []);
      setCategories(cRes.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setError('');
    setForm({ ...EMPTY_FORM, category: categories[0]?._id || '' });
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditingId(p._id);
    setError('');
    setForm({
      name: p.name || '',
      sku: p.sku || '',
      category: p.category?._id || p.category || '',
      shortDescription: p.shortDescription || '',
      description: p.description || '',
      images: p.images?.length ? p.images : ['/images/door-heavy-duty.png'],
      specifications: p.specifications?.length ? p.specifications : [],
      availableSizes: p.availableSizes || [],
      materials: p.materials || [],
      finishes: p.finishes || [],
      applications: p.applications || [],
      keyFeatures: p.keyFeatures || [],
      fireRating: p.fireRating || '',
      acousticRating: p.acousticRating || '',
      leadTime: p.leadTime || '',
      brochureUrl: p.brochureUrl || '',
      isFeatured: Boolean(p.isFeatured),
      isProductOfMonth: Boolean(p.isProductOfMonth),
      isNewArrival: Boolean(p.isNewArrival),
      isActive: p.isActive !== false,
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const res = await storageUploadApi.uploadImage(file, 'products');
      setForm((prev) => ({ ...prev, images: [...prev.images, res.data.url] }));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleBrochureUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const res = await storageUploadApi.uploadDocument(file, 'brochures');
      setForm((prev) => ({ ...prev, brochureUrl: res.data.url }));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        ...form,
        images: form.images.filter(Boolean),
        specifications: form.specifications.filter((s) => s.label && s.value),
      };
      if (editingId) await productCmsApi.update(editingId, payload);
      else await productCmsApi.create(payload);
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete product "${name}"?`)) return;
    try {
      await productCmsApi.remove(id);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleFeatured = async (p) => {
    try {
      await productCmsApi.update(p._id, { isFeatured: !p.isFeatured });
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <LoadingSpinner label="Loading product catalogue..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-navy-900">Product Catalogue Manager</h2>
          <p className="text-sm text-steel-600">
            Create, edit, feature, upload images/brochures, and maintain illustrative specs across all categories.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-md bg-navy-900 px-4 py-2.5 text-xs font-bold uppercase text-white hover:bg-navy-800"
        >
          <Plus className="h-4 w-4" /> Add Industrial Door
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border border-steel-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-steel-50 text-xs font-bold uppercase text-steel-600 border-b border-steel-200">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Highlights</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-steel-100">
            {products.map((p) => (
              <tr key={p._id} className="hover:bg-steel-50/50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={p.images?.[0] || '/images/door-heavy-duty.png'}
                      alt={p.name}
                      className="h-12 w-16 rounded object-cover border border-steel-200"
                    />
                    <div>
                      <div className="font-bold text-navy-900">{p.name}</div>
                      <div className="font-mono text-xs text-steel-500">{p.sku}</div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-xs font-semibold text-steel-700">
                  {p.category?.name || p.categorySlug}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      p.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-steel-200 text-steel-600'
                    }`}
                  >
                    {p.isActive ? 'Active' : 'Hidden'}
                  </span>
                </td>
                <td className="px-4 py-3 space-x-1.5">
                  <button
                    type="button"
                    onClick={() => toggleFeatured(p)}
                    className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-bold ${
                      p.isFeatured ? 'bg-amber-100 text-amber-800' : 'bg-steel-100 text-steel-500'
                    }`}
                  >
                    <Star className="h-3 w-3" /> {p.isFeatured ? 'Featured' : 'Standard'}
                  </button>
                  {p.isProductOfMonth && (
                    <span className="rounded bg-navy-900 px-2 py-0.5 text-[10px] font-bold text-amberforge-400">
                      POM
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    className="inline-flex items-center gap-1 rounded border border-steel-300 px-2.5 py-1 text-xs font-semibold text-navy-900 hover:bg-steel-100"
                  >
                    <Edit2 className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(p._id, p.name)}
                    className="inline-flex items-center gap-1 rounded border border-red-200 px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/75 p-4 overflow-y-auto">
          <div className="my-8 w-full max-w-3xl rounded-xl bg-white shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between bg-navy-900 px-6 py-4 text-white">
              <h3 className="font-display text-lg font-bold">
                {editingId ? 'Edit Product' : 'Add New Industrial Door'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="max-h-[82vh] overflow-y-auto p-6 space-y-4">
              {error && <div className="rounded bg-red-50 p-3 text-sm text-red-700">{error}</div>}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase text-steel-700">Product Name *</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="mt-1 w-full rounded border border-steel-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-steel-700">SKU Code</label>
                  <input
                    type="text"
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value })}
                    className="mt-1 w-full rounded border border-steel-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-steel-700">Category *</label>
                  <select
                    required
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="mt-1 w-full rounded border border-steel-300 px-3 py-2 text-sm"
                  >
                    <option value="">Select Category</option>
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-steel-700">Fire Rating</label>
                  <input
                    type="text"
                    value={form.fireRating}
                    onChange={(e) => setForm({ ...form, fireRating: e.target.value })}
                    placeholder="e.g. 60/120 Min Illustrative"
                    className="mt-1 w-full rounded border border-steel-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-steel-700">Acoustic Rating</label>
                  <input
                    type="text"
                    value={form.acousticRating}
                    onChange={(e) => setForm({ ...form, acousticRating: e.target.value })}
                    placeholder="e.g. STC 45 dB"
                    className="mt-1 w-full rounded border border-steel-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-steel-700">Short Summary *</label>
                <input
                  type="text"
                  required
                  value={form.shortDescription}
                  onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
                  className="mt-1 w-full rounded border border-steel-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-steel-700">Detailed Engineering Description *</label>
                <textarea
                  rows={3}
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="mt-1 w-full rounded border border-steel-300 px-3 py-2 text-sm"
                />
              </div>

              {/* Images Upload + List */}
              <div className="rounded-lg border border-steel-200 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase text-navy-900">Product Images</span>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded bg-navy-900 px-3 py-1.5 text-xs font-bold text-white">
                    <Upload className="h-3.5 w-3.5" />
                    {uploading ? 'Uploading...' : 'Upload Image'}
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                  </label>
                </div>
                <div className="flex flex-wrap gap-2">
                  {form.images.map((url, idx) => (
                    <div key={idx} className="relative group">
                      <img src={url} alt="" className="h-16 w-20 rounded border object-cover" />
                      <button
                        type="button"
                        onClick={() =>
                          setForm({ ...form, images: form.images.filter((_, i) => i !== idx) })
                        }
                        className="absolute -top-1.5 -right-1.5 rounded-full bg-red-600 p-0.5 text-white"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Brochure Upload */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-steel-200 p-4">
                <div className="text-xs">
                  <div className="font-bold uppercase text-navy-900">Custom Product Brochure (PDF)</div>
                  <div className="text-steel-500">
                    {form.brochureUrl || 'Auto-generates branded SP INDUSTRIES PDF datasheet when blank'}
                  </div>
                </div>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-steel-300 px-3 py-1.5 text-xs font-bold text-navy-900">
                  <Upload className="h-3.5 w-3.5" /> Upload PDF
                  <input type="file" accept="application/pdf" className="hidden" onChange={handleBrochureUpload} />
                </label>
              </div>

              {/* Specifications Builder */}
              <div className="rounded-lg border border-steel-200 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase text-navy-900">
                    Technical Specifications (Illustrative)
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        specifications: [
                          ...form.specifications,
                          { label: '', value: '', unit: '', isIllustrative: true },
                        ],
                      })
                    }
                    className="text-xs font-bold text-navy-700 hover:underline"
                  >
                    + Add Spec Row
                  </button>
                </div>
                {form.specifications.map((s, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2">
                    <input
                      type="text"
                      placeholder="Label"
                      value={s.label}
                      onChange={(e) => {
                        const copy = [...form.specifications];
                        copy[idx].label = e.target.value;
                        setForm({ ...form, specifications: copy });
                      }}
                      className="col-span-4 rounded border border-steel-300 px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Value"
                      value={s.value}
                      onChange={(e) => {
                        const copy = [...form.specifications];
                        copy[idx].value = e.target.value;
                        setForm({ ...form, specifications: copy });
                      }}
                      className="col-span-5 rounded border border-steel-300 px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Unit"
                      value={s.unit}
                      onChange={(e) => {
                        const copy = [...form.specifications];
                        copy[idx].unit = e.target.value;
                        setForm({ ...form, specifications: copy });
                      }}
                      className="col-span-2 rounded border border-steel-300 px-2.5 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          specifications: form.specifications.filter((_, i) => i !== idx),
                        })
                      }
                      className="col-span-1 text-red-600 text-xs font-bold"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>

              {/* Comma-separated Array Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-steel-700">
                    Available Sizes (comma separated)
                  </label>
                  <input
                    type="text"
                    value={form.availableSizes.join(', ')}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        availableSizes: e.target.value.split(',').map((v) => v.trim()).filter(Boolean),
                      })
                    }
                    className="mt-1 w-full rounded border border-steel-300 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-steel-700">
                    Materials (comma separated)
                  </label>
                  <input
                    type="text"
                    value={form.materials.join(', ')}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        materials: e.target.value.split(',').map((v) => v.trim()).filter(Boolean),
                      })
                    }
                    className="mt-1 w-full rounded border border-steel-300 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-steel-700">
                    Finishes (comma separated)
                  </label>
                  <input
                    type="text"
                    value={form.finishes.join(', ')}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        finishes: e.target.value.split(',').map((v) => v.trim()).filter(Boolean),
                      })
                    }
                    className="mt-1 w-full rounded border border-steel-300 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-steel-700">
                    Applications (comma separated)
                  </label>
                  <input
                    type="text"
                    value={form.applications.join(', ')}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        applications: e.target.value.split(',').map((v) => v.trim()).filter(Boolean),
                      })
                    }
                    className="mt-1 w-full rounded border border-steel-300 px-3 py-2 text-xs"
                  />
                </div>
              </div>

              {/* Flags */}
              <div className="flex flex-wrap gap-5 pt-2">
                {[
                  ['isActive', 'Active on Website'],
                  ['isFeatured', 'Featured Product'],
                  ['isProductOfMonth', 'Product of the Month'],
                  ['isNewArrival', 'New Arrival Badge'],
                ].map(([field, label]) => (
                  <label key={field} className="flex items-center gap-2 text-xs font-bold text-navy-900">
                    <input
                      type="checkbox"
                      checked={form[field]}
                      onChange={(e) => setForm({ ...form, [field]: e.target.checked })}
                    />
                    {label}
                  </label>
                ))}
              </div>

              <div className="flex justify-end gap-3 border-t border-steel-200 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded border border-steel-300 px-4 py-2 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded bg-navy-900 px-6 py-2 text-xs font-bold text-white"
                >
                  {saving ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
