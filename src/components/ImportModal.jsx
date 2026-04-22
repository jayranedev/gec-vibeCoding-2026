import { useState, useRef, useCallback } from 'react';
import { Upload, FileSpreadsheet, Download, ArrowRight, Check, AlertCircle, X, Minimize2, Maximize2 } from 'lucide-react';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { useLeads } from '../context/LeadContext';
import { SOURCES } from '../data/constants';

const DB_FIELDS = ['name', 'email', 'phone', 'source', 'service', 'notes'];

const SAMPLE_CSV = `name,email,phone,source,service
Rahul Sharma,rahul@example.com,9876543210,Instagram,Web Development
Priya Mehta,priya@example.com,9876543211,Google Ads,SEO
Amit Verma,amit@example.com,9876543212,Website,App Development
Sneha Jain,sneha@example.com,9876543213,Referral,Branding
Vikram Singh,vikram@example.com,9876543214,LinkedIn,Social Media Marketing`;

export default function ImportModal({ onClose }) {
  const { importLeads, showToast, leads } = useLeads();
  const fileInputRef = useRef(null);

  const [step, setStep] = useState(1);
  const [file, setFile] = useState(null);
  const [rawData, setRawData] = useState([]);
  const [headers, setHeaders] = useState([]);
  const [mapping, setMapping] = useState({});
  const [dragOver, setDragOver] = useState(false);
  const [importResult, setImportResult] = useState(null);
  const [minimized, setMinimized] = useState(false);

  const parseFile = useCallback((f) => {
    setFile(f);
    const ext = f.name.split('.').pop().toLowerCase();

    if (ext === 'csv') {
      Papa.parse(f, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          if (results.data.length > 0) {
            setHeaders(Object.keys(results.data[0]));
            setRawData(results.data);
            autoMap(Object.keys(results.data[0]));
            setStep(2);
          }
        },
        error: () => showToast('Failed to parse CSV', 'error'),
      });
    } else if (ext === 'xlsx' || ext === 'xls') {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target.result);
          const workbook = XLSX.read(data, { type: 'array' });
          const sheet = workbook.Sheets[workbook.SheetNames[0]];
          const json = XLSX.utils.sheet_to_json(sheet);
          if (json.length > 0) {
            setHeaders(Object.keys(json[0]));
            setRawData(json);
            autoMap(Object.keys(json[0]));
            setStep(2);
          }
        } catch {
          showToast('Failed to parse Excel', 'error');
        }
      };
      reader.readAsArrayBuffer(f);
    } else {
      showToast('Use .csv or .xlsx files', 'error');
    }
  }, [showToast]);

  const autoMap = (cols) => {
    const m = {};
    cols.forEach(col => {
      const lower = col.toLowerCase().replace(/[^a-z]/g, '');
      if (lower.includes('name') || lower.includes('fullname')) m[col] = 'name';
      else if (lower.includes('email') || lower.includes('mail')) m[col] = 'email';
      else if (lower.includes('phone') || lower.includes('mobile') || lower.includes('tel')) m[col] = 'phone';
      else if (lower.includes('source') || lower.includes('channel')) m[col] = 'source';
      else if (lower.includes('service') || lower.includes('interest') || lower.includes('product')) m[col] = 'service';
      else if (lower.includes('note') || lower.includes('comment')) m[col] = 'notes';
    });
    setMapping(m);
  };

  const handleImport = () => {
    const existingEmails = new Set(leads.map(l => l.email.toLowerCase()));
    const imported = [];
    const duplicates = [];
    const invalid = [];

    rawData.forEach((row, i) => {
      const mapped = {};
      Object.entries(mapping).forEach(([srcCol, dbField]) => {
        if (dbField && row[srcCol]) mapped[dbField] = String(row[srcCol]).trim();
      });

      if (!mapped.name || !mapped.email) {
        invalid.push({ row: i + 1, reason: 'Missing name or email' });
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mapped.email)) {
        invalid.push({ row: i + 1, reason: `Invalid email` });
        return;
      }
      if (existingEmails.has(mapped.email.toLowerCase())) {
        duplicates.push({ row: i + 1, email: mapped.email });
        return;
      }

      existingEmails.add(mapped.email.toLowerCase());
      imported.push(mapped);
    });

    if (imported.length > 0) importLeads(imported);

    setImportResult({
      total: rawData.length,
      imported: imported.length,
      duplicates: duplicates.length,
      invalid: invalid.length,
    });
    setStep(3);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) parseFile(f);
  };

  const handleDownloadSample = () => {
    const blob = new Blob([SAMPLE_CSV], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sample_leads.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const reset = () => {
    setStep(1);
    setFile(null);
    setRawData([]);
    setHeaders([]);
    setMapping({});
    setImportResult(null);
  };

  // Floating panel style (Google Drive-like)
  return (
    <div style={{
      position: 'fixed',
      bottom: 24,
      right: 24,
      zIndex: 150,
      width: minimized ? 320 : 480,
      background: 'var(--bg-elev)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--r-xl)',
      boxShadow: 'var(--shadow-lg)',
      overflow: 'hidden',
      animation: 'fadeUp 0.25s ease both',
      display: 'flex',
      flexDirection: 'column',
      maxHeight: minimized ? 'auto' : 'calc(100vh - 80px)',
    }}>
      {/* Header — always visible */}
      <div style={{
        padding: '12px 16px',
        borderBottom: minimized ? 'none' : '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: 'var(--surface-2)',
        cursor: 'pointer',
      }}
        onClick={() => minimized && setMinimized(false)}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Upload size={14} style={{ color: 'var(--accent)' }} />
          <span style={{ fontWeight: 600, fontSize: 13 }}>
            {step === 1 && 'Import Leads'}
            {step === 2 && `${rawData.length} rows ready`}
            {step === 3 && 'Import Complete'}
          </span>
          {step === 2 && file && (
            <span style={{
              fontSize: 11,
              color: 'var(--text-dim)',
              fontFamily: 'var(--font-mono)',
            }}>
              {file.name}
            </span>
          )}
        </div>
        <div style={{ display: 'flex', gap: 4 }}>
          <button className="icon-btn" onClick={(e) => { e.stopPropagation(); setMinimized(!minimized); }} title={minimized ? 'Expand' : 'Minimize'}>
            {minimized ? <Maximize2 size={13} /> : <Minimize2 size={13} />}
          </button>
          <button className="icon-btn" onClick={(e) => { e.stopPropagation(); onClose(); }} title="Close">
            <X size={13} />
          </button>
        </div>
      </div>

      {/* Body — hidden when minimized */}
      {!minimized && (
        <div style={{ overflow: 'auto', flex: 1 }}>
          {/* Step 1: Upload */}
          {step === 1 && (
            <div style={{ padding: 16 }}>
              <div
                className={`dropzone ${dragOver ? 'drag-over' : ''}`}
                style={{ padding: '36px 20px' }}
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="dropzone-icon" style={{ width: 40, height: 40 }}>
                  <Upload size={18} />
                </div>
                <h3 style={{ fontSize: 14 }}>Drop your file here</h3>
                <p style={{ fontSize: 12 }}>CSV or Excel · Drag & drop or click</p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.xlsx,.xls"
                style={{ display: 'none' }}
                onChange={e => { if (e.target.files[0]) parseFile(e.target.files[0]); }}
              />
              <div style={{ display: 'flex', justifyContent: 'center', marginTop: 12 }}>
                <button className="btn btn-ghost btn-sm" onClick={handleDownloadSample}>
                  <Download size={12} />
                  Download sample CSV
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Map + Preview */}
          {step === 2 && (
            <div style={{ padding: 0 }}>
              {/* File chip */}
              <div className="file-chip" style={{ margin: '12px 16px', marginBottom: 0 }}>
                <div className="file-chip-icon">
                  {file?.name.endsWith('.csv') ? 'CSV' : 'XLS'}
                </div>
                <div className="file-chip-info">
                  <div className="file-chip-name">{file?.name}</div>
                  <div className="file-chip-meta">{rawData.length} rows · {headers.length} cols</div>
                </div>
                <button className="icon-btn" onClick={reset}><X size={12} /></button>
              </div>

              {/* Mapping */}
              <div style={{ padding: '12px 16px 8px' }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)', marginBottom: 8 }}>Column Mapping</div>
                {headers.map(header => (
                  <div key={header} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    marginBottom: 6,
                  }}>
                    <span style={{
                      flex: 1,
                      fontFamily: 'var(--font-mono)',
                      fontSize: 11,
                      color: 'var(--text-2)',
                      padding: '4px 8px',
                      background: 'var(--surface-2)',
                      border: '1px solid var(--border)',
                      borderRadius: 'var(--r-sm)',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}>
                      {header}
                    </span>
                    <ArrowRight size={12} style={{ color: 'var(--text-dim)', flexShrink: 0 }} />
                    <select
                      className="form-select"
                      style={{ flex: 1, fontSize: 11, padding: '4px 8px' }}
                      value={mapping[header] || ''}
                      onChange={e => setMapping(prev => ({ ...prev, [header]: e.target.value }))}
                    >
                      <option value="">Skip</option>
                      {DB_FIELDS.map(f => (
                        <option key={f} value={f}>{f}</option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>

              {/* Preview */}
              <div style={{ padding: '0 16px 8px' }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)', marginBottom: 8 }}>
                  Preview ({Math.min(rawData.length, 3)} rows)
                </div>
                <div style={{ overflow: 'auto', borderRadius: 'var(--r-md)', border: '1px solid var(--border)' }}>
                  <table className="data-table" style={{ fontSize: 11 }}>
                    <thead>
                      <tr>
                        {headers.filter(h => mapping[h]).map(h => (
                          <th key={h} style={{ padding: '6px 8px', fontSize: 10 }}>
                            {mapping[h]}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {rawData.slice(0, 3).map((row, i) => (
                        <tr key={i}>
                          {headers.filter(h => mapping[h]).map(h => (
                            <td key={h} style={{ padding: '6px 8px', fontSize: 11, color: 'var(--text-2)' }}>
                              {row[h] || '—'}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Actions */}
              <div style={{
                padding: '10px 16px',
                borderTop: '1px solid var(--border)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                background: 'var(--surface-2)',
              }}>
                <button className="btn btn-ghost btn-sm" onClick={reset}>Back</button>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {(!mapping.name || !mapping.email) && (
                    <span style={{ fontSize: 11, color: 'var(--danger)', display: 'flex', alignItems: 'center', gap: 3 }}>
                      <AlertCircle size={11} /> Map name & email
                    </span>
                  )}
                  <button
                    className="btn btn-primary btn-sm"
                    disabled={!mapping.name || !mapping.email}
                    onClick={handleImport}
                    style={{ opacity: (!mapping.name || !mapping.email) ? 0.5 : 1 }}
                  >
                    Import {rawData.length}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Result */}
          {step === 3 && importResult && (
            <div style={{ padding: 24, textAlign: 'center' }}>
              <div style={{
                width: 48, height: 48,
                borderRadius: '50%',
                background: importResult.imported > 0 ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 12px',
                color: importResult.imported > 0 ? 'var(--success)' : 'var(--danger)',
              }}>
                {importResult.imported > 0 ? <Check size={20} /> : <AlertCircle size={20} />}
              </div>

              <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>
                {importResult.imported > 0 ? 'Import Complete!' : 'Import Failed'}
              </div>

              <div style={{ display: 'flex', justifyContent: 'center', gap: 20, marginBottom: 20 }}>
                <div>
                  <div className="mono" style={{ fontSize: 22, fontWeight: 600, color: 'var(--success)' }}>
                    {importResult.imported}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Imported</div>
                </div>
                <div>
                  <div className="mono" style={{ fontSize: 22, fontWeight: 600, color: 'var(--warn)' }}>
                    {importResult.duplicates}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Duplicates</div>
                </div>
                <div>
                  <div className="mono" style={{ fontSize: 22, fontWeight: 600, color: 'var(--danger)' }}>
                    {importResult.invalid}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Invalid</div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                <button className="btn btn-ghost btn-sm" onClick={reset}>Import More</button>
                <button className="btn btn-primary btn-sm" onClick={onClose}>Done</button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
