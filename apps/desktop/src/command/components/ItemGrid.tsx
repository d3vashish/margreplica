import React, { useState, forwardRef, useImperativeHandle, useRef, useCallback } from 'react';

interface ItemGridColumn {
  key: string;
  label: string;
  width: string;
  editable: boolean;
}

interface ItemGridProps {
  columns: ItemGridColumn[];
  rows: Record<string, unknown>[];
  onChange: (rows: Record<string, unknown>[]) => void;
  onAddRow?: () => void;
  onDeleteRow?: (idx: number) => void;
}

export interface ItemGridHandle {
  focus: () => void;
  addRow: () => void;
}

export const ItemGrid = forwardRef<ItemGridHandle, ItemGridProps>(
  ({ columns, rows, onChange, onAddRow, onDeleteRow }, ref) => {
    const [selectedRow, setSelectedRow] = useState(0);
    const [selectedCol, setSelectedCol] = useState(0);
    const [editingCell, setEditingCell] = useState<{ row: number; col: number } | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    useImperativeHandle(ref, () => ({
      focus: () => {
        containerRef.current?.focus();
      },
      addRow: () => {
        onAddRow?.();
      },
    }));

    const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'SELECT' || target.isContentEditable) {
        return;
      }
      if (editingCell) {
        if (e.key === 'Enter') {
          e.preventDefault();
          setEditingCell(null);
        }
        if (e.key === 'Escape') {
          e.preventDefault();
          setEditingCell(null);
        }
        return;
      }
      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          e.stopPropagation();
          setSelectedRow((r) => Math.min(r + 1, rows.length - 1));
          break;
        case 'ArrowUp':
          e.preventDefault();
          e.stopPropagation();
          setSelectedRow((r) => Math.max(r - 1, 0));
          break;
        case 'ArrowRight':
          e.preventDefault();
          e.stopPropagation();
          setSelectedCol((c) => Math.min(c + 1, columns.length - 1));
          break;
        case 'ArrowLeft':
          e.preventDefault();
          e.stopPropagation();
          setSelectedCol((c) => Math.max(c - 1, 0));
          break;
        case 'F2':
        case 'Enter':
          e.preventDefault();
          if (columns[selectedCol].editable) {
            setEditingCell({ row: selectedRow, col: selectedCol });
          }
          break;
        case 'Insert':
          e.preventDefault();
          onAddRow?.();
          break;
        case 'Delete':
          e.preventDefault();
          onDeleteRow?.(selectedRow);
          break;
      }
    }, [editingCell, selectedRow, selectedCol, rows.length, columns, onAddRow, onDeleteRow]);

    return (
      <div
        ref={containerRef}
        className="item-grid"
        role="grid"
        tabIndex={0}
        onKeyDown={handleKeyDown}
      >
        <div className="grid-header" role="row">
          {columns.map((c) => (
            <div key={c.key} className="grid-cell" style={{ width: c.width }}>
              {c.label}
            </div>
          ))}
        </div>
        {rows.map((row, rIdx) => (
          <div
            key={rIdx}
            className={`grid-row ${rIdx === selectedRow ? 'selected' : ''}`}
            role="row"
          >
            {columns.map((col, cIdx) => (
              <div
                key={col.key}
                className={`grid-cell ${cIdx === selectedCol && rIdx === selectedRow ? 'active' : ''}`}
                style={{ width: col.width }}
                role="gridcell"
              >
                {editingCell?.row === rIdx && editingCell?.col === cIdx ? (
                  <input
                    autoFocus
                    defaultValue={String(row[col.key] ?? '')}
                    onBlur={() => setEditingCell(null)}
                    onChange={(e) => {
                      const next = [...rows];
                      next[rIdx] = { ...row, [col.key]: e.target.value };
                      onChange(next);
                    }}
                  />
                ) : (
                  String(row[col.key] ?? '')
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
    );
  }
);
ItemGrid.displayName = 'ItemGrid';
