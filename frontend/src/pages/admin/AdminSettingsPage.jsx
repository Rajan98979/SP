import { useEffect, useState } from 'react';
import { Award, CheckCircle2, KeyRound, Plus, Save, Trash2, Upload } from 'lucide-react';
import { authApi } from '../../services/api';
import {
  clientCmsApi,
  settingsCmsApi,
  storageUploadApi,
} from '../../services/supabaseCmsService';
import { updateSupabasePassword } from '../../services/supabaseService';
import { isSupabaseConfigured } from '../../services/supabaseClient';
import { useSettings } from '../../hooks/useSettings';
import { LoadingSpinner } from '../../components/LoadingSpinner';

export default function AdminSettingsPage() {
  const { refreshSiteData } = useSettings();
  const [form, setForm] = useState(null);
  const [clients, setClients] = useState([]);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [error, setError] = useState('');

  const [newCert, setNewCert] = useState({
    title: '',
    issuer: '',
    certificateCode: '',
    validUntil: '',
    documentUrl: '',
    description: '',
    isVerified: true,
  });

  const [newClient, setNewClient] = useState({
    name: '',
    sector: '',
    logoUrl: '',
    isVerified: true,
  });

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [pwMsg, setPwMsg] = useState('');

  const loadSettingsAndClients = async () => {
    const [sRes, cRes] = await Promise.all([
      settingsCmsApi.get(),
      clientCmsApi.list({ all: 'true' }).catch(() => ({ data: [] })),
    ]);
    setForm(sRes.data);
    setClients(cRes.data || []);
  };

  useEffect(() => {
    loadSettingsAndClients();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    setError('');
    try {
      const res = await settingsCmsApi.update(form);
      setForm(res.data);
      await refreshSiteData();
      setSavedMsg('Company settings & SEO configuration updated successfully.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwMsg('');
    try {
      const res = isSupabaseConfigured
        ? await updateSupabasePassword(pwForm.newPassword)
        : await authApi.changePassword(pwForm);
      setPwMsg(res.message);
      setPwForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      setPwMsg(err.message);
    }
  };

  if (!form) return <LoadingSpinner label="Loading settings..." />;

  return (
    <div className="space-y-8 max-w-5xl">
      <div>
        <h2 className="font-display text-2xl font-extrabold text-navy-900">
          Company, SEO, Certifications & Security Settings
        </h2>
        <p className="text-sm text-steel-600">
          All public contact information, Google Analytics / Meta Pixel IDs, company brochure PDF, verified certificates, and partner logos are editable here.
        </p>
      </div>

      {savedMsg && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4" /> {savedMsg}
        </div>
      )}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Contact & Location */}
        <div className="rounded-xl border border-steel-200 bg-white p-6 space-y-4 shadow-sm">
          <h3 className="font-display text-lg font-bold text-navy-900 border-b pb-2">
            Company Profile & Contact Details
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-steel-700">Company Name</label>
              <input
                type="text"
                value={form.companyName || ''}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                className="mt-1 w-full rounded border border-steel-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-steel-700">Tagline</label>
              <input
                type="text"
                value={form.tagline || ''}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                className="mt-1 w-full rounded border border-steel-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-steel-700">Primary Phone</label>
              <input
                type="text"
                value={form.phone || ''}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="mt-1 w-full rounded border border-steel-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-steel-700">WhatsApp Number (digits w/ country code)</label>
              <input
                type="text"
                value={form.whatsappNumber || ''}
                onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
                className="mt-1 w-full rounded border border-steel-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-steel-700">General Email</label>
              <input
                type="email"
                value={form.email || ''}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="mt-1 w-full rounded border border-steel-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-steel-700">Sales / RFQ Email</label>
              <input
                type="email"
                value={form.salesEmail || ''}
                onChange={(e) => setForm({ ...form, salesEmail: e.target.value })}
                className="mt-1 w-full rounded border border-steel-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase text-steel-700">Street Address</label>
              <input
                type="text"
                value={form.address || ''}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="mt-1 w-full rounded border border-steel-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-steel-700">City</label>
              <input
                type="text"
                value={form.city || ''}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="mt-1 w-full rounded border border-steel-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-steel-700">State / Country</label>
              <input
                type="text"
                value={form.state || ''}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                className="mt-1 w-full rounded border border-steel-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-bold uppercase text-steel-700">Map Embed URL</label>
              <input
                type="text"
                value={form.mapEmbedUrl || ''}
                onChange={(e) => setForm({ ...form, mapEmbedUrl: e.target.value })}
                className="mt-1 w-full rounded border border-steel-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-steel-700">Google Maps Link</label>
              <input
                type="text"
                value={form.googleMapsLink || ''}
                onChange={(e) => setForm({ ...form, googleMapsLink: e.target.value })}
                className="mt-1 w-full rounded border border-steel-300 px-3 py-2 text-xs"
              />
            </div>
          </div>

          {/* General Brochure Upload */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-steel-50 p-4 border border-steel-200">
            <div className="text-xs">
              <div className="font-bold text-navy-900">Master Product Catalogue PDF</div>
              <div className="text-steel-500">{form.generalBrochureUrl}</div>
            </div>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded bg-navy-900 px-3 py-1.5 text-xs font-bold text-white">
              <Upload className="h-3.5 w-3.5" /> Upload Custom Catalogue PDF
              <input
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setError('');
                    try {
                      const res = await storageUploadApi.uploadDocument(file, 'brochures');
                      setForm({ ...form, generalBrochureUrl: res.data.url });
                    } catch (err) {
                      setError(err.message);
                    }
                  }
                }}
              />
            </label>
          </div>
        </div>

        {/* Analytics, Search Console & SEO */}
        <div className="rounded-xl border border-steel-200 bg-white p-6 space-y-4 shadow-sm">
          <h3 className="font-display text-lg font-bold text-navy-900 border-b pb-2">
            Marketing Integrations & SEO Metadata
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-steel-700">Google Analytics ID (G-...)</label>
              <input
                type="text"
                placeholder="G-XXXXXXXXXX"
                value={form.analytics?.googleAnalyticsId || ''}
                onChange={(e) =>
                  setForm({
                    ...form,
                    analytics: { ...(form.analytics || {}), googleAnalyticsId: e.target.value },
                  })
                }
                className="mt-1 w-full rounded border border-steel-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-steel-700">Google Search Console Token</label>
              <input
                type="text"
                placeholder="verification meta content"
                value={form.analytics?.googleSearchConsoleMeta || ''}
                onChange={(e) =>
                  setForm({
                    ...form,
                    analytics: { ...(form.analytics || {}), googleSearchConsoleMeta: e.target.value },
                  })
                }
                className="mt-1 w-full rounded border border-steel-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-steel-700">Meta Pixel ID</label>
              <input
                type="text"
                placeholder="Numeric Pixel ID"
                value={form.analytics?.metaPixelId || ''}
                onChange={(e) =>
                  setForm({
                    ...form,
                    analytics: { ...(form.analytics || {}), metaPixelId: e.target.value },
                  })
                }
                className="mt-1 w-full rounded border border-steel-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-steel-700">Default SEO Meta Description</label>
              <textarea
                rows={2}
                value={form.seoDefaults?.description || ''}
                onChange={(e) =>
                  setForm({
                    ...form,
                    seoDefaults: { ...(form.seoDefaults || {}), description: e.target.value },
                  })
                }
                className="mt-1 w-full rounded border border-steel-300 px-3 py-2 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Verified Certifications Manager */}
        <div className="rounded-xl border border-steel-200 bg-white p-6 space-y-4 shadow-sm">
          <h3 className="font-display text-lg font-bold text-navy-900 border-b pb-2 flex items-center gap-2">
            <Award className="h-5 w-5 text-amberforge-600" /> Verified Certifications Registry
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-steel-50 p-4 rounded-lg border border-steel-200">
            <input
              type="text"
              placeholder="Certificate Name"
              value={newCert.title}
              onChange={(e) => setNewCert({ ...newCert, title: e.target.value })}
              className="rounded border px-3 py-2 text-xs"
            />
            <input
              type="text"
              placeholder="Issuing Authority"
              value={newCert.issuer}
              onChange={(e) => setNewCert({ ...newCert, issuer: e.target.value })}
              className="rounded border px-3 py-2 text-xs"
            />
            <input
              type="text"
              placeholder="Certificate Code"
              value={newCert.certificateCode}
              onChange={(e) => setNewCert({ ...newCert, certificateCode: e.target.value })}
              className="rounded border px-3 py-2 text-xs"
            />
            <div className="flex gap-2">
              <label className="inline-flex cursor-pointer items-center gap-1 rounded border bg-white px-2.5 py-2 text-xs font-bold">
                <Upload className="h-3.5 w-3.5" /> PDF
                <input
                  type="file"
                  accept="application/pdf"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setError('');
                      try {
                        const res = await storageUploadApi.uploadDocument(file, 'certificates');
                        setNewCert({ ...newCert, documentUrl: res.data.url });
                      } catch (err) {
                        setError(err.message);
                      }
                    }
                  }}
                />
              </label>
              <button
                type="button"
                onClick={() => {
                  if (!newCert.title.trim()) return;
                  setForm({
                    ...form,
                    certifications: [...(form.certifications || []), newCert],
                  });
                  setNewCert({
                    title: '',
                    issuer: '',
                    certificateCode: '',
                    validUntil: '',
                    documentUrl: '',
                    description: '',
                    isVerified: true,
                  });
                }}
                className="flex-1 inline-flex items-center justify-center gap-1 rounded bg-navy-900 px-3 py-2 text-xs font-bold text-white"
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </div>
          </div>

          {(form.certifications || []).map((c, idx) => (
            <div key={idx} className="flex items-center justify-between rounded border px-4 py-2.5 text-xs">
              <div>
                <strong className="text-navy-900">{c.title}</strong> — {c.issuer} ({c.certificateCode})
              </div>
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    certifications: form.certifications.filter((_, i) => i !== idx),
                  })
                }
                className="text-red-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        {/* Verified Client Logos Manager */}
        <div className="rounded-xl border border-steel-200 bg-white p-6 space-y-4 shadow-sm">
          <h3 className="font-display text-lg font-bold text-navy-900 border-b pb-2">
            Verified Client Logos
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-steel-50 p-4 rounded-lg border border-steel-200">
            <input
              type="text"
              placeholder="Client Organization Name"
              value={newClient.name}
              onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
              className="rounded border px-3 py-2 text-xs"
            />
            <input
              type="text"
              placeholder="Industry Sector"
              value={newClient.sector}
              onChange={(e) => setNewClient({ ...newClient, sector: e.target.value })}
              className="rounded border px-3 py-2 text-xs"
            />
            <div className="flex gap-2">
              <label className="inline-flex cursor-pointer items-center gap-1 rounded border bg-white px-2.5 py-2 text-xs font-bold">
                <Upload className="h-3.5 w-3.5" /> Logo
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setError('');
                      try {
                        const res = await storageUploadApi.uploadImage(file, 'clients');
                        setNewClient({ ...newClient, logoUrl: res.data.url });
                      } catch (err) {
                        setError(err.message);
                      }
                    }
                  }}
                />
              </label>
              <button
                type="button"
                onClick={async () => {
                  if (!newClient.name.trim()) return;
                  setError('');
                  try {
                    await clientCmsApi.create(newClient);
                    setNewClient({ name: '', sector: '', logoUrl: '', isVerified: true });
                    await loadSettingsAndClients();
                  } catch (err) {
                    setError(err.message);
                  }
                }}
                className="flex-1 rounded bg-navy-900 px-3 py-2 text-xs font-bold text-white"
              >
                + Add Client
              </button>
            </div>
          </div>

          {clients.map((cl) => (
            <div key={cl.id} className="flex items-center justify-between rounded border px-4 py-2 text-xs">
              <span>
                <strong>{cl.name}</strong> ({cl.sector})
              </span>
              <button
                type="button"
                onClick={async () => {
                  setError('');
                  try {
                    await clientCmsApi.remove(cl.id);
                    await loadSettingsAndClients();
                  } catch (err) {
                    setError(err.message);
                  }
                }}
                className="text-red-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-lg bg-navy-900 px-6 py-3 text-sm font-bold text-white shadow hover:bg-navy-800"
        >
          <Save className="h-4 w-4 text-amberforge-400" />
          {saving ? 'Saving Settings...' : 'Save All Company & SEO Settings'}
        </button>
      </form>

      {/* Change Admin Password */}
      <form
        onSubmit={handlePasswordChange}
        className="rounded-xl border border-steel-200 bg-white p-6 space-y-4 shadow-sm"
      >
        <h3 className="font-display text-lg font-bold text-navy-900 flex items-center gap-2">
          <KeyRound className="h-5 w-5 text-amberforge-600" /> Change Administrator Password
        </h3>
        {pwMsg && <div className="rounded bg-steel-100 px-3 py-2 text-xs font-semibold">{pwMsg}</div>}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            type="password"
            required
            placeholder="Current Password"
            value={pwForm.currentPassword}
            onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
            className="rounded border border-steel-300 px-3 py-2 text-sm"
          />
          <input
            type="password"
            required
            minLength={8}
            placeholder="New Password (min 8 chars)"
            value={pwForm.newPassword}
            onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
            className="rounded border border-steel-300 px-3 py-2 text-sm"
          />
        </div>
        <button type="submit" className="rounded bg-steel-800 px-4 py-2 text-xs font-bold text-white">
          Update Password
        </button>
      </form>
    </div>
  );
}
