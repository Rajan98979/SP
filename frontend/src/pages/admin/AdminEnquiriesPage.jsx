import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Calendar, FileText, MessageSquarePlus, PhoneCall, Search, Trash2 } from 'lucide-react';
import {
  deleteSubmissionRow,
  fetchSubmissionTable,
  updateSubmissionRow,
} from '../../services/supabaseService';
import { LoadingSpinner } from '../../components/LoadingSpinner';

const TABLE_BY_TAB = {
  enquiries: 'contact_enquiries',
  quotes: 'quotation_requests',
  callbacks: 'callback_requests',
};

const STATUS_OPTIONS = ['Pending', 'Contacted', 'Completed', 'Spam'];

export default function AdminEnquiriesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const activeTab =
    tabParam === 'quotes' ? 'quotes' : tabParam === 'callbacks' ? 'callbacks' : 'enquiries';

  const [enquiries, setEnquiries] = useState([]);
  const [quotes, setQuotes] = useState([]);
  const [callbacks, setCallbacks] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedItem, setSelectedItem] = useState(null);
  const [noteInput, setNoteInput] = useState('');
  const [estValue, setEstValue] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const filters = { search, status: statusFilter, dateFrom, dateTo };
      const [eRows, qRows, cRows] = await Promise.all([
        fetchSubmissionTable('contact_enquiries', filters),
        fetchSubmissionTable('quotation_requests', filters),
        fetchSubmissionTable('callback_requests', filters),
      ]);
      setEnquiries(eRows);
      setQuotes(qRows);
      setCallbacks(cRows);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, dateFrom, dateTo]);

  useEffect(() => {
    load();
  }, [statusFilter, dateFrom, dateTo]);

  const switchTab = (tab) => {
    setSelectedItem(null);
    const next = new URLSearchParams(searchParams);
    if (tab === 'quotes' || tab === 'callbacks') next.set('tab', tab);
    else next.delete('tab');
    setSearchParams(next, { replace: true });
  };

  const activeTable = TABLE_BY_TAB[activeTab];

  const handleStatusChange = async (id, status) => {
    try {
      const updated = await updateSubmissionRow(activeTable, id, { status });
      setSelectedItem(updated);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSaveDetails = async (e) => {
    e.preventDefault();
    if (!selectedItem) return;
    setError('');
    try {
      const updates = { internal_notes: noteInput };
      if (activeTab === 'quotes') {
        updates.estimated_value = estValue;
      }
      const updated = await updateSubmissionRow(activeTable, selectedItem.id, updates);
      setSelectedItem(updated);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Permanently delete this record from Supabase? This cannot be undone.')) {
      return;
    }
    try {
      await deleteSubmissionRow(activeTable, id);
      if (selectedItem?.id === id) setSelectedItem(null);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const items =
    activeTab === 'enquiries' ? enquiries : activeTab === 'quotes' ? quotes : callbacks;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-navy-900">
            Enquiries, Quotations & Callbacks (Supabase)
          </h2>
          <p className="text-sm text-steel-600">
            Search, filter by date or status, mark leads Pending / Contacted / Completed, and manage internal notes.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => switchTab('enquiries')}
            className={`rounded-md px-4 py-2 text-xs font-bold uppercase ${
              activeTab === 'enquiries'
                ? 'bg-navy-900 text-white'
                : 'bg-white border border-steel-300 text-steel-700'
            }`}
          >
            Contact Enquiries ({enquiries.length})
          </button>
          <button
            type="button"
            onClick={() => switchTab('quotes')}
            className={`rounded-md px-4 py-2 text-xs font-bold uppercase ${
              activeTab === 'quotes'
                ? 'bg-amberforge-500 text-white'
                : 'bg-white border border-steel-300 text-steel-700'
            }`}
          >
            Quotations ({quotes.length})
          </button>
          <button
            type="button"
            onClick={() => switchTab('callbacks')}
            className={`inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-xs font-bold uppercase ${
              activeTab === 'callbacks'
                ? 'bg-navy-900 text-white'
                : 'bg-white border border-steel-300 text-steel-700'
            }`}
          >
            <PhoneCall className="h-3.5 w-3.5" />
            Callbacks ({callbacks.length})
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 rounded-xl border border-steel-200 bg-white p-4">
        <div className="relative lg:col-span-5">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-steel-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && load()}
            placeholder="Search name, company, reference, phone, email..."
            className="w-full rounded border border-steel-300 pl-9 pr-3 py-2 text-sm"
          />
        </div>

        <div className="lg:col-span-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded border border-steel-300 px-3 py-2 text-xs font-bold"
          >
            <option value="">All Statuses</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="relative lg:col-span-2">
          <Calendar className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-steel-400" />
          <input
            type="date"
            aria-label="Filter from date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="w-full rounded border border-steel-300 pl-8 pr-2 py-2 text-xs"
          />
        </div>

        <div className="relative lg:col-span-2">
          <Calendar className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-steel-400" />
          <input
            type="date"
            aria-label="Filter to date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="w-full rounded border border-steel-300 pl-8 pr-2 py-2 text-xs"
          />
        </div>

        <button
          type="button"
          onClick={load}
          className="lg:col-span-1 rounded bg-navy-900 px-3 py-2 text-xs font-bold text-white"
        >
          Search
        </button>
      </div>

      {loading ? (
        <LoadingSpinner label="Querying Supabase enquiries..." />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Records List */}
          <div className="lg:col-span-7 rounded-xl border border-steel-200 bg-white shadow-sm divide-y divide-steel-100 max-h-[680px] overflow-y-auto">
            {items.length === 0 ? (
              <p className="p-8 text-center text-sm text-steel-500">No matching records found.</p>
            ) : (
              items.map((item) => (
                <div
                  key={item.id}
                  onClick={() => {
                    setSelectedItem(item);
                    setNoteInput(item.internal_notes || '');
                    setEstValue(item.estimated_value || '');
                  }}
                  className={`p-4 cursor-pointer transition flex items-start justify-between gap-4 ${
                    selectedItem?.id === item.id ? 'bg-navy-50' : 'hover:bg-steel-50'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-navy-700">
                        {item.reference_code || item.quote_reference}
                      </span>
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                          item.status === 'Completed'
                            ? 'bg-emerald-100 text-emerald-700'
                            : item.status === 'Contacted'
                            ? 'bg-blue-100 text-blue-700'
                            : item.status === 'Spam'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {item.status}
                      </span>
                      {item.is_test_record && (
                        <span className="rounded bg-purple-100 px-2 py-0.5 text-[10px] font-bold uppercase text-purple-700">
                          Test Record
                        </span>
                      )}
                    </div>
                    <h4 className="mt-1 font-bold text-navy-900 truncate">
                      {item.full_name}
                      {item.company_name ? ` — ${item.company_name}` : ''}
                    </h4>
                    <p className="text-xs text-steel-500 truncate">
                      {item.subject ||
                        (activeTab === 'quotes'
                          ? `${item.quantity}x ${item.product_or_service}`
                          : `${item.preferred_time} • ${item.topic}`)}{' '}
                      • {item.phone}
                    </p>
                    <p className="text-[11px] text-steel-400 mt-0.5">
                      {new Date(item.created_at).toLocaleString()}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(item.id);
                    }}
                    title="Delete record"
                    className="rounded p-1.5 text-red-500 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Inspector Panel */}
          <div className="lg:col-span-5 rounded-xl border border-steel-200 bg-white p-5 shadow-sm">
            {!selectedItem ? (
              <div className="py-16 text-center text-sm text-steel-500">
                <FileText className="mx-auto h-8 w-8 text-steel-300 mb-2" />
                Select an enquiry, quotation, or callback request to inspect contact details, update status, or edit notes.
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b pb-3">
                  <div>
                    <div className="font-mono text-xs font-bold text-amberforge-600">
                      {selectedItem.reference_code || selectedItem.quote_reference}
                    </div>
                    <h3 className="font-display text-lg font-bold text-navy-900">
                      {selectedItem.full_name}
                    </h3>
                  </div>
                  <select
                    value={selectedItem.status}
                    onChange={(e) => handleStatusChange(selectedItem.id, e.target.value)}
                    className="rounded border border-steel-300 px-2.5 py-1.5 text-xs font-bold"
                  >
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="text-xs space-y-1.5 text-steel-700">
                  {selectedItem.company_name && (
                    <p>
                      <strong>Company:</strong> {selectedItem.company_name}
                    </p>
                  )}
                  {selectedItem.email && (
                    <p>
                      <strong>Email:</strong> {selectedItem.email}
                    </p>
                  )}
                  <p>
                    <strong>Phone:</strong> {selectedItem.phone}
                  </p>
                  {selectedItem.city && (
                    <p>
                      <strong>City:</strong> {selectedItem.city}
                    </p>
                  )}
                  {selectedItem.product_name && (
                    <p>
                      <strong>Product:</strong> {selectedItem.product_name}
                    </p>
                  )}

                  {activeTab === 'quotes' && (
                    <>
                      <p>
                        <strong>Product / Service:</strong> {selectedItem.product_or_service} (Qty:{' '}
                        {selectedItem.quantity})
                      </p>
                      <p>
                        <strong>Dimensions (mm):</strong> {selectedItem.width_mm || '-'} W x{' '}
                        {selectedItem.height_mm || '-'} H x {selectedItem.wall_thickness_mm || '-'} Wall
                      </p>
                      <p>
                        <strong>Fire / Finish:</strong> {selectedItem.fire_rating_required} /{' '}
                        {selectedItem.finish_preference}
                      </p>
                      {selectedItem.project_location && (
                        <p>
                          <strong>Location:</strong> {selectedItem.project_location}
                        </p>
                      )}
                    </>
                  )}

                  {activeTab === 'callbacks' && (
                    <>
                      <p>
                        <strong>Preferred Time:</strong> {selectedItem.preferred_time}
                      </p>
                      <p>
                        <strong>Topic:</strong> {selectedItem.topic}
                      </p>
                    </>
                  )}

                  {(selectedItem.message || selectedItem.requirements) && (
                    <div className="rounded bg-steel-50 p-3 mt-2 text-steel-800 whitespace-pre-line">
                      {selectedItem.message || selectedItem.requirements}
                    </div>
                  )}
                </div>

                <form onSubmit={handleSaveDetails} className="border-t pt-4 space-y-3">
                  {activeTab === 'quotes' && (
                    <div>
                      <label className="block text-xs font-bold uppercase text-navy-900">
                        Estimated Quote Value
                      </label>
                      <input
                        type="text"
                        value={estValue}
                        onChange={(e) => setEstValue(e.target.value)}
                        placeholder="e.g. INR 1,45,000 + GST"
                        className="mt-1 w-full rounded border border-steel-300 px-3 py-1.5 text-xs"
                      />
                    </div>
                  )}
                  <div>
                    <label className="block text-xs font-bold uppercase text-navy-900">
                      Internal Engineering / Follow-Up Notes
                    </label>
                    <textarea
                      rows={3}
                      value={noteInput}
                      onChange={(e) => setNoteInput(e.target.value)}
                      placeholder="Record call outcomes, GA drawing status, or follow-up notes..."
                      className="mt-1 w-full rounded border border-steel-300 px-3 py-2 text-xs"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded bg-navy-900 px-4 py-2 text-xs font-bold text-white"
                  >
                    <MessageSquarePlus className="h-3.5 w-3.5" /> Save Notes
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
