import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BellRing,
  FileSpreadsheet,
  MailCheck,
  MessageSquareText,
  PhoneCall,
  Plus,
  Users,
} from 'lucide-react';
import { fetchSupabaseAdminDashboard } from '../../services/supabaseService';
import { productApi, promotionApi } from '../../services/api';
import { LoadingSpinner } from '../../components/LoadingSpinner';

export default function AdminDashboardPage() {
  const [sbData, setSbData] = useState(null);
  const [catalogStats, setCatalogStats] = useState({ products: 0, promotions: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      fetchSupabaseAdminDashboard(),
      productApi.list({ limit: 1 }).catch(() => null),
      promotionApi.list().catch(() => null),
    ])
      .then(([supa, prodRes, promoRes]) => {
        setSbData(supa);
        setCatalogStats({
          products: prodRes?.pagination?.total ?? prodRes?.data?.length ?? 0,
          promotions: promoRes?.data?.length ?? 0,
        });
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading live Supabase metrics..." />;
  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        {error}
      </div>
    );
  }

  const kpis = sbData?.kpis || {};
  const cards = [
    {
      label: 'Contact Enquiries',
      value: kpis.pendingEnquiries ?? 0,
      sub: `${kpis.totalEnquiries ?? 0} Total in Supabase`,
      icon: BellRing,
      tone: 'bg-amberforge-500 text-white',
    },
    {
      label: 'Quotation Requests',
      value: kpis.pendingQuotations ?? 0,
      sub: `${kpis.totalQuotations ?? 0} Total RFQs`,
      icon: FileSpreadsheet,
      tone: 'bg-navy-900 text-white',
    },
    {
      label: 'Callback Requests',
      value: kpis.pendingCallbacks ?? 0,
      sub: `${kpis.totalCallbacks ?? 0} Total Callbacks`,
      icon: PhoneCall,
      tone: 'bg-navy-800 text-white',
    },
    {
      label: 'Newsletter Audience',
      value: kpis.totalSubscribers ?? 0,
      sub: `${catalogStats.products} Doors • ${catalogStats.promotions} Active Promos`,
      icon: Users,
      tone: 'bg-emerald-700 text-white',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-navy-900">Executive Overview</h2>
          <p className="text-sm text-steel-600">
            Live enquiry, quotation, callback, and subscriber telemetry synced with Supabase.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/admin/enquiries"
            className="inline-flex items-center gap-1.5 rounded-md bg-navy-900 px-4 py-2 text-xs font-bold text-white hover:bg-navy-800"
          >
            <MessageSquareText className="h-4 w-4" /> Manage Enquiries
          </Link>
          <Link
            to="/admin/products"
            className="inline-flex items-center gap-1.5 rounded-md bg-amberforge-500 px-4 py-2 text-xs font-bold text-white hover:bg-amberforge-600"
          >
            <Plus className="h-4 w-4" /> Manage Doors
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="rounded-xl border border-steel-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-steel-500">
                  {card.label}
                </span>
                <div className={`rounded-lg p-2 ${card.tone}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-3 font-display text-3xl font-extrabold text-navy-900">
                {card.value}
              </div>
              <div className="mt-1 text-xs text-steel-500">
                Pending • {card.sub}
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Enquiries, Quotations & Callbacks */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="rounded-xl border border-steel-200 bg-white shadow-sm overflow-hidden">
          <div className="flex items-center justify-between border-b border-steel-100 px-5 py-4">
            <div className="flex items-center gap-2 font-display text-base font-bold text-navy-900">
              <MessageSquareText className="h-4 w-4 text-amberforge-600" />
              Recent Enquiries
            </div>
            <Link to="/admin/enquiries" className="text-xs font-bold text-navy-700 hover:underline">
              All →
            </Link>
          </div>
          <div className="divide-y divide-steel-100">
            {(sbData?.recentEnquiries || []).length === 0 ? (
              <p className="p-6 text-sm text-steel-500 text-center">No customer enquiries yet.</p>
            ) : (
              sbData.recentEnquiries.map((enq) => (
                <div key={enq.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] font-bold text-navy-700">
                        {enq.reference_code}
                      </span>
                      <span className="text-sm font-bold text-navy-900 truncate">{enq.full_name}</span>
                    </div>
                    <div className="text-xs text-steel-500 truncate">{enq.subject}</div>
                  </div>
                  <span className="shrink-0 rounded-full bg-steel-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-navy-900">
                    {enq.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-xl border border-steel-200 bg-white shadow-sm overflow-hidden">
          <div className="flex items-center justify-between border-b border-steel-100 px-5 py-4">
            <div className="flex items-center gap-2 font-display text-base font-bold text-navy-900">
              <MailCheck className="h-4 w-4 text-amberforge-600" />
              Recent Quotations (RFQ)
            </div>
            <Link to="/admin/enquiries?tab=quotes" className="text-xs font-bold text-navy-700 hover:underline">
              All →
            </Link>
          </div>
          <div className="divide-y divide-steel-100">
            {(sbData?.recentQuotations || []).length === 0 ? (
              <p className="p-6 text-sm text-steel-500 text-center">No quotation requests yet.</p>
            ) : (
              sbData.recentQuotations.map((q) => (
                <div key={q.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] font-bold text-navy-700">
                        {q.quote_reference}
                      </span>
                      <span className="text-sm font-bold text-navy-900 truncate">
                        {q.company_name}
                      </span>
                    </div>
                    <div className="text-xs text-steel-500 truncate">
                      {q.quantity}x {q.product_or_service}
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-amber-800">
                    {q.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-xl border border-steel-200 bg-white shadow-sm overflow-hidden">
          <div className="flex items-center justify-between border-b border-steel-100 px-5 py-4">
            <div className="flex items-center gap-2 font-display text-base font-bold text-navy-900">
              <PhoneCall className="h-4 w-4 text-amberforge-600" />
              Recent Callbacks
            </div>
            <Link to="/admin/enquiries?tab=callbacks" className="text-xs font-bold text-navy-700 hover:underline">
              All →
            </Link>
          </div>
          <div className="divide-y divide-steel-100">
            {(sbData?.recentCallbacks || []).length === 0 ? (
              <p className="p-6 text-sm text-steel-500 text-center">No callback requests yet.</p>
            ) : (
              sbData.recentCallbacks.map((cb) => (
                <div key={cb.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] font-bold text-navy-700">
                        {cb.reference_code}
                      </span>
                      <span className="text-sm font-bold text-navy-900 truncate">{cb.full_name}</span>
                    </div>
                    <div className="text-xs text-steel-500 truncate">
                      {cb.phone} • {cb.preferred_time}
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-steel-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-navy-900">
                    {cb.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
