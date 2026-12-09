import { useEffect, useState } from 'react';
import { Download, Plus, ShieldCheck, Trash2, Upload } from 'lucide-react';
import {
  projectApi,
  serviceApi,
  testimonialApi,
  uploadApi,
} from '../../services/api';
import {
  deleteSubmissionRow,
  fetchSubmissionTable,
} from '../../services/supabaseService';
import { LoadingSpinner } from '../../components/LoadingSpinner';

export default function AdminContentPage() {
  const [tab, setTab] = useState('services');
  const [services, setServices] = useState([]);
  const [projects, setProjects] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [newProj, setNewProj] = useState({
    title: '',
    sector: 'Manufacturing',
    location: '',
    scopeSummary: '',
    images: ['/images/project-facility-corridor.png'],
    isDemonstration: false,
  });

  const [newTest, setNewTest] = useState({
    authorName: '',
    role: '',
    companyLabel: '',
    sector: 'Manufacturing',
    rating: 5,
    quote: '',
    isVerified: true,
    isSampleTemplate: false,
  });

  const [newSrv, setNewSrv] = useState({
    title: '',
    shortDescription: '',
    description: '',
  });

  const loadAll = async () => {
    setLoading(true);
    try {
      const [sRes, pRes, tRes, nRows] = await Promise.all([
        serviceApi.list(true).catch(() => ({ data: [] })),
        projectApi.list({ all: 'true' }).catch(() => ({ data: [] })),
        testimonialApi.list({ all: 'true' }).catch(() => ({ data: [] })),
        fetchSubmissionTable('newsletter_subscribers').catch(() => []),
      ]);
      setServices(sRes.data || []);
      setProjects(pRes.data || []);
      setTestimonials(tRes.data || []);
      setSubscribers(nRows || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const exportSubscribersCsv = () => {
    const rows = [
      ['Email', 'Name', 'Company', 'Status', 'SubscribedAt'],
      ...subscribers.map((s) => [s.email, s.name || '', s.company || '', s.status, s.created_at || s.createdAt]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sp-industries-subscribers.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <LoadingSpinner label="Loading CMS content..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-navy-900">
            Services, Projects, Testimonials & Subscribers
          </h2>
          <p className="text-sm text-steel-600">
            Manage authentic verified projects, client reviews, engineering services, and newsletter audience.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            ['services', `Services (${services.length})`],
            ['projects', `Projects (${projects.length})`],
            ['testimonials', `Testimonials (${testimonials.length})`],
            ['subscribers', `Subscribers (${subscribers.length})`],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`rounded-md px-3.5 py-2 text-xs font-bold uppercase ${
                tab === key ? 'bg-navy-900 text-white' : 'bg-white border border-steel-300 text-steel-700'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* SERVICES TAB */}
      {tab === 'services' && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await serviceApi.create(newSrv);
              setNewSrv({ title: '', shortDescription: '', description: '' });
              loadAll();
            }}
            className="rounded-xl border border-steel-200 bg-white p-5 space-y-3"
          >
            <h3 className="font-display text-base font-bold text-navy-900">Add New Service Division</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Service Title"
                value={newSrv.title}
                onChange={(e) => setNewSrv({ ...newSrv, title: e.target.value })}
                className="rounded border border-steel-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Short Summary"
                value={newSrv.shortDescription}
                onChange={(e) => setNewSrv({ ...newSrv, shortDescription: e.target.value })}
                className="rounded border border-steel-300 px-3 py-2 text-sm"
              />
            </div>
            <textarea
              rows={2}
              required
              placeholder="Full service description"
              value={newSrv.description}
              onChange={(e) => setNewSrv({ ...newSrv, description: e.target.value })}
              className="w-full rounded border border-steel-300 px-3 py-2 text-sm"
            />
            <button type="submit" className="inline-flex items-center gap-1.5 rounded bg-navy-900 px-4 py-2 text-xs font-bold text-white">
              <Plus className="h-3.5 w-3.5" /> Add Service
            </button>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {services.map((s) => (
              <div key={s._id} className="rounded-xl border border-steel-200 bg-white p-5 flex justify-between gap-4">
                <div>
                  <h4 className="font-display text-lg font-bold text-navy-900">{s.title}</h4>
                  <p className="mt-1 text-xs text-steel-600">{s.shortDescription}</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    if (window.confirm(`Delete service "${s.title}"?`)) {
                      await serviceApi.remove(s._id);
                      loadAll();
                    }
                  }}
                  className="self-start rounded border border-red-200 p-1.5 text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PROJECTS TAB */}
      {tab === 'projects' && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await projectApi.create(newProj);
              setNewProj({
                title: '',
                sector: 'Manufacturing',
                location: '',
                scopeSummary: '',
                images: ['/images/project-facility-corridor.png'],
                isDemonstration: false,
              });
              loadAll();
            }}
            className="rounded-xl border border-steel-200 bg-white p-5 space-y-3"
          >
            <h3 className="font-display text-base font-bold text-navy-900">
              Publish Verified Project or Demonstration Showcase
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                placeholder="Project Title"
                value={newProj.title}
                onChange={(e) => setNewProj({ ...newProj, title: e.target.value })}
                className="rounded border border-steel-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Sector (e.g. Pharmaceutical)"
                value={newProj.sector}
                onChange={(e) => setNewProj({ ...newProj, sector: e.target.value })}
                className="rounded border border-steel-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Location"
                value={newProj.location}
                onChange={(e) => setNewProj({ ...newProj, location: e.target.value })}
                className="rounded border border-steel-300 px-3 py-2 text-sm"
              />
            </div>
            <textarea
              rows={2}
              required
              placeholder="Installation scope & door types deployed"
              value={newProj.scopeSummary}
              onChange={(e) => setNewProj({ ...newProj, scopeSummary: e.target.value })}
              className="w-full rounded border border-steel-300 px-3 py-2 text-sm"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded border px-3 py-1.5 text-xs font-bold">
                <Upload className="h-3.5 w-3.5" /> Upload Photo
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const res = await uploadApi.uploadImage(file, 'projects');
                      setNewProj({ ...newProj, images: [res.data.url] });
                    }
                  }}
                />
              </label>

              <label className="flex items-center gap-2 text-xs font-bold">
                <input
                  type="checkbox"
                  checked={!newProj.isDemonstration}
                  onChange={(e) => setNewProj({ ...newProj, isDemonstration: !e.target.checked })}
                />
                Mark as Verified Completed Project (uncheck for Demonstration Showcase)
              </label>

              <button type="submit" className="rounded bg-navy-900 px-4 py-2 text-xs font-bold text-white">
                Save Project
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {projects.map((p) => (
              <div key={p._id} className="rounded-xl border border-steel-200 bg-white p-5 flex justify-between gap-4">
                <div>
                  <span
                    className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                      p.isDemonstration ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    {p.isDemonstration ? 'Demonstration Showcase' : 'Verified Completed Project'}
                  </span>
                  <h4 className="mt-2 font-display text-base font-bold text-navy-900">{p.title}</h4>
                  <p className="mt-1 text-xs text-steel-600">{p.scopeSummary}</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    if (window.confirm(`Delete project "${p.title}"?`)) {
                      await projectApi.remove(p._id);
                      loadAll();
                    }
                  }}
                  className="self-start rounded border border-red-200 p-1.5 text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TESTIMONIALS TAB */}
      {tab === 'testimonials' && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await testimonialApi.create(newTest);
              setNewTest({
                authorName: '',
                role: '',
                companyLabel: '',
                sector: 'Manufacturing',
                rating: 5,
                quote: '',
                isVerified: true,
                isSampleTemplate: false,
              });
              loadAll();
            }}
            className="rounded-xl border border-steel-200 bg-white p-5 space-y-3"
          >
            <h3 className="font-display text-base font-bold text-navy-900">
              Add Verified Client Testimonial
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                placeholder="Authorized Client Name"
                value={newTest.authorName}
                onChange={(e) => setNewTest({ ...newTest, authorName: e.target.value })}
                className="rounded border border-steel-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Designation / Role"
                value={newTest.role}
                onChange={(e) => setNewTest({ ...newTest, role: e.target.value })}
                className="rounded border border-steel-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Company Name"
                value={newTest.companyLabel}
                onChange={(e) => setNewTest({ ...newTest, companyLabel: e.target.value })}
                className="rounded border border-steel-300 px-3 py-2 text-sm"
              />
            </div>
            <textarea
              rows={2}
              required
              placeholder="Client review statement"
              value={newTest.quote}
              onChange={(e) => setNewTest({ ...newTest, quote: e.target.value })}
              className="w-full rounded border border-steel-300 px-3 py-2 text-sm"
            />
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-xs font-bold">
                <input
                  type="checkbox"
                  checked={newTest.isVerified}
                  onChange={(e) =>
                    setNewTest({ ...newTest, isVerified: e.target.checked, isSampleTemplate: !e.target.checked })
                  }
                />
                Verified Authentic Client Review
              </label>
              <button type="submit" className="rounded bg-navy-900 px-4 py-2 text-xs font-bold text-white">
                Publish Review
              </button>
            </div>
          </form>

          <div className="space-y-3">
            {testimonials.map((t) => (
              <div key={t._id} className="rounded-xl border border-steel-200 bg-white p-5 flex justify-between gap-4">
                <div>
                  <span
                    className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                      t.isVerified ? 'bg-emerald-100 text-emerald-700' : 'bg-steel-100 text-steel-600'
                    }`}
                  >
                    <ShieldCheck className="h-3 w-3" /> {t.isVerified ? 'Verified Client' : 'Sample Placeholder'}
                  </span>
                  <p className="mt-2 text-sm text-steel-800">“{t.quote}”</p>
                  <p className="mt-1 text-xs font-bold text-navy-900">
                    {t.authorName} — {t.companyLabel}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await testimonialApi.remove(t._id);
                    loadAll();
                  }}
                  className="self-start rounded border border-red-200 p-1.5 text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBSCRIBERS TAB */}
      {tab === 'subscribers' && (
        <div className="rounded-xl border border-steel-200 bg-white shadow-sm overflow-hidden">
          <div className="flex items-center justify-between border-b border-steel-100 px-5 py-4">
            <h3 className="font-display text-lg font-bold text-navy-900">Newsletter Audience</h3>
            <button
              type="button"
              onClick={exportSubscribersCsv}
              className="inline-flex items-center gap-1.5 rounded bg-navy-900 px-3.5 py-2 text-xs font-bold text-white"
            >
              <Download className="h-3.5 w-3.5" /> Export CSV
            </button>
          </div>
          <table className="w-full text-left text-sm">
            <thead className="bg-steel-50 text-xs font-bold uppercase text-steel-600 border-b">
              <tr>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Source</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-steel-100">
              {subscribers.map((s) => (
                <tr key={s.id || s._id}>
                  <td className="px-4 py-3 font-medium text-navy-900">{s.email}</td>
                  <td className="px-4 py-3 text-xs uppercase font-bold text-emerald-700">{s.status}</td>
                  <td className="px-4 py-3 text-xs text-steel-500">{s.source}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteSubmissionRow('newsletter_subscribers', s.id || s._id);
                        loadAll();
                      }}
                      className="text-red-600 hover:underline text-xs font-semibold"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
