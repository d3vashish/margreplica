# Keyboard-Driven Flow Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use subagent-driven-development (recommended) to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add mode-based navigation engine (NAVIGATE/INSERT/MODAL), cell-cursor grid editing, global hotkey registry, and status bar mode display to the MargReplica desktop frontend.

**Architecture:** The existing `useMargKeyboard` scope-stack (routes hotkeys by context) stays. We add an orthogonal `AppMode` FSM that determines how keystrokes are interpreted within a scope. `MargTable` gets a cell-cursor model (activeRow + activeCol) with a single floating `<input>` at cursor position. The mode, grid, and status bar all wire together in `AppShell`.

**Tech Stack:** React 18, TypeScript, existing `useMargKeyboard` hook, existing `MargTable` component

**Order:** Tasks 1→3→4→5 are sequential (each depends on the previous). Task 2 is independent and can be done any time after Task 1.

---

### Task 1: AppMode FSM in useMargKeyboard

**Files:**
- Modify: `apps/desktop/src/types/keyboard.ts:1-32`
- Modify: `apps/desktop/src/hooks/useMargKeyboard.ts:1-97`

**Goal:** Add `NAVIGATE` / `INSERT` / `MODAL` mode state machine to the keyboard hook. Mode is orthogonal to scope — scope routes *which* hotkeys fire, mode determines *how* key events are interpreted.

- [ ] **Step 1: Add AppMode type to keyboard.ts**

Edit `apps/desktop/src/types/keyboard.ts`:

```typescript
export type KeyboardScope =
  | 'global'
  | 'shell'
  | 'menu'
  | 'grid'
  | 'popup'
  | 'dialog'
  | 'letter-menu'
  | 'list'
  | 'form'
  | 'report-grid'
  | 'sale-entry'
  | 'purchase-entry'
  | 'voucher-entry';

export type AppMode = 'NAVIGATE' | 'INSERT' | 'MODAL';

export interface HotkeyBinding {
  key: string;
  modifiers?: ('ctrl' | 'alt' | 'shift')[];
  scope: KeyboardScope | KeyboardScope[];
  action: () => void;
  description?: string;
  preventDefault?: boolean;
}

export interface KeyboardContext {
  activeScope: KeyboardScope;
  mode: AppMode;
  setMode: (mode: AppMode) => void;
  scopeStack: KeyboardScope[];
  pushScope: (scope: KeyboardScope) => void;
  popScope: () => void;
  registerHotkey: (binding: HotkeyBinding) => () => void;
  saveFocus: () => void;
  restoreFocus: () => void;
}
```

- [ ] **Step 2: Run typecheck to verify new type compiles**

Run: `bun typecheck`
Expected: No errors (new types not yet consumed, but should parse)

- [ ] **Step 3: Add mode FSM to useMargKeyboard**

Edit `apps/desktop/src/hooks/useMargKeyboard.ts`:

Replace the entire file:

```typescript
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { AppMode, KeyboardScope, HotkeyBinding } from '../types/keyboard';

export function useMargKeyboard(initialScope: KeyboardScope = 'shell') {
  const [scopeStack, setScopeStack] = useState<KeyboardScope[]>([initialScope]);
  const [mode, setMode] = useState<AppMode>('NAVIGATE');
  const hotkeysRef = useRef<HotkeyBinding[]>([]);
  const savedFocusRef = useRef<HTMLElement | null>(null);

  const activeScope = scopeStack[scopeStack.length - 1];

  const pushScope = useCallback((scope: KeyboardScope) => {
    setScopeStack((prev) => [...prev, scope]);
  }, []);

  const popScope = useCallback(() => {
    setScopeStack((prev) => {
      if (prev.length <= 1) return prev;
      return prev.slice(0, -1);
    });
  }, []);

  const saveFocus = useCallback(() => {
    savedFocusRef.current = document.activeElement as HTMLElement | null;
  }, []);

  const restoreFocus = useCallback(() => {
    if (savedFocusRef.current && typeof savedFocusRef.current.focus === 'function') {
      savedFocusRef.current.focus();
      savedFocusRef.current = null;
    }
  }, []);

  const registerHotkey = useCallback((binding: HotkeyBinding) => {
    hotkeysRef.current.push(binding);
    return () => {
      hotkeysRef.current = hotkeysRef.current.filter((b) => b !== binding);
    };
  }, []);

  const matchesKey = useCallback((e: KeyboardEvent, binding: HotkeyBinding): boolean => {
    const key = binding.key.toLowerCase();
    const eventKey = e.key.toLowerCase();

    if (eventKey !== key) return false;

    const mods = binding.modifiers || [];
    if (mods.includes('ctrl') !== (e.ctrlKey || e.metaKey)) return false;
    if (mods.includes('alt') !== e.altKey) return false;
    if (mods.includes('shift') !== e.shiftKey) return false;

    return true;
  }, []);

  const matchesScope = useCallback(
    (binding: HotkeyBinding, currentScope: KeyboardScope): boolean => {
      if (Array.isArray(binding.scope)) {
        return binding.scope.includes(currentScope);
      }
      return binding.scope === currentScope;
    },
    []
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const current = scopeStack[scopeStack.length - 1];

      for (const binding of hotkeysRef.current) {
        if (matchesKey(e, binding) && matchesScope(binding, current)) {
          if (binding.preventDefault !== false) {
            e.preventDefault();
            e.stopPropagation();
          }
          binding.action();
          return;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [scopeStack, matchesKey, matchesScope]);

  return useMemo(() => ({
    activeScope,
    mode,
    setMode,
    scopeStack,
    pushScope,
    popScope,
    registerHotkey,
    saveFocus,
    restoreFocus,
  }), [activeScope, mode, setMode, scopeStack, pushScope, popScope, registerHotkey, saveFocus, restoreFocus]);
}
```

Changes: Added `mode` state (`'NAVIGATE'`), `setMode` action, exported both in return object, added `mode` and `setMode` to the useMemo dependency.

- [ ] **Step 4: Run typecheck**

Run: `bun typecheck`
Expected: Pass. All existing consumers get the new `mode`/`setMode` fields (they destructure what they need).

- [ ] **Step 5: Commit**

```bash
git add apps/desktop/src/types/keyboard.ts apps/desktop/src/hooks/useMargKeyboard.ts
git commit -m "feat: add AppMode FSM (NAVIGATE/INSERT/MODAL) to useMargKeyboard"
```

---

### Task 2: Global Hotkey Registry

**Files:**
- Create: `apps/desktop/src/data/keyMap.ts`
- Modify: `apps/desktop/src/layout/AppShell.tsx:250-337`

**Goal:** Define a single source of truth for function-key screen navigation and register it at shell level.

- [ ] **Step 1: Create keyMap.ts**

Create `apps/desktop/src/data/keyMap.ts`:

```typescript
import type { KeyboardScope } from '../types/keyboard';

export interface GlobalHotkey {
  key: string;
  modifiers?: ('ctrl' | 'alt' | 'shift')[];
  scope: KeyboardScope | KeyboardScope[];
  action: string;
  description: string;
}

export const GLOBAL_KEY_MAP: GlobalHotkey[] = [
  { key: 'F2', scope: ['shell', 'grid'], action: 'dashboard', description: 'Dashboard' },
  { key: 'F3', scope: ['shell', 'grid'], action: 'company-setup', description: 'Company Setup' },
  { key: 'F4', scope: ['shell', 'grid'], action: 'sale-entry', description: 'Sale Entry' },
  { key: 'F5', scope: ['shell', 'grid'], action: 'purchase-entry', description: 'Purchase Entry' },
  { key: 'F6', scope: ['shell', 'grid'], action: 'item-master', description: 'Item Master' },
  { key: 'F7', scope: ['shell', 'grid'], action: 'party-master', description: 'Party Master' },
  { key: 'F8', scope: ['shell', 'grid'], action: 'doctor-master', description: 'Doctor Master' },
  { key: 'F9', scope: ['shell', 'grid'], action: 'stock-summary', description: 'Stock Summary' },
  { key: 'F10', scope: ['shell', 'grid'], action: 'balance-sheet', description: 'Balance Sheet' },
  { key: 'F12', scope: ['shell', 'grid', 'letter-menu'], action: 'close', description: 'Close Screen' },
];
```

- [ ] **Step 2: Register global hotkeys in AppShell via keyMap**

In `apps/desktop/src/layout/AppShell.tsx`, add import:

```typescript
import { GLOBAL_KEY_MAP } from '../data/keyMap';
```

Replace the existing `useEffect` block (lines 250-337) with:

```typescript
  useEffect(() => {
    const unregisters: (() => void)[] = [];

    // Register global F-key hotkeys from keyMap
    for (const hk of GLOBAL_KEY_MAP) {
      if (hk.action === 'close') {
        unregisters.push(
          keyboard.registerHotkey({
            key: hk.key,
            scope: hk.scope,
            action: closeScreen,
            description: hk.description,
          })
        );
      } else {
        unregisters.push(
          keyboard.registerHotkey({
            key: hk.key,
            scope: hk.scope,
            action: () => handleAction(hk.action),
            description: hk.description,
          })
        );
      }
    }

    // Existing Alt/Ctrl hotkeys
    unregisters.push(
      keyboard.registerHotkey({
        key: 'n',
        modifiers: ['alt'],
        scope: ['shell', 'grid'],
        action: () => handleAction('sale-entry'),
        description: 'Open Sale Entry',
      }),
      keyboard.registerHotkey({
        key: 'p',
        modifiers: ['alt'],
        scope: ['shell', 'grid'],
        action: () => handleAction('purchase-entry'),
        description: 'Open Purchase Entry',
      }),
      keyboard.registerHotkey({
        key: 'v',
        modifiers: ['alt'],
        scope: ['shell', 'grid'],
        action: () => handleAction('voucher-entry'),
        description: 'Open Voucher Entry',
      }),
      keyboard.registerHotkey({
        key: 'i',
        modifiers: ['ctrl'],
        scope: ['shell', 'grid'],
        action: () => handleAction('item-master'),
        description: 'Item Master',
      }),
      keyboard.registerHotkey({
        key: 'l',
        modifiers: ['ctrl'],
        scope: ['shell', 'grid'],
        action: () => handleAction('party-master'),
        description: 'Ledger Master',
      }),
      keyboard.registerHotkey({
        key: 'w',
        modifiers: ['ctrl'],
        scope: 'grid',
        action: () => {
          keyboard.saveFocus();
          keyboard.pushScope('dialog');
          setShowSaveDialog(true);
        },
        description: 'Save Dialog',
      }),
      keyboard.registerHotkey({
        key: 'F4',
        scope: 'grid',
        action: () => {
          keyboard.saveFocus();
          keyboard.pushScope('popup');
          setShowSearchPopup(true);
        },
        description: 'Search Popup',
      })
    );

    return () => unregisters.forEach((unreg) => unreg());
  }, [keyboard, handleAction, closeScreen]);
```

- [ ] **Step 3: Run typecheck**

Run: `bun typecheck`
Expected: Pass.

- [ ] **Step 4: Commit**

```bash
git add apps/desktop/src/data/keyMap.ts apps/desktop/src/layout/AppShell.tsx
git commit -m "feat: add global keyMap registry with F-key hotkeys"
```

---

### Task 3: Cell-Cursor Grid (MargTable Rewrite)

**Files:**
- Modify: `apps/desktop/src/types/table.ts:1-21`
- Modify: `apps/desktop/src/components/MargTable.tsx:1-167`

**Goal:** Replace row-selection MargTable with cell-cursor model. Track `activeRow` + `activeCol`. Render a single floating `<input>` at cursor position. Arrow keys navigate cells. Enter switches to INSERT mode (typing goes to the floating input). Escape returns to NAVIGATE. Support search/autocomplete dropdown for columns with `editor: 'search'`.

- [ ] **Step 1: Extend TableColumn with editor config**

Edit `apps/desktop/src/types/table.ts`:

```typescript
export interface TableColumn {
  key: string;
  label: string;
  width: number;
  align?: 'left' | 'right' | 'center';
  mono?: boolean;
  editable?: boolean;
  editor?: 'text' | 'number' | 'search';
}

export interface TableRow {
  id: string;
  cells: Record<string, string | number>;
  isEmpty?: boolean;
}

export interface TableConfig {
  columns: TableColumn[];
  rows: TableRow[];
  emptyRowCount?: number;
  headerBackground?: 'green' | 'blue';
}

export interface CellCursor {
  row: number;
  col: number;
}

export interface SearchResult {
  id: string | number;
  label: string;
  subtitle?: string;
  stock?: string;
  meta?: Record<string, string>;
}
```

- [ ] **Step 2: Rewrite MargTable with cell cursor**

Replace `apps/desktop/src/components/MargTable.tsx` entirely:

```typescript
import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { TableColumn, TableRow, CellCursor, SearchResult } from '../types/table';
import type { AppMode } from '../types/keyboard';

interface MargTableProps {
  columns: TableColumn[];
  rows: TableRow[];
  emptyRowCount?: number;
  headerBackground?: 'green' | 'blue';
  mode: AppMode;
  onModeChange: (mode: AppMode) => void;
  onCellEdit: (rowIndex: number, columnKey: string, value: string) => void;
  onSearch?: (columnKey: string, term: string, rowIndex: number) => Promise<SearchResult[]>;
  onSearchSelect?: (columnKey: string, result: SearchResult, rowIndex: number) => void;
  className?: string;
}

export const MargTable: React.FC<MargTableProps> = ({
  columns,
  rows,
  emptyRowCount = 5,
  headerBackground = 'green',
  mode,
  onModeChange,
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

  const editableCols = columns.filter((c) => c.editable);

  const activeCol = columns[cursor.col];
  const activeRow = rows[cursor.row];

  const getEditorType = useCallback(
    (colIndex: number): 'text' | 'number' | 'search' => {
      return columns[colIndex]?.editor || 'text';
    },
    [columns]
  );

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
    if (activeCol?.editable && activeRow) {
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
        searchTimerRef.current = setTimeout(async () => {
          const results = await onSearch(activeCol.key, value, cursor.row);
          setSearchResults(results);
          setShowSearchDropdown(results.length > 0);
          setSearchHighlight(0);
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
                        padding: isCursorCell ? 0 : undefined,
                      }}
                    >
                      {isCursorCell && mode === 'INSERT' && col.editable ? (
                        <input
                          ref={inputRef}
                          type="text"
                          value={inputValue}
                          onChange={handleInputChange}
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

      {/* Search autocomplete dropdown */}
      {showSearchDropdown && searchResults.length > 0 && mode === 'INSERT' && (
        <div
          style={{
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
          }}
        >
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
                commitEdit();
                advanceToNextEditable();
                onModeChange('NAVIGATE');
              }}
              onMouseEnter={() => setSearchHighlight(i)}
            >
              <strong>{r.label}</strong>
              {r.subtitle && <span style={{ color: '#666', marginLeft: 16 }}>{r.subtitle}</span>}
              {r.stock && <span style={{ color: '#2980b9', marginLeft: 16, fontWeight: 'bold' }}>Stock: {r.stock}</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
```

- [ ] **Step 3: Run typecheck**

Run: `bun typecheck`
Expected: Pass. Existing `SaleBillEntryScreen` will have errors (old MargTable props changed) — that's expected until Task 5.

- [ ] **Step 4: Commit**

```bash
git add apps/desktop/src/types/table.ts apps/desktop/src/components/MargTable.tsx
git commit -m "feat: rewrite MargTable with cell-cursor model and inline editing"
```

---

### Task 4: Mode-Aware StatusBar

**Files:**
- Modify: `apps/desktop/src/layout/StatusBar.tsx:1-35`
- Modify: `apps/desktop/src/layout/AppShell.tsx:1-2,452`

**Goal:** StatusBar shows current `AppMode`, a context help line, and current time — instead of hardcoded hints.

- [ ] **Step 1: Rewrite StatusBar**

Replace `apps/desktop/src/layout/StatusBar.tsx`:

```typescript
import React, { useEffect, useState } from 'react';
import type { AppMode } from '../types/keyboard';

interface StatusBarProps {
  mode: AppMode;
  activeScope?: string;
  contextHelp?: string;
}

function formatTime(d: Date): string {
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} ${hh}:${min}`;
}

const MODE_LABELS: Record<AppMode, string> = {
  NAVIGATE: 'NAVIGATE',
  INSERT: 'INSERT',
  MODAL: 'MODAL',
};

const MODE_COLORS: Record<AppMode, string> = {
  NAVIGATE: 'var(--marg-blue-label)',
  INSERT: 'var(--marg-green-dark)',
  MODAL: 'var(--marg-red-label)',
};

export const StatusBar: React.FC<StatusBarProps> = ({ mode, activeScope, contextHelp }) => {
  const [time, setTime] = useState(formatTime(new Date()));

  useEffect(() => {
    const timer = setInterval(() => setTime(formatTime(new Date())), 30000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="marg-status-bar">
      <div className="marg-status-bar-mode" style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <span
          style={{
            fontWeight: 'bold',
            color: MODE_COLORS[mode],
            background: '#fff',
            padding: '0 6px',
            border: '1px solid currentColor',
            fontSize: 'var(--marg-font-size-xs)',
          }}
        >
          {MODE_LABELS[mode]}
        </span>
        {activeScope && (
          <span style={{ color: 'var(--marg-text-muted)', fontSize: 'var(--marg-font-size-xs)' }}>
            [{activeScope}]
          </span>
        )}
      </div>
      <div className="marg-status-bar-hint" style={{ flex: 1, textAlign: 'center', fontSize: 'var(--marg-font-size-xs)' }}>
        {contextHelp || (
          <span style={{ color: 'var(--marg-text-muted)' }}>
            {mode === 'NAVIGATE' ? 'Arrow keys to move · Enter to edit · Tab to next field · F-keys for screens' : ''}
            {mode === 'INSERT' ? 'Type value · Enter to confirm · Escape to cancel' : ''}
            {mode === 'MODAL' ? 'Tab/Arrow to navigate options · Enter to confirm · Escape to cancel' : ''}
          </span>
        )}
      </div>
      <div className="marg-status-bar-time" style={{ fontSize: 'var(--marg-font-size-xs)', color: 'var(--marg-text-muted)', fontFamily: 'var(--marg-font-mono)' }}>
        {time}
      </div>
    </div>
  );
};
```

- [ ] **Step 2: Update AppShell to wire mode into StatusBar**

In `apps/desktop/src/layout/AppShell.tsx`, update the StatusBar usage (line 452):

```typescript
      {/* Status bar */}
      <StatusBar mode={keyboard.mode} activeScope={keyboard.activeScope} />
```

Change the import to remove the old `statusBarHints` and `statusBarActions`:

```typescript
import {
  companyInfo,
  quickActions,
  recentReports,
} from '../data/demoShell';
```

- [ ] **Step 3: Run typecheck**

Run: `bun typecheck`
Expected: Pass (old `StatusBar` imports removed, new props correct).

- [ ] **Step 4: Commit**

```bash
git add apps/desktop/src/layout/StatusBar.tsx apps/desktop/src/layout/AppShell.tsx
git commit -m "feat: mode-aware StatusBar with time display and context help"
```

---

### Task 5: SaleBillEntryScreen Integration

**Files:**
- Modify: `apps/desktop/src/modules/transactions/SaleBillEntryScreen.tsx:1-542`

**Goal:** Wire the new cell-cursor grid into the sale entry screen. Replace the separate search input + inline row editor with the grid's cell-level editing. Search popup becomes inline autocomplete in the Item Name cell.

- [ ] **Step 1: Rewrite SaleBillEntryScreen**

Replace `apps/desktop/src/modules/transactions/SaleBillEntryScreen.tsx`:

```typescript
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import { MargInput } from '../../components/MargInput';
import { MargTable } from '../../components/MargTable';
import { useMargKeyboard } from '../../hooks/useMargKeyboard';
import { useFieldFocus } from '../../hooks/useFieldFocus';
import { api, type ApiItem, type ApiStockBatch } from '../../lib/api';
import type { SaleBillDetail } from '../../types/transactions';
import type { SearchResult } from '../../types/table';

interface SaleBillEntryScreenProps {
  onClose: () => void;
  billId?: number;
}

interface CartItem {
  itemId: number
  itemName: string
  itemCode: string
  batch: string
  batchId: number | null
  qty: string
  rate: string
  discPct: string
  gstRate: string
  taxable: string
  cgstAmt: string
  sgstAmt: string
  amount: string
}

function calcLine(item: Partial<CartItem>): CartItem {
  const qty = parseFloat(item.qty || '0') || 0
  const rate = parseFloat(item.rate || '0') || 0
  const discPct = parseFloat(item.discPct || '0') || 0
  const gstRate = parseFloat(item.gstRate || '0') || 0

  const gross = qty * rate
  const discAmt = gross * discPct / 100
  const taxable = gross - discAmt
  const cgst = taxable * gstRate / 200
  const sgst = taxable * gstRate / 200
  const amount = taxable + cgst + sgst

  return {
    itemId: item.itemId || 0,
    itemName: item.itemName || '',
    itemCode: item.itemCode || '',
    batch: item.batch || '',
    batchId: item.batchId || null,
    qty: qty.toFixed(2),
    rate: rate.toFixed(2),
    discPct: discPct.toFixed(2),
    gstRate: gstRate.toFixed(1),
    taxable: taxable.toFixed(2),
    cgstAmt: cgst.toFixed(2),
    sgstAmt: sgst.toFixed(2),
    amount: amount.toFixed(2),
  }
}

const headerFields = ['sale-date', 'sale-billno', 'sale-customer', 'sale-doctor', 'sale-payment'];

const formatDate = (d: Date) => {
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
};

const toISODate = (display: string) => {
  const parts = display.split('/');
  if (parts.length === 3) return `${parts[2]}-${parts[1]}-${parts[0]}`;
  return new Date().toISOString().split('T')[0];
};

export const SaleBillEntryScreen: React.FC<SaleBillEntryScreenProps> = ({ onClose, billId }) => {
  const [date, setDate] = useState(formatDate(new Date()));
  const [invoiceNo, setInvoiceNo] = useState('');
  const [customer, setCustomer] = useState('');
  const [customerId, setCustomerId] = useState<number | null>(null);
  const [doctor, setDoctor] = useState('');
  const [doctorId, setDoctorId] = useState<number | null>(null);
  const [payment, setPayment] = useState('CREDIT');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [pendingItem, setPendingItem] = useState<{ id: number; name: string; code: string; mrp: string; gstRate: string } | null>(null);
  const [batchList, setBatchList] = useState<ApiStockBatch[]>([]);
  const [showBatchPicker, setShowBatchPicker] = useState(false);
  const [batchHighlight, setBatchHighlight] = useState(0);
  const [stockMap, setStockMap] = useState<Record<number, string>>({});
  const [itemHighlights, setItemHighlights] = useState<number[]>([]);
  const [batchPickerRow, setBatchPickerRow] = useState<number>(-1);

  const keyboard = useMargKeyboard('sale-entry');
  const focus = useFieldFocus(headerFields);

  useEffect(() => {
    if (!billId) {
      setInvoiceNo(`SALE-${Date.now()}`);
    }
  }, [billId]);

  useEffect(() => {
    keyboard.pushScope('sale-entry');
    return () => keyboard.popScope();
  }, [keyboard]);

  const handleCustomerSelect = useCallback(async () => {
    if (customer.length < 1) { focus.advance(); return; }
    const parties = await api.parties.search(customer);
    if (parties.length === 1) {
      setCustomer(parties[0].name);
      setCustomerId(parties[0].id);
    } else if (parties.length > 1) {
      const names = parties.map((p) => p.name).join('\n');
      const selected = window.prompt?.(`Multiple matches:\n${names}\n\nEnter exact name:`) || customer;
      const match = parties.find((p) => p.name.toLowerCase() === selected.toLowerCase());
      if (match) {
        setCustomer(match.name);
        setCustomerId(match.id);
      }
    }
    focus.advance();
  }, [customer, focus]);

  const handleDoctorSelect = useCallback(async () => {
    if (doctor.length < 1) { focus.advance(); return; }
    const list = await api.doctors.list(doctor);
    if (list.length === 1) {
      setDoctor(list[0].name);
      setDoctorId(list[0].id);
    } else if (list.length > 1) {
      const names = list.map((d) => d.name).join('\n');
      const selected = window.prompt?.(`Multiple matches:\n${names}\n\nEnter exact name:`) || doctor;
      const match = list.find((d) => d.name.toLowerCase() === selected.toLowerCase());
      if (match) {
        setDoctor(match.name);
        setDoctorId(match.id);
      }
    }
    focus.advance();
  }, [doctor, focus]);

  const addToCartWithBatch = useCallback(async (itemId: number, name: string, code: string | null, mrp: string | null, gstRate: string | null) => {
    try {
      const batches = await api.items.batches(itemId);
      if (batches.length > 0) {
        setPendingItem({ id: itemId, name, code: code || '', mrp: mrp || '0', gstRate: gstRate || '0' });
        setBatchList(batches);
        setShowBatchPicker(true);
        setBatchHighlight(0);
        keyboard.setMode('MODAL');
      } else {
        const line = calcLine({ itemId, itemName: name, itemCode: code || '', qty: '1', rate: mrp || '0', gstRate: gstRate || '0' });
        setCart((prev) => [...prev, line]);
      }
    } catch {
      const line = calcLine({ itemId, itemName: name, itemCode: code || '', qty: '1', rate: mrp || '0', gstRate: gstRate || '0' });
      setCart((prev) => [...prev, line]);
    }
  }, [keyboard]);

  const selectBatch = useCallback((batch: ApiStockBatch) => {
    if (!pendingItem) return;
    const line = calcLine({
      itemId: pendingItem.id,
      itemName: pendingItem.name,
      itemCode: pendingItem.code,
      batch: batch.batchNo || '',
      batchId: batch.id,
      qty: '1',
      rate: pendingItem.mrp,
      gstRate: pendingItem.gstRate,
    });
    setCart((prev) => [...prev, line]);
    setShowBatchPicker(false);
    setPendingItem(null);
    keyboard.setMode('NAVIGATE');
  }, [pendingItem, keyboard]);

  const skipBatch = useCallback(() => {
    if (!pendingItem) return;
    const line = calcLine({
      itemId: pendingItem.id,
      itemName: pendingItem.name,
      itemCode: pendingItem.code,
      qty: '1',
      rate: pendingItem.mrp,
      gstRate: pendingItem.gstRate,
    });
    setCart((prev) => [...prev, line]);
    setShowBatchPicker(false);
    setPendingItem(null);
    keyboard.setMode('NAVIGATE');
  }, [pendingItem, keyboard]);

  const updateRow = useCallback((index: number, field: keyof CartItem, value: string) => {
    setCart((prev) => {
      const next = [...prev]
      next[index] = calcLine({ ...next[index], [field]: value })
      return next
    })
  }, []);

  const handleCellEdit = useCallback((rowIndex: number, columnKey: string, value: string) => {
    const fieldMap: Record<string, keyof CartItem> = {
      qty: 'qty',
      rate: 'rate',
      disc: 'discPct',
    };
    const field = fieldMap[columnKey];
    if (field && rowIndex < cart.length) {
      updateRow(rowIndex, field, value);
    }
  }, [cart.length, updateRow]);

  const handleSearch = useCallback(async (columnKey: string, term: string, rowIndex: number): Promise<SearchResult[]> => {
    if (columnKey !== 'name') return [];
    const items = await api.items.search(term);
    const map: Record<number, string> = {};
    for (const item of items) {
      try {
        const stock = await api.items.stock(item.id);
        map[item.id] = stock.balance.toFixed(2);
      } catch { map[item.id] = '?'; }
    }
    setStockMap((prev) => ({ ...prev, ...map }));
    return items.map((item) => ({
      id: item.id,
      label: item.name,
      subtitle: item.code || '',
      stock: map[item.id] || '?',
      meta: { mrp: item.mrp || '0', gstRate: item.gstRate || '0' },
    }));
  }, []);

  const handleSearchSelect = useCallback((columnKey: string, result: SearchResult, rowIndex: number) => {
    if (columnKey !== 'name') return;
    const mrp = result.meta?.mrp || '0';
    const gstRate = result.meta?.gstRate || '0';
    addToCartWithBatch(
      Number(result.id),
      result.label,
      result.subtitle || '',
      mrp,
      gstRate
    );
  }, [addToCartWithBatch]);

  const totals = cart.reduce(
    (acc, row) => ({
      qty: acc.qty + parseFloat(row.qty || '0'),
      taxable: acc.taxable + parseFloat(row.taxable || '0'),
      gst: acc.gst + parseFloat(row.cgstAmt || '0') + parseFloat(row.sgstAmt || '0'),
      total: acc.total + parseFloat(row.amount || '0'),
    }),
    { qty: 0, taxable: 0, gst: 0, total: 0 }
  );

  const roundOff = Math.round(totals.total) - totals.total;
  const grandTotal = totals.total + roundOff;

  const handleSave = useCallback(async () => {
    if (!customerId) {
      alert('Please select a customer');
      return;
    }
    if (cart.length === 0) {
      alert('Add at least one item');
      return;
    }
    setSubmitting(true);
    try {
      await api.sales.create({
        invoiceNo,
        invoiceDate: toISODate(date),
        partyId: customerId,
        doctorId: doctorId,
        paymentMode: payment,
        subtotal: totals.taxable.toFixed(2),
        gstAmount: totals.gst.toFixed(2),
        netAmount: grandTotal.toFixed(2),
        items: cart.map((row) => ({
          itemId: row.itemId,
          batchId: row.batchId,
          quantityTotal: row.qty,
          rate: row.rate,
          discountPct: row.discPct,
          discountAmt: (parseFloat(row.rate) * parseFloat(row.qty) * parseFloat(row.discPct) / 100).toFixed(2),
          taxableValue: row.taxable,
          gstRate: row.gstRate,
          cgstAmt: row.cgstAmt,
          sgstAmt: row.sgstAmt,
          amount: row.amount,
        })),
      });
      onClose();
    } catch (err) {
      alert(`Save failed: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setSubmitting(false);
    }
  }, [customerId, cart, invoiceNo, date, doctorId, payment, totals, grandTotal, onClose]);

  useEffect(() => {
    const unregs = [
      keyboard.registerHotkey({ key: 'w', modifiers: ['ctrl'], scope: 'sale-entry', action: handleSave, description: 'Save' }),
      keyboard.registerHotkey({ key: 'Escape', scope: 'sale-entry', action: () => {
        if (showBatchPicker) {
          cancelBatchPicker();
        } else {
          onClose();
        }
      }, description: 'Cancel' }),
    ];
    return () => unregs.forEach((u) => u());
  }, [keyboard, handleSave, onClose, showBatchPicker]);

  const cancelBatchPicker = useCallback(() => {
    setShowBatchPicker(false);
    setPendingItem(null);
    keyboard.setMode('NAVIGATE');
  }, [keyboard]);

  const gridColumns = [
    { key: 'sno', label: '#', width: 30, align: 'center' as const },
    { key: 'name', label: 'Item Name', width: 200, editable: true, editor: 'search' as const },
    { key: 'batch', label: 'Batch', width: 80 },
    { key: 'qty', label: 'Qty', width: 60, align: 'right' as const, editable: true, editor: 'number' as const },
    { key: 'rate', label: 'Rate', width: 70, align: 'right' as const, editable: true, editor: 'number' as const },
    { key: 'disc', label: 'Disc%', width: 50, align: 'right' as const, editable: true, editor: 'number' as const },
    { key: 'taxable', label: 'Taxable', width: 80, align: 'right' as const },
    { key: 'cgst', label: 'CGST', width: 70, align: 'right' as const },
    { key: 'sgst', label: 'SGST', width: 70, align: 'right' as const },
    { key: 'amount', label: 'Amount', width: 80, align: 'right' as const },
  ];

  return (
    <WorkAreaScreenFrame title="SALE BILL ENTRY" appLabel="Marg ERP 9+ — Sales > Sale Bill Entry" onClose={onClose}>
      <div style={{ flex: 1, overflow: 'auto', padding: 8 }}>
        {/* Header fields */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8, background: '#f8f6f0', padding: 8, border: '1px solid var(--marg-border)' }}>
          <MargInput label="Date" value={date} onChange={setDate} mono id="sale-date" width={100} onKeyDown={focus.handleKeyDown} />
          <MargInput label="Invoice No" value={invoiceNo} onChange={setInvoiceNo} mono id="sale-billno" width={140} onKeyDown={focus.handleKeyDown} />
          <MargInput label="Customer" value={customer} onChange={setCustomer} id="sale-customer" width={250} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleCustomerSelect(); } else { focus.handleKeyDown(e) } }} />
          <MargInput label="Doctor (Ref)" value={doctor} onChange={setDoctor} id="sale-doctor" width={200} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleDoctorSelect(); } else { focus.handleKeyDown(e) } }} />
          <MargInput label="Payment" value={payment} onChange={setPayment} id="sale-payment" width={100} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); } else { focus.handleKeyDown(e) } }} />
        </div>

        {/* Item grid */}
        <MargTable
          columns={gridColumns}
          rows={cart.map((row, i) => ({
            id: `cart-${i}`,
            cells: {
              sno: i + 1,
              name: row.itemName,
              batch: row.batch,
              qty: row.qty,
              rate: row.rate,
              disc: row.discPct,
              taxable: row.taxable,
              cgst: row.cgstAmt,
              sgst: row.sgstAmt,
              amount: row.amount,
            },
          }))}
          emptyRowCount={10 - cart.length}
          headerBackground="blue"
          mode={keyboard.mode}
          onModeChange={keyboard.setMode}
          onCellEdit={handleCellEdit}
          onSearch={handleSearch}
          onSearchSelect={handleSearchSelect}
        />

        {/* Batch picker popup */}
        {showBatchPicker && pendingItem && (
          <div style={{ marginBottom: 8, border: '2px solid var(--marg-blue-label)', background: '#fff', padding: 8, marginTop: 8 }}>
            <div style={{ fontWeight: 'bold', marginBottom: 8, fontSize: 'var(--marg-font-size-sm)' }}>
              Select batch for: {pendingItem.name}
            </div>
            <div
              style={{ maxHeight: 200, overflow: 'auto' }}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  setBatchHighlight((prev) => Math.min(prev + 1, batchList.length - 1));
                } else if (e.key === 'ArrowUp') {
                  e.preventDefault();
                  setBatchHighlight((prev) => Math.max(prev - 1, 0));
                } else if (e.key === 'Enter') {
                  e.preventDefault();
                  selectBatch(batchList[batchHighlight]);
                } else if (e.key === 'Escape') {
                  e.preventDefault();
                  cancelBatchPicker();
                }
              }}
              autoFocus
            >
              {batchList.map((b, i) => (
                <div
                  key={b.id}
                  style={{ padding: '4px 8px', cursor: 'pointer', borderBottom: '1px solid #eee', display: 'flex', gap: 16, background: batchHighlight === i ? '#e8f4f8' : '#fff' }}
                  onClick={() => selectBatch(b)}
                  onMouseEnter={() => setBatchHighlight(i)}
                >
                  <span><strong>{b.batchNo}</strong></span>
                  <span style={{ color: '#666' }}>Exp: {b.expiryDate || 'N/A'}</span>
                  <span style={{ color: '#666' }}>Qty: {b.quantity}</span>
                  <span style={{ color: '#888' }}>MRP: ₹{b.mrp}</span>
                  <span style={{ color: '#888' }}>Rate: ₹{b.purchaseRate}</span>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
              <button onClick={() => selectBatch(batchList[batchHighlight])} style={{ padding: '4px 12px', background: '#2980b9', color: '#fff', border: 'none', cursor: 'pointer' }}>
                Select (Enter)
              </button>
              <button onClick={skipBatch} style={{ padding: '4px 12px', background: '#d4d0c8', border: '1px solid #999', cursor: 'pointer' }}>
                Skip Batch (Esc)
              </button>
            </div>
          </div>
        )}

        {/* Footer totals */}
        <div style={{ marginTop: 8, padding: 8, background: '#f8f6f0', border: '1px solid var(--marg-border)', display: 'flex', gap: 24, justifyContent: 'flex-end', fontSize: 'var(--marg-font-size-sm)' }}>
          <span>Items: <strong>{cart.length}</strong></span>
          <span>Qty: <strong>{totals.qty.toFixed(2)}</strong></span>
          <span>Taxable: <strong>₹{totals.taxable.toFixed(2)}</strong></span>
          <span>GST: <strong>₹{totals.gst.toFixed(2)}</strong></span>
          <span>Round Off: <strong>₹{roundOff.toFixed(2)}</strong></span>
          <span style={{ fontSize: 'var(--marg-font-size)', fontWeight: 'bold' }}>Net: <strong>₹{grandTotal.toFixed(2)}</strong></span>
        </div>
      </div>

      <div style={{
        padding: '2px 8px', background: '#d4d0c8', fontSize: 'var(--marg-font-size-xs)',
        borderTop: '1px solid var(--marg-border-light)', display: 'flex', gap: 16, color: 'var(--marg-text-muted)',
      }}>
        <span><strong>Ctrl+W</strong>-Save</span>
        <span><strong>F4</strong>-Search Item</span>
        <span><strong>Esc/F12</strong>-Cancel</span>
        {submitting && <span style={{ color: 'var(--marg-blue-label)' }}>Saving...</span>}
      </div>
    </WorkAreaScreenFrame>
  );
};
```

- [ ] **Step 2: Run typecheck**

Run: `bun typecheck`
Expected: Pass.

- [ ] **Step 3: Commit**

```bash
git add apps/desktop/src/modules/transactions/SaleBillEntryScreen.tsx
git commit -m "feat: integrate cell-cursor grid into sale entry with inline search"
```

- [ ] **Step 4: Final typecheck**

Run: `bun typecheck`
Expected: All clean.

---

## Self-Review

**1. Spec coverage:**
- Mode FSM (NAVIGATE/INSERT/MODAL) → Task 1
- Global hotkey registry → Task 2
- Cell-cursor grid with inline editing → Task 3
- Status bar mode display → Task 4
- Sale bill entry integration → Task 5

**2. Placeholder scan:** No TODOs, TBDs, or missing code blocks. Every step has exact source code.

**3. Type consistency:**
- `AppMode` imported from `types/keyboard.ts` in both `MargTable.tsx` and `StatusBar.tsx`
- `CellCursor`, `SearchResult` imported from `types/table.ts` in `MargTable.tsx` and `SaleBillEntryScreen.tsx`
- `onModeChange` callback matches `setMode` signature `(mode: AppMode) => void`
- `mode` prop consumed by `StatusBar` and `MargTable` both type-checked against `AppMode`
