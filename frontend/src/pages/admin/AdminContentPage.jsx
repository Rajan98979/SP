import { useEffect, useState } from 'react';
import { Building2, Download, Plus, ShieldCheck, Trash2, Upload } from 'lucide-react';
import {
  clientCmsApi,
  projectCmsApi,
  serviceCmsApi,
  storageUploadApi,
  testimonialCmsApi,
} from '../../services/supabaseCmsService';
import {
  deleteSubmissionRow,
  fetchSubmissionTable,
} from '../../services/supabaseService';
import { LoadingSpinner } from '../../components/LoadingSpinner';

export default function AdminContentPage() {
  const [tab, setTab] = useState('services');
  const [services, setServices] = useState([]);
  const [projects, setProjects] = useState([]);
  const [clients, setClients] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState('');

  const [newProj, setNewProj] = useState({
    title: '',
    sector: 'Manufacturing',
    location: '',
    scopeSummary: '',
    images: ['/images/project-facility-corridor.png'],
    isDemonstration: false,
  });

  const [newClient, setNewClient] = useState({
    name: '',
    sector: 'Manufacturing',
    logoUrl: '',
    websiteUrl: '',
    projectSummary: '',
    isVerified: true,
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
      const [sRes, pRes, cRes, tRes, nRows] = await Promise.all([
        serviceCmsApi.list(true).catch(() => ({ data: [] })),
        projectCmsApi.list({ all: 'true' }).catch(() => ({ data: [] })),
        clientCmsApi.list({ all: 'true' }).catch(() => ({ data: [] })),
        testimonialCmsApi.list({ all: 'true' }).catch(() => ({ data: [] })),
        fetchSubmissionTable('newsletter_subscribers').catch(() => []),
      ]);
      setServices(sRes.data || []);
      setProjects(pRes.data || []);
      setClients(cRes.data || []);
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
            Services, Projects, Clients, Testimonials & Subscribers
          </h2>
          <p className="text-sm text-steel-600">
            Manage authentic verified projects, verified client partners, customer reviews, engineering services, and newsletter audience in Supabase.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            ['services', `Services (${services.length})`],
            ['projects', `Projects (${projects.length})`],
            ['clients', `Clients (${clients.length})`],
            ['testimonials', `Testimonials (${testimonials.length})`],
            ['subscribers', `Subscribers (${subscribers.length})`],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setActionError('');
                setTab(key);
              }}
              className={`rounded-md px-3.5 py-2 text-xs font-bold uppercase ${
                tab === key ? 'bg-navy-900 text-white' : 'bg-white border border-steel-300 text-steel-700'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {actionError && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {actionError}
        </div>
      )}

      {/* SERVICES TAB */}
      {tab === 'services' && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setActionError('');
              try {
                await serviceCmsApi.create(newSrv);
                setNewSrv({ title: '', shortDescription: '', description: '' });
                loadAll();
              } catch (err) {
                setActionError(err.message);
              }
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
                      setActionError('');
                      try {
                        await serviceCmsApi.remove(s._id);
                        loadAll();
                      } catch (err) {
                        setActionError(err.message);
                      }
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
              setActionError('');
              try {
                await projectCmsApi.create(newProj);
                setNewProj({
                  title: '',
                  sector: 'Manufacturing',
                  location: '',
                  scopeSummary: '',
                  images: ['/images/project-facility-corridor.png'],
                  isDemonstration: false,
                });
                loadAll();
              } catch (err) {
                setActionError(err.message);
              }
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
                      setActionError('');
                      try {
                        const res = await storageUploadApi.uploadImage(file, 'projects');
                        setNewProj({ ...newProj, images: [res.data.url] });
                      } catch (err) {
                        setActionError(err.message);
                      }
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
                      setActionError('');
                      try {
                        await projectCmsApi.remove(p._id);
                        loadAll();
                      } catch (err) {
                        setActionError(err.message);
                      }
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

      {/* CLIENTS TAB */}
      {tab === 'clients' && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setActionError('');
              try {
                await clientCmsApi.create(newClient);
                setNewClient({
                  name: '',
                  sector: 'Manufacturing',
                  logoUrl: '',
                  websiteUrl: '',
                  projectSummary: '',
                  isVerified: true,
                });
                loadAll();
              } catch (err) {
                setActionError(err.message);
              }
            }}
            className="rounded-xl border border-steel-200 bg-white p-5 space-y-3"
          >
            <h3 className="font-display text-base font-bold text-navy-900">
              Add Verified Industrial Client Partner
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                placeholder="Client Organization Name"
                value={newClient.name}
                onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
                className="rounded border border-steel-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Industry Sector"
                value={newClient.sector}
                onChange={(e) => setNewClient({ ...newClient, sector: e.target.value })}
                className="rounded border border-steel-300 px-3 py-2 text-sm"
              />
              <input
                type="url"
                placeholder="Website URL (optional)"
                value={newClient.websiteUrl}
                onChange={(e) => setNewClient({ ...newClient, websiteUrl: e.target.value })}
                className="rounded border border-steel-300 px-3 py-2 text-sm"
              />
            </div>
            <input
              type="text"
              placeholder="Project / Doors Delivered Summary (optional)"
              value={newClient.projectSummary}
              onChange={(e) => setNewClient({ ...newClient, projectSummary: e.target.value })}
              className="w-full rounded border border-steel-300 px-3 py-2 text-sm"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded border px-3 py-1.5 text-xs font-bold">
                  <Upload className="h-3.5 w-3.5" /> Upload Client Logo
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setActionError('');
                        try {
                          const res = await storageUploadApi.uploadImage(file, 'clients');
                          setNewClient({ ...newClient, logoUrl: res.data.url });
                        } catch (err) {
                          setActionError(err.message);
                        }
                      }
                    }}
                  />
                </label>
                {newClient.logoUrl && (
                  <img src={newClient.logoUrl} alt="Logo preview" className="h-8 w-auto rounded border object-contain" />
                )}
              </div>

              <label className="flex items-center gap-2 text-xs font-bold">
                <input
                  type="checkbox"
                  checked={newClient.isVerified}
                  onChange={(e) => setNewClient({ ...newClient, isVerified: e.target.checked })}
                />
                Verified Authentic Client
              </label>

              <button type="submit" className="inline-flex items-center gap-1.5 rounded bg-navy-900 px-4 py-2 text-xs font-bold text-white">
                <Plus className="h-3.5 w-3.5" /> Save Client
              </button>
            </div>
          </form>

          {clients.length === 0 ? (
            <div className="rounded-xl border border-dashed border-steel-300 bg-white p-8 text-center text-sm text-steel-500">
              <Building2 className="mx-auto h-8 w-8 text-steel-400 mb-2" />
              No verified client organizations added yet. Add verified partners above to display them on the Clients page.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {clients.map((cl) => (
                <div key={cl.id} className="rounded-xl border border-steel-200 bg-white p-5 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    {cl.logoUrl && (
                      <img src={cl.logoUrl} alt={cl.name} className="h-10 w-auto object-contain mb-2" />
                    )}
                    <div className="font-display text-base font-bold text-navy-900 truncate">{cl.name}</div>
                    <div className="text-xs text-steel-500">{cl.sector}</div>
                    {cl.projectSummary && (
                      <p className="mt-1 text-xs text-steel-600 line-clamp-2">{cl.projectSummary}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      if (window.confirm(`Remove client "${cl.name}"?`)) {
                        setActionError('');
                        try {
                          await clientCmsApi.remove(cl.id);
                          loadAll();
                        } catch (err) {
                          setActionError(err.message);
                        }
                      }
                    }}
                    className="shrink-0 rounded border border-red-200 p-1.5 text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TESTIMONIALS TAB */}
      {tab === 'testimonials' && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setActionError('');
              try {
                await testimonialCmsApi.create(newTest);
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
              } catch (err) {
                setActionError(err.message);
              }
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
                    setActionError('');
                    try {
                      await testimonialCmsApi.remove(t._id);
                      loadAll();
                    } catch (err) {
                      setActionError(err.message);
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
