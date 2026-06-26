// Marg/Micropro-style grid entry:
//   Enter      → next field in row, or commit row if last field
//   Up/Down    → same column, prev/next row
//   Left/Right → prev/next field (only when cursor at start/end of text)
//   Alt+Delete → delete current row
//
// This is intentionally separate from KeyboardContext/useScreenHotkeys.
// Those handle named SCREEN-level actions (F4 search, F10 save) via scope
// inheritance. This hook handles raw per-input navigation inside a grid and
// never touches the scope stack — it just calls preventDefault() on the
// DOM event, so F-keys registered globally keep working untouched.

import { useRef, useCallback } from "react";

export type GridNavOptions = {
  onRowComplete?: (rowIndex: number) => void;
  onDeleteRow?: (rowIndex: number) => void;
};

export function useGridNav(columns: string[]) {
  const cellRefs = useRef(new Map<string, HTMLElement>());
  const cellKey = (row: number, field: string) => `${row}:${field}`;

  const setRef = useCallback(
    (row: number, field: string) => (el: HTMLElement | null) => {
      const k = cellKey(row, field);
      if (el) cellRefs.current.set(k, el);
      else cellRefs.current.delete(k);
    },
    []
  );

  const focusCell = useCallback((row: number, field: string) => {
    const el = cellRefs.current.get(cellKey(row, field));
    if (!el) return false;
    el.focus();
    if (el instanceof HTMLInputElement) el.select();
    return true;
  }, []);

  const onKeyDown = useCallback(
    (row: number, field: string, opts: GridNavOptions = {}) =>
      (e: React.KeyboardEvent<HTMLInputElement>) => {
        const colIdx = columns.indexOf(field);

        switch (e.key) {
          case "Enter": {
            e.preventDefault();
            if (colIdx === columns.length - 1) {
              opts.onRowComplete?.(row);
            } else {
              focusCell(row, columns[colIdx + 1]);
            }
            return;
          }
          case "ArrowUp":
            e.preventDefault();
            focusCell(row - 1, field);
            return;
          case "ArrowDown":
            e.preventDefault();
            focusCell(row + 1, field);
            return;
          case "ArrowLeft":
            if (e.currentTarget.selectionStart === 0 && colIdx > 0) {
              e.preventDefault();
              focusCell(row, columns[colIdx - 1]);
            }
            return;
          case "ArrowRight":
            if (
              e.currentTarget.selectionStart === e.currentTarget.value.length &&
              colIdx < columns.length - 1
            ) {
              e.preventDefault();
              focusCell(row, columns[colIdx + 1]);
            }
            return;
          case "Delete":
            if (e.altKey) {
              e.preventDefault();
              opts.onDeleteRow?.(row);
            }
            return;
        }
      },
    [columns, focusCell]
  );

  return { setRef, focusCell, onKeyDown };
}
