import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Database, Upload, RefreshCw, BarChart2, Image, Trash2,
  ChevronLeft, ChevronRight, Search, CheckCircle2, XCircle,
  AlertTriangle, Loader2, Terminal, Info, ArrowUpDown, ArrowUp,
  ArrowDown, FileText, HardDrive, Layers, Calendar, Zap, X,
} from 'lucide-react';
import api from '../services/api';
import PageHeader from '../components/ui/PageHeader';
import Card from '../components/ui/Card';

// ─── ML Service base URL (served through Flask directly for images) ────────────
const ML_URL = import.meta.env.VITE_ML_URL || 'http://localhost:5000';

// ─── Required CSV columns ──────────────────────────────────────────────────────
const REQUIRED_COLS = ['N', 'P', 'K', 'temperature', 'humidity', 'ph', 'rainfall', 'label'];

// ─── Tabs config ───────────────────────────────────────────────────────────────
const TABS = [
  { id: 'overview',  label: 'Overview',         Icon: BarChart2  },
  { id: 'preview',   label: 'Dataset Preview',  Icon: Database   },
  { id: 'retrain',   label: 'Retrain Model',    Icon: RefreshCw  },
  { id: 'images',    label: 'Crop Images',      Icon: Image      },
];

// ─── Small helpers ─────────────────────────────────────────────────────────────
const fmt = (n) => (n != null ? Number(n).toLocaleString() : '—');
const fmtDate = (iso) => iso ? new Date(iso).toLocaleString('id-ID') : '—';
const fmtSize = (kb) => kb ? (kb >= 1024 ? `${(kb / 1024).toFixed(2)} MB` : `${kb} KB`) : '—';

function StatusDot({ status }) {
  const map = {
    done:    'bg-emerald-500',
    running: 'bg-amber-500 animate-pulse',
    error:   'bg-red-500',
    idle:    'bg-slate-300',
  };
  return <span className={`inline-block w-2 h-2 rounded-full ${map[status] || map.idle}`} />;
}

// ─── Drag‑and‑drop CSV uploader ────────────────────────────────────────────────
function CsvUploader({ onUpload, uploading }) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef();

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) onUpload(file);
  };

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      className={`relative cursor-pointer rounded-xl border-2 border-dashed transition-all duration-200 p-8 text-center
        ${dragging
          ? 'border-blue-400 bg-blue-50'
          : 'border-slate-200 hover:border-blue-300 hover:bg-blue-50/40 bg-white/60'
        }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".csv"
        className="hidden"
        onChange={(e) => e.target.files[0] && onUpload(e.target.files[0])}
      />
      {uploading ? (
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
          <p className="text-sm font-medium text-content-secondary">Uploading dataset…</p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center">
            <Upload className="w-5 h-5 text-blue-500" />
          </div>
          <div>
            <p className="font-semibold text-content-primary text-sm">Drop CSV here or click to browse</p>
            <p className="text-xs text-content-muted mt-1">Required columns: {REQUIRED_COLS.join(', ')}</p>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Overview Tab ──────────────────────────────────────────────────────────────
function OverviewTab({ toast }) {
  const [modelInfo, setModelInfo] = useState(null);
  const [stats, setStats]         = useState(null);
  const [loading, setLoading]     = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [mi, st] = await Promise.all([
        api.get('/dataset/model-info'),
        api.get('/dataset/stats'),
      ]);
      setModelInfo(mi.data);
      setStats(st.data);
    } catch {
      toast.error('Failed to load dataset info.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const handleUpload = async (file) => {
    setUploading(true);
    setUploadResult(null);
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await api.post('/dataset/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setUploadResult({ ok: true, ...res.data });
      toast.success(`Dataset uploaded: ${fmt(res.data.rows)} records.`);
      fetchAll();
    } catch (err) {
      const msg = err.response?.data?.message || 'Upload failed.';
      setUploadResult({ ok: false, message: msg });
      toast.error(msg);
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Model Info Card */}
      <Card className="!p-6">
        <div className="flex items-start justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-md">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-content-primary">Model Information</h3>
              <p className="text-xs text-content-muted">Current production model</p>
            </div>
          </div>
          {modelInfo?.model_exists
            ? <span className="badge badge-success flex items-center gap-1.5"><CheckCircle2 className="w-3 h-3" /> Active</span>
            : <span className="badge badge-danger flex items-center gap-1.5"><XCircle className="w-3 h-3" /> Not Trained</span>
          }
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {[
            { Icon: Layers,    label: 'Model',         val: modelInfo?.model_name || 'Random Forest + K-Means' },
            { Icon: BarChart2, label: 'Accuracy',       val: modelInfo?.accuracy != null ? `${modelInfo.accuracy}%` : '—' },
            { Icon: Calendar,  label: 'Trained',        val: fmtDate(modelInfo?.training_date) },
            { Icon: Database,  label: 'Records',        val: fmt(modelInfo?.total_records) },
            { Icon: Layers,    label: 'Classes',        val: fmt(modelInfo?.total_classes) },
            { Icon: FileText,  label: 'Dataset File',   val: modelInfo?.dataset_version || 'crop_data.csv' },
          ].map(({ Icon: Ic, label, val }) => (
            <div key={label} className="metric-card">
              <div className="flex items-center gap-2 mb-1.5">
                <Ic className="w-3.5 h-3.5 text-content-muted" />
                <span className="text-xs text-content-muted font-medium">{label}</span>
              </div>
              <p className="font-bold text-sm text-content-primary truncate">{val}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Dataset Stats */}
      {stats?.exists && (
        <Card className="!p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center shadow-md">
              <Database className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-content-primary">Active Dataset</h3>
              <p className="text-xs text-content-muted">crop_data.csv</p>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-5">
            {[
              { label: 'Total Records', val: fmt(stats.total_records), color: 'text-blue-600' },
              { label: 'Crop Classes',  val: fmt(stats.total_classes),  color: 'text-emerald-600' },
              { label: 'File Size',     val: fmtSize(stats.size_kb),    color: 'text-purple-600' },
              { label: 'Last Updated',  val: fmtDate(stats.upload_date), color: 'text-amber-600' },
            ].map(({ label, val, color }) => (
              <div key={label} className="metric-card text-center">
                <p className={`text-xl font-extrabold ${color}`}>{val}</p>
                <p className="text-xs text-content-muted mt-1">{label}</p>
              </div>
            ))}
          </div>
          {stats.class_list?.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-content-secondary mb-2">Crop Classes:</p>
              <div className="flex flex-wrap gap-1.5">
                {stats.class_list.map((c) => (
                  <span key={c} className="badge badge-info capitalize">{c}</span>
                ))}
              </div>
            </div>
          )}
        </Card>
      )}

      {/* Upload */}
      <Card className="!p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-md">
            <Upload className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-content-primary">
              {stats?.exists ? 'Replace Dataset' : 'Upload Dataset'}
            </h3>
            <p className="text-xs text-content-muted">Old dataset will be auto-backed up before replacement</p>
          </div>
        </div>

        <CsvUploader onUpload={handleUpload} uploading={uploading} />

        {uploadResult && (
          <div className={`mt-4 rounded-lg px-4 py-3 flex items-start gap-3 text-sm ${
            uploadResult.ok
              ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
              : 'bg-red-50 border border-red-200 text-red-800'
          }`}>
            {uploadResult.ok
              ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              : <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
            }
            <div>
              {uploadResult.ok ? (
                <>
                  <p className="font-semibold">Upload successful</p>
                  <p className="text-xs mt-0.5">{fmt(uploadResult.rows)} records imported.
                    {uploadResult.backup && ` Backup saved as ${uploadResult.backup}.`}
                  </p>
                </>
              ) : (
                <>
                  <p className="font-semibold">Upload failed</p>
                  <p className="text-xs mt-0.5">{uploadResult.message}</p>
                </>
              )}
            </div>
          </div>
        )}

        {/* Column requirements reminder */}
        <div className="mt-4 rounded-lg bg-blue-50 border border-blue-100 px-4 py-3">
          <div className="flex items-center gap-2 mb-2">
            <Info className="w-3.5 h-3.5 text-blue-500" />
            <span className="text-xs font-semibold text-blue-700">Required CSV Columns</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {REQUIRED_COLS.map((col) => (
              <code key={col} className="text-[11px] bg-white border border-blue-200 text-blue-700 rounded px-1.5 py-0.5 font-mono">{col}</code>
            ))}
          </div>
        </div>

        {/* Recent backups */}
        {stats?.recent_backups?.length > 0 && (
          <div className="mt-4">
            <p className="text-xs font-semibold text-content-secondary mb-2">Recent Backups:</p>
            <div className="space-y-1">
              {stats.recent_backups.map((b) => (
                <div key={b} className="flex items-center gap-2 text-xs text-content-muted">
                  <HardDrive className="w-3 h-3" />
                  <span className="font-mono">{b}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}

// ─── Preview Tab ───────────────────────────────────────────────────────────────
function PreviewTab({ toast }) {
  const [data, setData]         = useState(null);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [page, setPage]         = useState(1);
  const [sortCol, setSortCol]   = useState('');
  const [sortDir, setSortDir]   = useState('asc');
  const [deleting, setDeleting] = useState(null);
  const [debouncedSearch, setDebouncedSearch] = useState('');

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => { setDebouncedSearch(search); setPage(1); }, 400);
    return () => clearTimeout(t);
  }, [search]);

  const fetchPreview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/dataset/preview', {
        params: { page, per_page: 50, search: debouncedSearch, sort: sortCol, dir: sortDir },
      });
      setData(res.data);
    } catch {
      toast.error('Failed to load dataset preview.');
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, sortCol, sortDir]);

  useEffect(() => { fetchPreview(); }, [fetchPreview]);

  const handleSort = (col) => {
    if (sortCol === col) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortCol(col); setSortDir('asc'); }
    setPage(1);
  };

  const handleDelete = async (rowIndex) => {
    if (!confirm(`Delete row ${rowIndex}?`)) return;
    setDeleting(rowIndex);
    try {
      const res = await api.delete(`/dataset/row/${rowIndex}`);
      toast.success(`Row deleted. ${fmt(res.data.total_records)} records remain.`);
      fetchPreview();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete row.');
    } finally {
      setDeleting(null);
    }
  };

  const SortIcon = ({ col }) => {
    if (sortCol !== col) return <ArrowUpDown className="w-3 h-3 opacity-40" />;
    return sortDir === 'asc' ? <ArrowUp className="w-3 h-3 text-blue-500" /> : <ArrowDown className="w-3 h-3 text-blue-500" />;
  };

  const totalPages = data ? Math.ceil(data.total / 50) : 1;

  return (
    <div className="space-y-4">
      <Card className="!p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-content-muted" />
          <input
            type="search"
            placeholder="Search by crop label…"
            className="sf-input pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </Card>

      {loading ? (
        <Card className="text-center py-12">
          <Loader2 className="w-8 h-8 text-blue-500 animate-spin mx-auto" />
          <p className="text-sm text-content-muted mt-3">Loading dataset…</p>
        </Card>
      ) : !data?.success ? (
        <Card className="text-center py-12">
          <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto mb-3" />
          <p className="text-sm font-medium text-content-primary">No dataset found</p>
          <p className="text-xs text-content-muted mt-1">Upload a CSV in the Overview tab to get started.</p>
        </Card>
      ) : (
        <>
          <div className="flex items-center justify-between px-1">
            <p className="text-xs text-content-muted">
              {fmt(data.total)} records total
              {debouncedSearch && ` · filtered by "${debouncedSearch}"`}
            </p>
            <p className="text-xs text-content-muted">Page {page} of {totalPages}</p>
          </div>

          <Card padding={false} className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="sf-table">
                <thead>
                  <tr>
                    <th className="px-4 py-3.5 text-xs font-semibold text-content-secondary uppercase">#</th>
                    {data.columns.map((col) => (
                      <th key={col} onClick={() => handleSort(col)} className="cursor-pointer select-none whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          {col}
                          <SortIcon col={col} />
                        </div>
                      </th>
                    ))}
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {data.rows.map((row, idx) => {
                    const rowIndex = (page - 1) * 50 + idx;
                    return (
                      <tr key={idx}>
                        <td className="text-content-muted text-xs">{rowIndex}</td>
                        {data.columns.map((col) => (
                          <td key={col} className={col === 'label' ? 'font-semibold capitalize' : 'font-mono text-xs'}>
                            {row[col] != null ? (typeof row[col] === 'number' ? Number(row[col]).toFixed(2) : String(row[col])) : '—'}
                          </td>
                        ))}
                        <td>
                          <button
                            onClick={() => handleDelete(rowIndex)}
                            disabled={deleting === rowIndex}
                            className="btn-danger"
                            title="Delete row"
                          >
                            {deleting === rowIndex ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="btn-secondary !px-3 !py-2"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: Math.min(7, totalPages) }, (_, i) => {
                let pg;
                if (totalPages <= 7) pg = i + 1;
                else if (page <= 4) pg = i + 1;
                else if (page >= totalPages - 3) pg = totalPages - 6 + i;
                else pg = page - 3 + i;
                return (
                  <button
                    key={pg}
                    onClick={() => setPage(pg)}
                    className={`w-8 h-8 rounded-lg text-xs font-medium transition-colors ${
                      page === pg ? 'bg-blue-500 text-white shadow-sm' : 'btn-secondary !p-0'
                    }`}
                  >
                    {pg}
                  </button>
                );
              })}
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="btn-secondary !px-3 !py-2"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ─── Retrain Tab ───────────────────────────────────────────────────────────────
function RetrainTab({ toast }) {
  const [status, setStatus]     = useState(null);
  const [starting, setStarting] = useState(false);
  const logRef = useRef(null);
  const pollRef = useRef(null);

  const fetchStatus = useCallback(async () => {
    try {
      const res = await api.get('/dataset/retrain/status');
      setStatus(res.data);
      return res.data;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    fetchStatus();
    return () => clearInterval(pollRef.current);
  }, [fetchStatus]);

  // Auto-scroll logs
  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [status?.logs]);

  const startPolling = () => {
    clearInterval(pollRef.current);
    pollRef.current = setInterval(async () => {
      const s = await fetchStatus();
      if (s && (s.status === 'done' || s.status === 'error')) {
        clearInterval(pollRef.current);
        if (s.status === 'done') toast.success(`Training complete! Accuracy: ${s.accuracy}%`);
        else toast.error('Training failed. Check logs below.');
      }
    }, 1500);
  };

  const handleRetrain = async () => {
    setStarting(true);
    try {
      const res = await api.post('/dataset/retrain');
      if (res.data.success) {
        toast.info('Training started…');
        startPolling();
        fetchStatus();
      } else {
        toast.error(res.data.message || 'Could not start training.');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to start training.');
    } finally {
      setStarting(false);
    }
  };

  const isRunning = status?.status === 'running';

  return (
    <div className="space-y-6">
      {/* Action card */}
      <Card className="!p-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-md shrink-0">
              <RefreshCw className={`w-6 h-6 text-white ${isRunning ? 'animate-spin' : ''}`} />
            </div>
            <div>
              <h3 className="font-bold text-content-primary text-lg">Retrain Model</h3>
              <p className="text-sm text-content-secondary mt-0.5">
                Uses the current active dataset (crop_data.csv) to retrain the Random Forest + K-Means models.
              </p>
            </div>
          </div>
          <div className="sm:ml-auto shrink-0">
            <button
              onClick={handleRetrain}
              disabled={starting || isRunning}
              className="btn-primary gap-2"
            >
              {starting || isRunning ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> {isRunning ? 'Training…' : 'Starting…'}</>
              ) : (
                <><RefreshCw className="w-4 h-4" /> Retrain Model</>
              )}
            </button>
          </div>
        </div>

        {/* Status row */}
        {status && (
          <div className="mt-5 pt-5 border-t border-slate-100 flex flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <StatusDot status={status.status} />
              <span className="text-xs font-semibold capitalize text-content-primary">{status.status || 'idle'}</span>
            </div>
            {status.accuracy != null && (
              <div className="flex items-center gap-1.5 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
                <BarChart2 className="w-3.5 h-3.5" />
                <span className="font-bold">{status.accuracy}%</span> accuracy
              </div>
            )}
            {status.started_at && (
              <span className="text-xs text-content-muted">Started: {fmtDate(status.started_at)}</span>
            )}
            {status.finished_at && (
              <span className="text-xs text-content-muted">Finished: {fmtDate(status.finished_at)}</span>
            )}
          </div>
        )}
      </Card>

      {/* Training notes */}
      <div className="rounded-xl bg-blue-50 border border-blue-100 p-4 text-sm text-blue-800">
        <div className="flex items-start gap-2.5">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-blue-500" />
          <div>
            <p className="font-semibold mb-1">What happens during retraining:</p>
            <ol className="list-decimal list-inside space-y-0.5 text-xs text-blue-700">
              <li>Loads the active dataset from <code className="font-mono bg-blue-100 px-1 rounded">ml-service/datasets/crop_data.csv</code></li>
              <li>Renames columns to internal names (N→nitrogen, temperature→suhu, etc.)</li>
              <li>Scales features with StandardScaler</li>
              <li>Trains RandomForestClassifier (100 estimators)</li>
              <li>Trains KMeans (3 clusters)</li>
              <li>Saves models to <code className="font-mono bg-blue-100 px-1 rounded">saved_models/</code> — immediately available for predictions</li>
            </ol>
          </div>
        </div>
      </div>

      {/* Log terminal */}
      <Card padding={false} className="overflow-hidden">
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-slate-100 bg-slate-50/60">
          <Terminal className="w-4 h-4 text-content-muted" />
          <span className="text-xs font-semibold text-content-secondary">Training Logs</span>
          {isRunning && (
            <span className="ml-auto flex items-center gap-1.5 text-xs text-amber-600">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
              Live
            </span>
          )}
        </div>
        <div
          ref={logRef}
          className="h-72 overflow-y-auto bg-slate-900 p-4 font-mono text-xs leading-relaxed"
        >
          {(!status?.logs || status.logs.length === 0) ? (
            <p className="text-slate-500 italic">No logs yet. Click "Retrain Model" to begin.</p>
          ) : (
            status.logs.map((line, i) => {
              const isSuccess = line.includes('✅') || line.includes('Accuracy') || line.includes('successfully');
              const isError   = line.includes('❌') || line.includes('failed') || line.includes('Error');
              const isInfo    = line.includes('Loading') || line.includes('Saving') || line.includes('Training');
              return (
                <div key={i} className={`${isSuccess ? 'text-emerald-400' : isError ? 'text-red-400' : isInfo ? 'text-blue-300' : 'text-slate-300'}`}>
                  {line}
                </div>
              );
            })
          )}
        </div>
      </Card>
    </div>
  );
}

// ─── Crop Images Tab ───────────────────────────────────────────────────────────
function CropImagesTab({ toast }) {
  const [crops, setCrops]         = useState([]);
  const [loading, setLoading]     = useState(true);
  const [uploading, setUploading] = useState(null);
  const [modal, setModal]         = useState(null); // { crop, file, preview }
  const fileInputRef = useRef({});

  const fetchCrops = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/dataset/crops/images');
      setCrops(res.data.crops || []);
    } catch {
      toast.error('Failed to load crop images.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchCrops(); }, [fetchCrops]);

  const handleFileSelect = (crop, file) => {
    if (!file) return;
    const previewUrl = URL.createObjectURL(file);
    setModal({ crop, file, preview: previewUrl });
  };

  const handleConfirmUpload = async () => {
    if (!modal) return;
    setUploading(modal.crop);
    const fd = new FormData();
    fd.append('file', modal.file);
    fd.append('crop', modal.crop);
    try {
      await api.post('/dataset/crops/image', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success(`Image for "${modal.crop}" uploaded.`);
      setModal(null);
      fetchCrops();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed.');
    } finally {
      setUploading(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
      </div>
    );
  }

  if (crops.length === 0) {
    return (
      <Card className="text-center py-12">
        <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto mb-3" />
        <p className="text-sm font-medium text-content-primary">No crop classes found</p>
        <p className="text-xs text-content-muted mt-1">Upload a dataset first to see crop classes here.</p>
      </Card>
    );
  }

  return (
    <>
      <div className="mb-4">
        <p className="text-sm text-content-secondary">
          Assign an image to each crop label. Images are stored in the ML service and referenced by crop name.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {crops.map(({ crop, image_file, has_image }) => (
          <div key={crop} className="sf-card !p-0 overflow-hidden group">
            {/* Image area */}
            <div className="relative h-32 bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center overflow-hidden">
              {has_image ? (
                <img
                  src={`${ML_URL}/crops/image/${image_file}`}
                  alt={crop}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                />
              ) : null}
              <div
                className={`absolute inset-0 flex flex-col items-center justify-center gap-1 text-slate-400 ${has_image ? 'hidden' : 'flex'}`}
                style={{ display: has_image ? 'none' : 'flex' }}
              >
                <Image className="w-8 h-8 opacity-40" />
                <span className="text-[10px] opacity-60">No image</span>
              </div>
              {/* Upload overlay */}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors duration-200 flex items-center justify-center opacity-0 group-hover:opacity-100">
                <button
                  onClick={() => fileInputRef.current[crop]?.click()}
                  disabled={uploading === crop}
                  className="bg-white/90 hover:bg-white text-slate-800 text-xs font-semibold px-3 py-1.5 rounded-lg shadow transition-all duration-150 flex items-center gap-1.5"
                >
                  {uploading === crop ? <Loader2 className="w-3 h-3 animate-spin" /> : <Upload className="w-3 h-3" />}
                  {has_image ? 'Replace' : 'Upload'}
                </button>
              </div>
            </div>

            <div className="p-3">
              <p className="text-sm font-semibold text-content-primary capitalize truncate">{crop}</p>
              <p className="text-[10px] text-content-muted mt-0.5 truncate">{image_file || 'No image assigned'}</p>
            </div>

            <input
              ref={(el) => fileInputRef.current[crop] = el}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFileSelect(crop, e.target.files[0])}
            />
          </div>
        ))}
      </div>

      {/* Upload confirm modal */}
      {modal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          onClick={(e) => { if (e.target === e.currentTarget) setModal(null); }}
        >
          <Card className="w-full max-w-sm !p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-content-primary">Confirm Upload</h3>
              <button onClick={() => setModal(null)} className="btn-ghost !p-1.5 !w-auto !h-auto">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="rounded-lg overflow-hidden mb-4 h-40 bg-slate-100">
              <img src={modal.preview} alt="preview" className="w-full h-full object-cover" />
            </div>
            <p className="text-sm text-content-secondary mb-5">
              Set this image as the photo for <strong className="text-content-primary capitalize">{modal.crop}</strong>?
            </p>
            <div className="flex gap-3">
              <button onClick={() => setModal(null)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={handleConfirmUpload} disabled={!!uploading} className="btn-primary flex-[2]">
                {uploading ? <><Loader2 className="w-4 h-4 animate-spin" /> Uploading…</> : 'Confirm Upload'}
              </button>
            </div>
          </Card>
        </div>
      )}
    </>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────
export default function DatasetManagementPage({ toast }) {
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <div>
      <PageHeader
        title="Dataset Management"
        description="Upload datasets, preview records, retrain the crop prediction model, and manage crop images."
        breadcrumbs={[
          { label: 'Beranda', to: '/dashboard' },
          { label: 'Dataset' },
        ]}
      />

      {/* Tabs */}
      <div className="flex items-center gap-1 mb-6 bg-white/70 backdrop-blur-sm border border-slate-200/80 rounded-xl p-1 shadow-sm overflow-x-auto">
        {TABS.map(({ id, label, Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all duration-200 ${
              activeTab === id
                ? 'bg-white text-blue-600 shadow-sm border border-slate-200/80'
                : 'text-content-secondary hover:text-content-primary hover:bg-white/50'
            }`}
          >
            <Icon className={`w-4 h-4 ${activeTab === id ? 'text-blue-500' : ''}`} />
            {label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="animate-fade-up">
        {activeTab === 'overview' && <OverviewTab toast={toast} />}
        {activeTab === 'preview'  && <PreviewTab  toast={toast} />}
        {activeTab === 'retrain'  && <RetrainTab  toast={toast} />}
        {activeTab === 'images'   && <CropImagesTab toast={toast} />}
      </div>
    </div>
  );
}
