import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { TableColumn, TableRow, CellCursor, SearchResult } from '../types/table';
import type { AppMode } from '../types/keyboard';

interface MargTableProps {
  columns: TableColumn[];
  rows: TableRow[];
  emptyRowCount?: number;
  headerBackground?: 'green' | 'blue';
  mode?: AppMode;
  onModeChange?: (mode: AppMode) => void;
  onCellEdit?: (rowIndex: number, columnKey: string, value: string) => void;
  onSearch?: (columnKey: string, term: string, rowIndex: number) => Promise<SearchResult[]>;
  onSearchSelect?: (columnKey: string, result: SearchResult, rowIndex: number) => void;
  className?: string;
}

export const MargTable: React.FC<MargTableProps> = ({
  columns,
  rows,
  emptyRowCount = 5,
  headerBackground = 'green',
  mode = 'NAVIGATE',
  onModeChange = () => {},
  onCellEdit,
  onSearch,
  onSearchSelect,
  className = '',
}) => {
  const [cursor, setCursor] = useState<CellCursor>({ row: 0, col: 0 });
  const [inputValue, setInputValue] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searchHighlight, setSearchHighlight] = useState(0);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const tableRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const totalRows = Math.max(rows.length + emptyRowCount, 1);

  const activeCol = columns[cursor.col];
  const activeRow = rows[cursor.row];

  const moveCursor = useCallback(
    (dRow: number, dCol: number) => {
      setCursor((prev) => {
        const newRow = Math.max(0, Math.min(prev.row + dRow, totalRows - 1));
        const newCol = Math.max(0, Math.min(prev.col + dCol, columns.length - 1));
        return { row: newRow, col: newCol };
      });
      setShowSearchDropdown(false);
    },
    [totalRows, columns.length]
  );

  const advanceToNextEditable = useCallback(() => {
    setCursor((prev) => {
      const startCol = prev.col + 1;
      for (let c = startCol; c < columns.length; c++) {
        if (columns[c].editable) {
          return { row: prev.row, col: c };
        }
      }
      for (let c = 0; c < columns.length; c++) {
        if (columns[c].editable) {
          return { row: Math.min(prev.row + 1, totalRows - 1), col: c };
        }
      }
      return { row: Math.min(prev.row + 1, totalRows - 1), col: startCol - 1 };
    });
  }, [columns, totalRows]);

  const startEditing = useCallback(() => {
    if (!activeCol?.editable) return;
    const currentVal = activeRow ? String(activeRow.cells[activeCol.key] ?? '') : '';
    setInputValue(currentVal);
    onModeChange('INSERT');
    setShowSearchDropdown(false);
  }, [activeCol, activeRow, onModeChange]);

  const commitEdit = useCallback(() => {
    if (activeCol?.editable && activeRow && onCellEdit) {
      onCellEdit(cursor.row, activeCol.key, inputValue);
    }
  }, [activeCol, activeRow, cursor.row, inputValue, onCellEdit]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (mode === 'NAVIGATE') {
        switch (e.key) {
          case 'ArrowUp':
            e.preventDefault();
            moveCursor(-1, 0);
            break;
          case 'ArrowDown':
            e.preventDefault();
            moveCursor(1, 0);
            break;
          case 'ArrowLeft':
            e.preventDefault();
            moveCursor(0, -1);
            break;
          case 'ArrowRight':
            e.preventDefault();
            moveCursor(0, 1);
            break;
          case 'Home':
            e.preventDefault();
            setCursor((prev) => ({ ...prev, col: 0 }));
            break;
          case 'End':
            e.preventDefault();
            setCursor((prev) => ({ ...prev, col: columns.length - 1 }));
            break;
          case 'Enter':
            e.preventDefault();
            if (activeCol?.editable) {
              startEditing();
            }
            break;
          case 'Tab':
            e.preventDefault();
            advanceToNextEditable();
            break;
          case 'Delete':
            if (activeRow && onCellEdit) {
              e.preventDefault();
              columns.forEach((col) => {
                if (col.editable) {
                  onCellEdit(cursor.row, col.key, '');
                }
              });
            }
            break;
        }
      } else if (mode === 'INSERT') {
        switch (e.key) {
          case 'Escape':
            e.preventDefault();
            setInputValue('');
            setShowSearchDropdown(false);
            onModeChange('NAVIGATE');
            break;
          case 'Enter':
            e.preventDefault();
            if (showSearchDropdown && searchResults.length > 0) {
              const selected = searchResults[searchHighlight];
              if (selected && onSearchSelect) {
                onSearchSelect(activeCol?.key || '', selected, cursor.row);
              }
              setShowSearchDropdown(false);
              setSearchResults([]);
              onModeChange('NAVIGATE');
              return;
            }
            commitEdit();
            advanceToNextEditable();
            onModeChange('NAVIGATE');
            break;
          case 'Tab':
            e.preventDefault();
            commitEdit();
            advanceToNextEditable();
            onModeChange('NAVIGATE');
            break;
          case 'ArrowDown':
            if (showSearchDropdown && searchResults.length > 0) {
              e.preventDefault();
              setSearchHighlight((prev) => Math.min(prev + 1, searchResults.length - 1));
            }
            break;
          case 'ArrowUp':
            if (showSearchDropdown && searchResults.length > 0) {
              e.preventDefault();
              setSearchHighlight((prev) => Math.max(prev - 1, 0));
            }
            break;
        }
      }
    },
    [mode, moveCursor, columns, advanceToNextEditable, activeCol, activeRow, cursor.row, onCellEdit, startEditing, commitEdit, onModeChange, showSearchDropdown, searchResults, searchHighlight, onSearchSelect]
  );

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setInputValue(value);

      if (activeCol?.editor === 'search' && onSearch && value.length >= 1) {
        if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
        const capturedCol = activeCol;
        const capturedRow = cursor.row;
        searchTimerRef.current = setTimeout(async () => {
          if (capturedCol?.editor === 'search') {
            const results = await onSearch(capturedCol.key, value, capturedRow);
            setSearchResults(results);
            setShowSearchDropdown(results.length > 0);
            setSearchHighlight(0);
          }
        }, 200);
      }
    },
    [activeCol, onSearch, cursor.row]
  );

  useEffect(() => {
    if (mode === 'INSERT' && inputRef.current) {
      inputRef.current.focus();
    }
  }, [mode, cursor]);

  useEffect(() => {
    return () => {
      if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    };
  }, []);

  const headerBg =
    headerBackground === 'blue'
      ? 'var(--marg-bg-grid-header-blue)'
      : 'var(--marg-bg-grid-header)';

  const allRows: (TableRow | null)[] = [
    ...rows,
    ...Array.from({ length: emptyRowCount }, () => null),
  ];

  return (
    <div
      ref={tableRef}
      className={`marg-table-container ${className}`}
      style={{ overflow: 'auto', flex: 1, position: 'relative' }}
      tabIndex={0}
      onKeyDown={handleKeyDown}
    >
      <table className="marg-grid">
        <thead>
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                style={{
                  width: col.width,
                  minWidth: col.width,
                  maxWidth: col.width,
                  textAlign: col.align || 'left',
                  background: headerBg,
                }}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {allRows.map((row, i) => {
            const isCursorRow = i === cursor.row;
            return (
              <tr
                key={row?.id || `empty-${i}`}
                data-row-index={i}
                className={isCursorRow ? 'selected' : ''}
                style={{ cursor: 'default' }}
              >
                {columns.map((col, ci) => {
                  const isCursorCell = isCursorRow && ci === cursor.col;
                  const isEmpty = !row || row.isEmpty;
                  const cellValue = isEmpty ? '' : String(row!.cells[col.key] ?? '');

                  return (
                    <td
                      key={col.key}
                      className={`${col.mono ? 'col-numeric' : ''} ${col.key === 'sno' ? 'col-sno' : ''} ${isCursorCell ? 'cell-cursor' : ''}`}
                      style={{
                        textAlign: col.align || 'left',
                        fontFamily: col.mono ? 'var(--marg-font-mono)' : undefined,
                        position: 'relative',
                        padding: isCursorCell && mode === 'INSERT' && col.editable ? 0 : undefined,
                      }}
                    >
                      {isCursorCell && mode === 'INSERT' && col.editable ? (
                        <div style={{ position: 'relative' }}>
                          <input
                            ref={inputRef}
                            type="text"
                            value={inputValue}
                            onChange={handleInputChange}
                            onBlur={() => {
                              commitEdit();
                              onModeChange('NAVIGATE');
                            }}
                            style={{
                              width: '100%',
                              height: '100%',
                              border: 'none',
                              outline: '2px solid var(--marg-blue-label)',
                              background: '#fffde7',
                              padding: '2px 4px',
                              fontFamily: col.mono ? 'var(--marg-font-mono)' : 'var(--marg-font-ui)',
                              textAlign: col.align || 'left',
                              boxSizing: 'border-box',
                            }}
                          />
                          {col.editor === 'search' && showSearchDropdown && searchResults.length > 0 && (
                            <div style={{
                              position: 'absolute',
                              left: 0,
                              right: 0,
                              top: '100%',
                              background: '#fff',
                              border: '1px solid var(--marg-border)',
                              maxHeight: 200,
                              overflow: 'auto',
                              zIndex: 100,
                              boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                            }}>
                              {searchResults.map((r, i) => (
                                <div
                                  key={r.id}
                                  style={{
                                    padding: '4px 8px',
                                    cursor: 'pointer',
                                    borderBottom: '1px solid #eee',
                                    background: searchHighlight === i ? '#e8f4f8' : '#fff',
                                  }}
                                  onClick={() => {
                                    if (onSearchSelect && activeCol) {
                                      onSearchSelect(activeCol.key, r, cursor.row);
                                    }
                                    setShowSearchDropdown(false);
                                    setSearchResults([]);
                                    onModeChange('NAVIGATE');
                                  }}
                                  onMouseEnter={() => setSearchHighlight(i)}
                                  onMouseDown={(e) => e.preventDefault()}
                                >
                                  <strong>{r.label}</strong>
                                  {r.subtitle && <span style={{ color: '#666', marginLeft: 16 }}>{r.subtitle}</span>}
                                  {r.stock && <span style={{ color: '#2980b9', marginLeft: 16, fontWeight: 'bold' }}>Stock: {r.stock}</span>}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ) : (
                        <span>{isEmpty ? '\u00A0' : cellValue}</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>

    </div>
  );
};
