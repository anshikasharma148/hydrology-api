'use client';

import { useEffect, useMemo, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  fetchStations,
  fetchData,
  type DataRow,
} from '@/lib/api';
import { 
  Calendar, 
  ChevronDown, 
  ChevronLeft, 
  ChevronRight, 
  ChevronsLeft, 
  ChevronsRight, 
  Copy, 
  Database, 
  Filter, 
  Loader2, 
  RefreshCw, 
  Table2, 
  X 
} from 'lucide-react';
import { motion } from 'framer-motion';

const LIMIT_OPTIONS = [10, 25, 50, 100];

function isAuthOrNetworkError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg === 'Failed to fetch' ||
    msg.includes('token') ||
    msg.includes('Authentication') ||
    msg.includes('Not authenticated') ||
    msg.includes('NetworkError')
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const [stations, setStations] = useState<{ StationID: string; ServicesID: string; StationName: string }[]>([]);
  const [stationFilter, setStationFilter] = useState<string>('');
  const [startDateTime, setStartDateTime] = useState<string>('');
  const [endDateTime, setEndDateTime] = useState<string>('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);
  const [data, setData] = useState<DataRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [title, setTitle] = useState('Hydrology Dashboard');
  const [selectedRow, setSelectedRow] = useState<DataRow | null>(null);
  const [isRowModalOpen, setIsRowModalOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [copied, setCopied] = useState(false);

  const redirectToLogin = useCallback(() => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      router.replace('/login');
      router.refresh();
    }
  }, [router]);

  const loadStations = useCallback(async () => {
    try {
      const res = await fetchStations();
      setStations(res.stations || []);
      if (!stationFilter && res.stations?.length) {
        const first = res.stations[0];
        setTitle(first.StationName || 'Hydrology Dashboard');
      }
    } catch (err) {
      setStations([]);
      if (isAuthOrNetworkError(err)) {
        setError('Session expired or backend unreachable. Please sign in again.');
        redirectToLogin();
      }
    }
  }, [stationFilter, redirectToLogin]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const startIso = startDateTime ? new Date(startDateTime).toISOString() : undefined;
      const endIso = endDateTime ? new Date(endDateTime).toISOString() : undefined;
      const res = await fetchData('db', 'ews', page, limit, stationFilter || undefined, undefined, startIso, endIso);
      setData(res.data || []);
      setTotal(res.total ?? 0);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load data';
      setError(msg === 'Failed to fetch' ? 'Cannot reach backend. Is it running on the correct port?' : msg);
      setData([]);
      setTotal(0);
      if (isAuthOrNetworkError(err)) redirectToLogin();
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, [page, limit, stationFilter, startDateTime, endDateTime, redirectToLogin]);

  useEffect(() => {
    loadStations();
  }, [loadStations]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRefresh = useCallback(() => {
    setIsRefreshing(true);
    loadData();
  }, [loadData]);

  const totalPages = Math.ceil(total / limit) || 1;
  const start = (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);

  const filteredStations = useMemo(() => {
    return stations.filter((s) => String(s.ServicesID).toUpperCase() === 'EWS');
  }, [stations]);

  const prettyStationData = useMemo(() => {
    if (!selectedRow?.stationData) return '';
    try {
      const parsed = JSON.parse(selectedRow.stationData);
      return JSON.stringify(parsed, null, 2);
    } catch {
      return selectedRow.stationData;
    }
  }, [selectedRow]);

  const openRowModal = useCallback((row: DataRow) => {
    setSelectedRow(row);
    setIsRowModalOpen(true);
  }, []);

  const closeRowModal = useCallback(() => {
    setIsRowModalOpen(false);
    setSelectedRow(null);
  }, []);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(prettyStationData || selectedRow?.stationData || '');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  }, [prettyStationData, selectedRow]);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
      {/* Header Card */}
      <div className="mb-6 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 bg-slate-50/50 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100">
                <Database size={18} className="text-slate-600" />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-slate-900">{title}</h1>
                <p className="text-xs text-slate-500">Station Data History</p>
              </div>
            </div>
            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-600 transition-colors hover:bg-slate-100 disabled:opacity-50"
            >
              <RefreshCw size={14} className={isRefreshing ? 'animate-spin' : ''} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
        </div>

        <div className="p-6 space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
              EWS
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {/* Station Filter */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-slate-500">
                <Filter size={12} />
                Station
              </label>
              <select
                value={stationFilter}
                onChange={(e) => {
                  const v = e.target.value;
                  setStationFilter(v);
                  setPage(1);
                  const s = filteredStations.find((x) => x.StationID === v);
                  setTitle(v ? (s?.StationName || v) : 'Hydrology Dashboard');
                }}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-400/20"
              >
                <option value="">All Stations</option>
                {filteredStations.map((s) => (
                  <option key={`${s.StationID}-${s.ServicesID}`} value={s.StationID}>
                    {s.StationName || s.StationID} ({s.ServicesID})
                  </option>
                ))}
              </select>
            </div>

            {/* Date Range */}
            <div className="space-y-2 sm:col-span-2">
              <label className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-slate-500">
                <Calendar size={12} />
                Date & Time Range
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="datetime-local"
                  value={startDateTime}
                  onChange={(e) => { setStartDateTime(e.target.value); setPage(1); }}
                  className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-400/20"
                  aria-label="From date and time"
                />
                <span className="text-sm text-slate-400">to</span>
                <input
                  type="datetime-local"
                  value={endDateTime}
                  onChange={(e) => { setEndDateTime(e.target.value); setPage(1); }}
                  className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-400/20"
                  aria-label="To date and time"
                />
                {(startDateTime || endDateTime) && (
                  <button
                    type="button"
                    onClick={() => { setStartDateTime(''); setEndDateTime(''); setPage(1); }}
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 transition-colors hover:bg-slate-50"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="mb-6 animate-in fade-in slide-in-from-top-2 duration-300 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
          <p className="text-sm text-amber-800">{error}</p>
        </div>
      )}

      {/* Table Card */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {/* Table Header */}
        <div className="border-b border-slate-100 bg-slate-50/50 px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Table2 size={16} className="text-slate-400" />
              <span className="text-sm font-medium text-slate-700">Data Records</span>
              {total > 0 && (
                <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs text-slate-600">
                  {total.toLocaleString()}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="whitespace-nowrap px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500">Timestamp</th>
                <th className="whitespace-nowrap px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500">dt</th>
                <th className="whitespace-nowrap px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500">Type</th>
                <th className="whitespace-nowrap px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500">RecordID</th>
                <th className="whitespace-nowrap px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500">SenderID</th>
                <th className="whitespace-nowrap px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500">StationData</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center">
                    <div className="flex items-center justify-center gap-2 text-slate-400">
                      <Loader2 size={18} className="animate-spin" />
                      <span className="text-sm">Loading data...</span>
                    </div>
                  </td>
                </tr>
              ) : data.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center">
                    <div className="flex flex-col items-center gap-2 text-slate-400">
                      <Database size={24} className="opacity-50" />
                      <span className="text-sm">No data available</span>
                    </div>
                  </td>
                </tr>
              ) : (
                data.map((row, i) => (
                  <tr
                    key={`${row.recordId}-${i}`}
                    onClick={() => openRowModal(row)}
                    className="group cursor-pointer transition-colors hover:bg-slate-50"
                  >
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-900">{row.timestamp}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-600">{row.dt}</td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                        row.serviceType === 'AWS' 
                          ? 'bg-blue-50 text-blue-700' 
                          : 'bg-emerald-50 text-emerald-700'
                      }`}>
                        {row.serviceType}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm font-mono text-slate-900">{String(row.recordId)}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-900">{row.senderId}</td>
                    <td className="max-w-md truncate px-4 py-3 text-sm text-slate-600">
                      <span className="group-hover:text-slate-900 transition-colors">
                        {row.stationData}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {total > 0 && (
          <div className="border-t border-slate-100 bg-slate-50/50 px-4 py-3">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500">Rows per page:</span>
                  <select
                    value={limit}
                    onChange={(e) => { setLimit(Number(e.target.value)); setPage(1); }}
                    className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-400/20"
                  >
                    {LIMIT_OPTIONS.map((n) => (
                      <option key={n} value={n}>{n}</option>
                    ))}
                  </select>
                </div>
                <span className="text-xs text-slate-500">
                  Showing {start}-{end} of {total}
                </span>
              </div>
              
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setPage(1)}
                  disabled={page <= 1}
                  className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-200 disabled:opacity-30 disabled:hover:bg-transparent"
                  title="First page"
                >
                  <ChevronsLeft size={16} />
                </button>
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-200 disabled:opacity-30 disabled:hover:bg-transparent"
                  title="Previous page"
                >
                  <ChevronLeft size={16} />
                </button>
                <span className="min-w-[80px] text-center text-xs text-slate-600">
                  Page {page} of {totalPages}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page >= totalPages}
                  className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-200 disabled:opacity-30 disabled:hover:bg-transparent"
                  title="Next page"
                >
                  <ChevronRight size={16} />
                </button>
                <button
                  onClick={() => setPage(totalPages)}
                  disabled={page >= totalPages}
                  className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-200 disabled:opacity-30 disabled:hover:bg-transparent"
                  title="Last page"
                >
                  <ChevronsRight size={16} />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Row Details Modal */}
      {isRowModalOpen && selectedRow && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 p-4 backdrop-blur-sm"
          onClick={closeRowModal}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="w-full max-w-4xl overflow-hidden rounded-xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100">
                  <Database size={14} className="text-slate-600" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">Record Details</h2>
                  <p className="text-xs text-slate-500">Record ID: {selectedRow.recordId}</p>
                </div>
              </div>
              <button
                onClick={closeRowModal}
                className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="max-h-[70vh] overflow-y-auto p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-lg bg-slate-50 p-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Timestamp</p>
                  <p className="mt-1 text-sm text-slate-900">{selectedRow.timestamp}</p>
                </div>
                <div className="rounded-lg bg-slate-50 p-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500">dt</p>
                  <p className="mt-1 break-all text-sm text-slate-900">{selectedRow.dt}</p>
                </div>
                <div className="rounded-lg bg-slate-50 p-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Type</p>
                  <p className="mt-1 text-sm text-slate-900">
                    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                      selectedRow.serviceType === 'AWS' 
                        ? 'bg-blue-50 text-blue-700' 
                        : 'bg-emerald-50 text-emerald-700'
                    }`}>
                      {selectedRow.serviceType}
                    </span>
                  </p>
                </div>
                <div className="rounded-lg bg-slate-50 p-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500">SenderID</p>
                  <p className="mt-1 text-sm text-slate-900">{selectedRow.senderId}</p>
                </div>
              </div>

              {/* Station Data */}
              <div className="mt-4">
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Station Data</p>
                  <button
                    onClick={handleCopy}
                    className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-600 transition-colors hover:bg-slate-50"
                  >
                    <Copy size={12} />
                    <span>{copied ? 'Copied!' : 'Copy'}</span>
                  </button>
                </div>
                <pre className="max-h-96 overflow-auto rounded-lg bg-slate-900 p-4 text-xs text-slate-100">
                  <code>{prettyStationData}</code>
                </pre>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}

// Add framer-motion for animations
