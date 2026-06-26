import React, { useState, useCallback, useEffect } from 'react';
import { useKeyboard } from '../../hooks/KeyboardContext';
import { api } from '../../lib/api';

interface ImportWizardScreenProps {
  onClose: () => void;
}

type WizardStep = 'source' | 'file' | 'preview' | 'progress' | 'done';

interface PreviewRow {
  values: string[];
  isValid: boolean;
  errors: string[];
}

interface ImportResult {
  imported: number;
  skipped: number;
  total: number;
  errors: string[];
}

const SOURCES = [
  { id: 'marg-csv', label: 'Marg ERP CSV', desc: 'Party/Item/Stock/Bills exported as CSV from Marg' },
  { id: 'marg-dfr', label: 'Marg ERP DFR', desc: 'Binary format from Marg (auto-detects CSV fallback)' },
  { id: 'micro-dbf', label: 'Micro ERP DBF', desc: 'dBase III/IV files from Micro ERP' },
] as const;

const DATA_TYPES = [
  { id: 'party-master', label: 'Party Master', desc: 'Customers, Suppliers, Debtors, Creditors' },
  { id: 'item-master', label: 'Item Master', desc: 'Products, Medicines, Formulations' },
  { id: 'stock', label: 'Stock / Batches', desc: 'Batch-wise stock with expiry dates' },
  { id: 'pending-bills', label: 'Pending Bills', desc: 'Outstanding sale/purchase invoices' },
] as const;

export const ImportWizardScreen: React.FC<ImportWizardScreenProps> = ({ onClose }) => {
  const keyboard = useKeyboard();
  const [step, setStep] = useState<WizardStep>('source');
  const [source, setSource] = useState<string>('');
  const [dataType, setDataType] = useState<string>('');
  const [filePath, setFilePath] = useState<string>('');
  const [preview, setPreview] = useState<{ rows: PreviewRow[]; totalRows: number; headers: string[] } | null>(null);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unregisters: (() => void)[] = [];

    unregisters.push(
      keyboard.registerHotkey({
        key: 'Escape',
        scope: 'data-import',
        action: () => {
          if (step === 'source') onClose();
          else if (step === 'file') setStep('source');
          else if (step === 'preview') setStep('file');
          else if (step === 'done') onClose();
        },
        description: 'Go Back / Close',
      }),
      keyboard.registerHotkey({
        key: 'Enter',
        scope: 'data-import',
        action: () => {
          if (step === 'preview' && preview && preview.rows.length > 0) {
            handleImport();
          } else if (step === 'done') {
            onClose();
          }
        },
        description: step === 'preview' ? 'Confirm Import' : 'Close',
      })
    );

    keyboard.pushScope('data-import');

    return () => {
      unregisters.forEach((u) => u());
      keyboard.popScope();
    };
  }, [step, preview]);

  const loadPreview = useCallback(async (path: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.imports.preview(source, dataType, path);
      setPreview(data);
    } catch (err) {
      setError(`Preview failed: ${err}`);
    } finally {
      setLoading(false);
    }
  }, [source, dataType]);

  const handleImport = useCallback(async () => {
    setStep('progress');
    setLoading(true);
    setError(null);
    try {
      const data = await api.imports.execute(source, dataType, filePath);
      setResult(data);
      setStep('done');
    } catch (err) {
      setError(`Import failed: ${err}`);
    } finally {
      setLoading(false);
    }
  }, [source, dataType, filePath]);

  const renderStep = () => {
    switch (step) {
      case 'source':
        return (
          <div style={{ padding: 16 }}>
            <div className="marg-title-bar" style={{ marginBottom: 12 }}>
              <span className="marg-title-bar-text">Step 1: Select Data Source</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {SOURCES.map((s) => (
                <button
                  key={s.id}
                  className="marg-btn"
                  onClick={() => { setSource(s.id); setStep('file'); }}
                  style={{
                    textAlign: 'left',
                    padding: '12px 16px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 4,
                  }}
                >
                  <span style={{ fontWeight: 'bold' }}>{s.label}</span>
                  <span style={{ fontSize: 'var(--marg-font-size-xs)', color: 'var(--marg-text-muted)' }}>{s.desc}</span>
                </button>
              ))}
            </div>
          </div>
        );

      case 'file':
        return (
          <div style={{ padding: 16 }}>
            <div className="marg-title-bar" style={{ marginBottom: 12 }}>
              <span className="marg-title-bar-text">Step 2: Select Data Type & File</span>
            </div>
            <div className="marg-input-group" style={{ marginBottom: 12 }}>
              <label className="marg-label">Data Type</label>
              <select
                className="marg-select"
                value={dataType}
                onChange={(e) => setDataType(e.target.value)}
              >
                <option value="">-- Select --</option>
                {DATA_TYPES.map((dt) => (
                  <option key={dt.id} value={dt.id}>{dt.label} — {dt.desc}</option>
                ))}
              </select>
            </div>
            <div className="marg-input-group" style={{ marginBottom: 12 }}>
              <label className="marg-label">File Path</label>
              <input
                type="text"
                className="marg-input"
                value={filePath}
                onChange={(e) => setFilePath(e.target.value)}
                placeholder="C:\path\to\export.csv"
                style={{ width: '100%' }}
              />
              <div style={{ fontSize: 'var(--marg-font-size-xs)', color: 'var(--marg-text-muted)', marginTop: 4 }}>
                Enter full path to the exported file
              </div>
            </div>
            <button
              className="marg-btn marg-btn-primary"
              onClick={() => {
                if (filePath && dataType) {
                  setStep('preview');
                  loadPreview(filePath);
                }
              }}
              disabled={!dataType || !filePath}
              style={{ width: '100%' }}
            >
              Load Preview
            </button>
          </div>
        );

      case 'preview':
        return (
          <div style={{ padding: 16, flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div className="marg-title-bar" style={{ marginBottom: 12 }}>
              <span className="marg-title-bar-text">Step 3: Preview Data (first 10 rows)</span>
            </div>
            {loading && <div style={{ padding: 20, textAlign: 'center' }}>Loading preview...</div>}
            {error && <div style={{ padding: 12, color: 'var(--marg-red-label)' }}>{error}</div>}
            {preview && (
              <>
                <div style={{ marginBottom: 8, fontSize: 'var(--marg-font-size-xs)', color: 'var(--marg-text-muted)' }}>
                  File: {filePath} | Total rows: {preview.totalRows}
                </div>
                <div style={{ flex: 1, overflow: 'auto', border: '1px solid var(--marg-border)' }}>
                  <table className="marg-grid" style={{ width: '100%' }}>
                    <thead>
                      <tr>
                        <th style={{ width: 30 }}>#</th>
                        {preview.headers.map((h, i) => (
                          <th key={i}>{h}</th>
                        ))}
                        <th style={{ width: 60 }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {preview.rows.map((row, ri) => (
                        <tr key={ri} style={{ background: row.isValid ? undefined : '#fff0f0' }}>
                          <td>{ri + 1}</td>
                          {row.values.map((v, ci) => (
                            <td key={ci}>{v}</td>
                          ))}
                          <td style={{ color: row.isValid ? 'var(--marg-green-dark)' : 'var(--marg-red-label)', fontWeight: 'bold' }}>
                            {row.isValid ? 'OK' : 'ERR'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                  <button className="marg-btn marg-btn-primary" onClick={handleImport} style={{ flex: 1 }}>
                    Import {preview.totalRows} Rows
                  </button>
                  <button className="marg-btn" onClick={() => setStep('file')}>Back</button>
                </div>
              </>
            )}
          </div>
        );

      case 'progress':
        return (
          <div style={{ padding: 40, textAlign: 'center' }}>
            <div style={{ fontSize: 'var(--marg-font-size-lg)', fontWeight: 'bold', marginBottom: 16 }}>
              Importing Data...
            </div>
            <div className="marg-progress-bar" style={{ height: 24, marginBottom: 16 }}>
              <div className="marg-progress-fill" style={{ width: '50%' }} />
            </div>
            <div style={{ color: 'var(--marg-text-muted)' }}>Please wait while data is being imported.</div>
          </div>
        );

      case 'done':
        return (
          <div style={{ padding: 16 }}>
            <div className="marg-title-bar" style={{ marginBottom: 12 }}>
              <span className="marg-title-bar-text">Import Complete</span>
            </div>
            {result && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', gap: 16, fontSize: 'var(--marg-font-size-sm)' }}>
                  <div style={{ padding: '12px 20px', border: '1px solid var(--marg-border)', textAlign: 'center', flex: 1 }}>
                    <div style={{ fontSize: 24, fontWeight: 'bold', color: 'var(--marg-green-dark)' }}>{result.imported}</div>
                    <div style={{ color: 'var(--marg-text-muted)' }}>Imported</div>
                  </div>
                  <div style={{ padding: '12px 20px', border: '1px solid var(--marg-border)', textAlign: 'center', flex: 1 }}>
                    <div style={{ fontSize: 24, fontWeight: 'bold', color: 'var(--marg-orange-label)' }}>{result.skipped}</div>
                    <div style={{ color: 'var(--marg-text-muted)' }}>Skipped</div>
                  </div>
                  <div style={{ padding: '12px 20px', border: '1px solid var(--marg-border)', textAlign: 'center', flex: 1 }}>
                    <div style={{ fontSize: 24, fontWeight: 'bold' }}>{result.total}</div>
                    <div style={{ color: 'var(--marg-text-muted)' }}>Total</div>
                  </div>
                </div>
                {result.errors.length > 0 && (
                  <div style={{ maxHeight: 150, overflow: 'auto', border: '1px solid var(--marg-border)', padding: 8 }}>
                    <div style={{ fontWeight: 'bold', marginBottom: 4, color: 'var(--marg-red-label)' }}>Errors:</div>
                    {result.errors.map((err, i) => (
                      <div key={i} style={{ fontSize: 'var(--marg-font-size-xs)', color: 'var(--marg-red-label)' }}>{err}</div>
                    ))}
                  </div>
                )}
                <button className="marg-btn marg-btn-primary" onClick={onClose} style={{ width: '100%' }}>
                  Close
                </button>
              </div>
            )}
          </div>
        );
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Header */}
      <div
        className="marg-title-bar"
        style={{
          background: 'var(--marg-green-dark)',
          color: 'white',
          padding: '6px 12px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexShrink: 0,
        }}
      >
        <span style={{ fontWeight: 'bold', fontSize: 'var(--marg-font-size-sm)' }}>
          DATA IMPORT — Import data from Marg / Micro ERP
        </span>
        <button
          onClick={onClose}
          style={{
            background: 'none',
            border: '1px solid rgba(255,255,255,0.3)',
            color: 'white',
            padding: '2px 8px',
            cursor: 'pointer',
            fontSize: 'var(--marg-font-size-xs)',
          }}
        >
          ✕ Close
        </button>
      </div>

      {/* Step indicator */}
      <div
        style={{
          display: 'flex',
          gap: 0,
          borderBottom: '2px solid var(--marg-border)',
          flexShrink: 0,
        }}
      >
        {(['source', 'file', 'preview', 'done'] as WizardStep[]).map((s, i) => (
          <div
            key={s}
            style={{
              flex: 1,
              padding: '6px 12px',
              textAlign: 'center',
              fontSize: 'var(--marg-font-size-xs)',
              fontWeight: step === s ? 'bold' : 'normal',
              background: step === s ? 'var(--marg-selected-bg)' : 'transparent',
              borderBottom: step === s ? '2px solid var(--marg-blue-label)' : '2px solid transparent',
              marginBottom: -2,
              color: step === s ? 'var(--marg-blue-label)' : 'var(--marg-text-muted)',
            }}
          >
            {i + 1}. {s === 'source' ? 'Source' : s === 'file' ? 'File' : s === 'preview' ? 'Preview' : 'Done'}
          </div>
        ))}
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflow: 'auto' }}>
        {renderStep()}
      </div>
    </div>
  );
};
