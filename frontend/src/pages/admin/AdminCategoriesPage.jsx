import { useEffect, useState } from 'react';
import { Edit2, Plus, Trash2, Upload, X } from 'lucide-react';
import { categoryCmsApi, storageUploadApi } from '../../services/supabaseCmsService';
import { LoadingSpinner } from '../../components/LoadingSpinner';

const INITIAL = {
  name: '',
  shortTag: '',
  description: '',
  image: '/images/door-heavy-duty.png',
  displayOrder: 0,
  isActive: true,
};

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(INITIAL);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const res = await categoryCmsApi.list(true);
      setCategories(res.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editId) await categoryCmsApi.update(editId, form);
      else await categoryCmsApi.create(form);
      setModalOpen(false);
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
      const res = await storageUploadApi.uploadImage(file, 'categories');
      setForm((prev) => ({ ...prev, image: res.data.url }));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (cat) => {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    try {
      await categoryCmsApi.remove(cat._id);
      await load();
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <LoadingSpinner label="Loading categories..." />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-navy-900">Product Categories</h2>
          <p className="text-sm text-steel-600">Organize industrial door lines and display ordering.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditId(null);
            setForm(INITIAL);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-md bg-navy-900 px-4 py-2 text-xs font-bold uppercase text-white"
        >
          <Plus className="h-4 w-4" /> New Category
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat) => (
          <div key={cat._id} className="rounded-xl border border-steel-200 bg-white p-5 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-steel-400">Order #{cat.displayOrder}</span>
                <span
                  className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                    cat.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-steel-200 text-steel-600'
                  }`}
                >
                  {cat.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
              <h3 className="mt-2 font-display text-lg font-bold text-navy-900">{cat.name}</h3>
              <p className="text-xs font-semibold text-navy-600">{cat.shortTag}</p>
              <p className="mt-2 text-xs text-steel-600 line-clamp-2">{cat.description}</p>
            </div>
            <div className="mt-4 pt-3 border-t border-steel-100 flex items-center justify-between text-xs">
              <span className="font-bold text-steel-500">{cat.productCount || 0} products</span>
              <div className="space-x-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditId(cat._id);
                    setForm({
                      name: cat.name,
                      shortTag: cat.shortTag || '',
                      description: cat.description || '',
                      image: cat.image || '/images/door-heavy-duty.png',
                      displayOrder: cat.displayOrder || 0,
                      isActive: cat.isActive !== false,
                    });
                    setModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1 rounded border border-steel-300 px-2.5 py-1 font-semibold text-navy-900"
                >
                  <Edit2 className="h-3 w-3" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(cat)}
                  className="inline-flex items-center rounded border border-red-200 px-2 py-1 text-red-600"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/75 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between bg-navy-900 px-5 py-4 text-white">
              <h3 className="font-display text-lg font-bold">
                {editId ? 'Edit Category' : 'Add Category'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-4">
              {error && <div className="rounded bg-red-50 p-2 text-xs text-red-700">{error}</div>}
              <div>
                <label className="block text-xs font-bold uppercase text-steel-700">Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="mt-1 w-full rounded border border-steel-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-steel-700">Short Tagline</label>
                <input
                  type="text"
                  value={form.shortTag}
                  onChange={(e) => setForm({ ...form, shortTag: e.target.value })}
                  className="mt-1 w-full rounded border border-steel-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-steel-700">Description</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="mt-1 w-full rounded border border-steel-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-steel-700">Display Order</label>
                  <input
                    type="number"
                    value={form.displayOrder}
                    onChange={(e) => setForm({ ...form, displayOrder: Number(e.target.value) })}
                    className="mt-1 w-24 rounded border border-steel-300 px-3 py-1.5 text-sm"
                  />
                </div>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-steel-300 px-3 py-2 text-xs font-bold">
                  <Upload className="h-3.5 w-3.5" /> Category Image
                  <input type="file" accept="image/*" className="hidden" onChange={handleUpload} />
                </label>
                <label className="flex items-center gap-2 text-xs font-bold">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  />
                  Active
                </label>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t">
                <button type="button" onClick={() => setModalOpen(false)} className="rounded border px-4 py-2 text-xs font-bold">
                  Cancel
                </button>
                <button type="submit" className="rounded bg-navy-900 px-5 py-2 text-xs font-bold text-white">
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
