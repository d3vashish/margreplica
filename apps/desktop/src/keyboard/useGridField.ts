import { useRef, useState, useCallback, useEffect } from 'react';
import { useFieldRegistration } from './KeyboardProvider';
import type { FieldAction } from './types';

interface UseGridFieldOptions {
  scopeId: string;
  id: string;
  group: string;
  order: number;
  rowCount: number;
  colCount: number;
  /** Return the <input> element for a given cell. Used for focus management. */
  getCellInput: (row: number, col: number) => HTMLElement | null;
  onCellChange: (row: number, col: number) => void;
  onEnterCell?: (row: number, col: number) => boolean | void;
  onF6?: (row: number, col: number) => boolean | void;
}

export function useGridField(options: UseGridFieldOptions) {
  const ref = useRef<HTMLElement>(null);
  const [row, setRow] = useState(0);
  const [col, setCol] = useState(0);

  // Clamp row when rowCount changes (e.g. row deleted)
  useEffect(() => {
    if (options.rowCount === 0) return;
    if (row >= options.rowCount) {
      const clamped = options.rowCount - 1;
      setRow(clamped);
      options.onCellChange(clamped, col);
    }
  }, [options.rowCount]); // eslint-disable-line react-hooks/exhaustive-deps

  // Focus the actual input in the active cell whenever row/col changes OR rowCount changes
  useEffect(() => {
    if (options.rowCount === 0) return;
    const safeRow = Math.min(row, options.rowCount - 1);
    const el = options.getCellInput(safeRow, col);
    if (el && document.contains(el)) {
      requestAnimationFrame(() => {
        el.focus({ preventScroll: true });
      });
    }
  }, [row, col, options.rowCount, options.getCellInput]);

  const moveTo = useCallback(
    (newRow: number, newCol: number) => {
      const clampedRow = Math.max(0, Math.min(options.rowCount - 1, newRow));
      const clampedCol = Math.max(0, Math.min(options.colCount - 1, newCol));
      setRow(clampedRow);
      setCol(clampedCol);
      options.onCellChange(clampedRow, clampedCol);
    },
    [options.rowCount, options.colCount, options.onCellChange]
  );

  const move = useCallback(
    (dr: number, dc: number) => {
      moveTo(row + dr, col + dc);
    },
    [row, col, moveTo]
  );

  useFieldRegistration(options.scopeId, {
    id: options.id,
    group: options.group,
    type: 'grid',
    order: options.order,
    ref,
    actions: {
      onArrowDown: () => {
        if (row < options.rowCount - 1) {
          move(1, 0);
          return true;
        }
        return false;
      },
      onArrowUp: () => {
        if (row > 0) {
          move(-1, 0);
          return true;
        }
        return false;
      },
      onArrowRight: () => {
        if (col < options.colCount - 1) {
          move(0, 1);
          return true;
        }
        return false;
      },
      onArrowLeft: () => {
        if (col > 0) {
          move(0, -1);
          return true;
        }
        return false;
      },
      onEnter: () => {
        return options.onEnterCell?.(row, col) ?? false;
      },
      onF6: () => {
        return options.onF6?.(row, col) ?? false;
      },
    } satisfies FieldAction,
  });

  return { ref, row, col, move, moveTo, setRow, setCol };
}
