import { useState, useCallback, useEffect, useRef, forwardRef, useImperativeHandle } from "react";
import { useGridNav } from "../../hooks/useGridNav";
import { api } from "../../lib/api";
import "../../styles/sale-item-grid.css";

const COLUMNS = ["itemCode", "batch", "qty", "free", "rate", "disc"];

interface ItemMaster {
  id: number;
  code: string | null;
  name: string;
  mrp: string | null;
  saleRate: string | null;
  gstRate: string | null;
}

interface BatchMaster {
  id: number;
  itemId: number;
  batchNo: string | null;
  expiryDate: string | null;
  quantity: string | null;
  mrp: string | null;
  purchaseRate: string | null;
}

interface SaleLine {
  id: string;
  itemId: number | null;
  itemCode: string;
  itemName: string;
  batchId: number | null;
  batch: string;
  expiryDate: string;
  qty: string;
  free: string;
  rate: string;
  mrp: string;
  disc: string;
  gstRate: string;
  taxable: number;
  cgstAmt: number;
  sgstAmt: number;
  amount: number;
}

const blankLine = (): SaleLine => ({
  id: crypto.randomUUID(),
  itemId: null,
  itemCode: "",
  itemName: "",
  batchId: null,
  batch: "",
  expiryDate: "",
  qty: "",
  free: "",
  rate: "",
  mrp: "",
  disc: "",
  gstRate: "0",
  taxable: 0,
  cgstAmt: 0,
  sgstAmt: 0,
  amount: 0,
});

function recalc(line: SaleLine): SaleLine {
  const qty = parseFloat(line.qty) || 0;
  const rate = parseFloat(line.rate) || 0;
  const disc = parseFloat(line.disc) || 0;
  const gstRate = parseFloat(line.gstRate) || 0;
  const taxable = +(qty * rate * (1 - disc / 100)).toFixed(2);
  const cgstAmt = +(taxable * gstRate / 200).toFixed(2);
  const sgstAmt = +(taxable * gstRate / 200).toFixed(2);
  const amount = +(taxable + cgstAmt + sgstAmt).toFixed(2);
  return { ...line, taxable, cgstAmt, sgstAmt, amount };
}

// ── Item Code Cell with typeahead dropdown ──────────────

function ItemCodeCell({
  value,
  setRef,
  onChange,
  onSelectItem,
  onGridKeyDown,
}: {
  value: string;
  setRef: (el: HTMLElement | null) => void;
  onChange: (value: string) => void;
  onSelectItem: (item: ItemMaster) => void;
  onGridKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
}) {
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const [items, setItems] = useState<ItemMaster[]>([]);
  const timerRef = useRef<number>(0);

  useEffect(() => {
    if (!value || value.length < 1) { setItems([]); return; }
    clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      api.items.list(value).then(setItems).catch(() => setItems([]));
    }, 200);
    return () => clearTimeout(timerRef.current);
  }, [value]);

  const matches = items.slice(0, 8);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (open && matches.length) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setHighlight((h) => Math.min(h + 1, matches.length - 1));
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setHighlight((h) => Math.max(h - 1, 0));
        return;
      }
      if (e.key === "Enter") {
        e.preventDefault();
        onSelectItem(matches[highlight]);
        setOpen(false);
        return;
      }
      if (e.key === "Escape") {
        setOpen(false);
        return;
      }
    }
    onGridKeyDown(e);
  };

  return (
    <div className="marg-grid-item-cell">
      <input
        ref={setRef as any}
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
          setHighlight(0);
        }}
        onKeyDown={handleKeyDown}
        onFocus={() => { if (value.length > 0) setOpen(true); }}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        className="marg-grid-cell-input"
        placeholder="Code / name"
        autoComplete="off"
      />
      {open && matches.length > 0 && (
        <ul className="marg-grid-dropdown">
          {matches.map((m, i) => (
            <li key={m.id}
              className={`marg-grid-dropdown-item ${i === highlight ? "selected" : ""}`}
              onMouseDown={(ev) => { ev.preventDefault(); onSelectItem(matches[i]); setOpen(false); }}>
              <span className="marg-grid-dropdown-code">{m.code || ""}</span>
              <span>{m.name}</span>
              <span className="marg-grid-dropdown-rate">MRP {m.mrp || "0"}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ── Batch Cell with dropdown ─────────────────────────────

function BatchCell({
  value,
  itemId,
  setRef,
  onChange,
  onSelectBatch,
  onGridKeyDown,
}: {
  value: string;
  itemId: number | null;
  setRef: (el: HTMLElement | null) => void;
  onChange: (value: string) => void;
  onSelectBatch: (batch: BatchMaster) => void;
  onGridKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
}) {
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const [batches, setBatches] = useState<BatchMaster[]>([]);

  useEffect(() => {
    if (!itemId) { setBatches([]); return; }
    api.stock.batches(undefined, itemId).then(setBatches).catch(() => setBatches([]));
  }, [itemId]);

  const filtered = value
    ? batches.filter((b) => (b.batchNo || "").toLowerCase().includes(value.toLowerCase()))
    : batches;

  const matches = filtered.slice(0, 8);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (open && matches.length) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setHighlight((h) => Math.min(h + 1, matches.length - 1));
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setHighlight((h) => Math.max(h - 1, 0));
        return;
      }
      if (e.key === "Enter") {
        e.preventDefault();
        onSelectBatch(matches[highlight]);
        setOpen(false);
        return;
      }
      if (e.key === "Escape") {
        setOpen(false);
        return;
      }
    }
    onGridKeyDown(e);
  };

  return (
    <div className="marg-grid-item-cell">
      <input
        ref={setRef as any}
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          if (itemId && !open) setOpen(true);
          setHighlight(0);
        }}
        onKeyDown={handleKeyDown}
        onFocus={() => { if (itemId && batches.length) setOpen(true); }}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        className="marg-grid-cell-input"
        placeholder="Batch"
        autoComplete="off"
        disabled={!itemId}
      />
      {open && matches.length > 0 && (
        <ul className="marg-grid-dropdown">
          {matches.map((m, i) => (
            <li key={m.id}
              className={`marg-grid-dropdown-item ${i === highlight ? "selected" : ""}`}
              onMouseDown={(ev) => { ev.preventDefault(); onSelectBatch(matches[i]); setOpen(false); }}>
              <span className="marg-grid-dropdown-code">{m.batchNo || "—"}</span>
              <span>Exp: {m.expiryDate || "—"}</span>
              <span>Qty: {m.quantity || "0"}</span>
              <span className="marg-grid-dropdown-rate">MRP {m.mrp || "0"}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ── Sale Item Grid ──────────────────────────────────────

export interface SaleItemGridProps {
  customerName?: string;
  date?: string;
}

export interface SaleItemGridHandle {
  getRows: () => SaleLine[];
  getTotals: () => { qty: number; free: number; amount: number };
}

export const SaleItemGrid = forwardRef<SaleItemGridHandle, SaleItemGridProps>(function SaleItemGrid({ customerName, date }, ref) {
  const [rows, setRows] = useState<SaleLine[]>([blankLine()]);
  const { setRef, focusCell, onKeyDown } = useGridNav(COLUMNS);

  useImperativeHandle(ref, () => ({
    getRows: () => rows,
    getTotals: () => rows.reduce(
      (acc, r) => ({
        qty: acc.qty + (parseFloat(r.qty) || 0),
        free: acc.free + (parseFloat(r.free) || 0),
        amount: acc.amount + r.amount,
      }),
      { qty: 0, free: 0, amount: 0 }
    ),
  }));

  // Auto-focus first cell on mount (retry until ref is available)
  useEffect(() => {
    let attempts = 0;
    const tryFocus = () => {
      const ok = focusCell(0, "itemCode");
      if (!ok && attempts < 10) {
        attempts++;
        requestAnimationFrame(tryFocus);
      }
    };
    requestAnimationFrame(tryFocus);
  }, [focusCell]);

  const updateField = (rowIdx: number, field: keyof SaleLine, value: string) => {
    setRows((prev) => {
      const next = [...prev];
      next[rowIdx] = recalc({ ...next[rowIdx], [field]: value });
      return next;
    });
  };

  const selectItem = (rowIdx: number, item: ItemMaster) => {
    setRows((prev) => {
      const next = [...prev];
      next[rowIdx] = recalc({
        ...next[rowIdx],
        itemId: item.id,
        itemCode: item.code || "",
        itemName: item.name,
        mrp: item.mrp || "0",
        rate: item.saleRate || "0",
        gstRate: item.gstRate || "0",
        batchId: null,
        batch: "",
        expiryDate: "",
      });
      return next;
    });
    requestAnimationFrame(() => focusCell(rowIdx, "batch"));
  };

  const selectBatch = (rowIdx: number, batch: BatchMaster) => {
    setRows((prev) => {
      const next = [...prev];
      next[rowIdx] = recalc({
        ...next[rowIdx],
        batchId: batch.id,
        batch: batch.batchNo || "",
        expiryDate: batch.expiryDate || "",
        mrp: batch.mrp || next[rowIdx].mrp,
        rate: batch.purchaseRate || next[rowIdx].rate,
      });
      return next;
    });
    requestAnimationFrame(() => focusCell(rowIdx, "qty"));
  };

  const commitRow = useCallback(
    (rowIdx: number) => {
      setRows((prev) => {
        if (rowIdx === prev.length - 1 && prev[rowIdx].itemId) {
          return [...prev, blankLine()];
        }
        return prev;
      });
      requestAnimationFrame(() => focusCell(rowIdx + 1, COLUMNS[0]));
    },
    [focusCell]
  );

  const deleteRow = useCallback((rowIdx: number) => {
    setRows((prev) => {
      if (prev.length <= 1) return prev;
      const next = prev.filter((_, i) => i !== rowIdx);
      return next.length === 0 ? [blankLine()] : next;
    });
  }, []);

  const totals = rows.reduce(
    (acc, r) => ({
      qty: acc.qty + (parseFloat(r.qty) || 0),
      free: acc.free + (parseFloat(r.free) || 0),
      amount: acc.amount + r.amount,
    }),
    { qty: 0, free: 0, amount: 0 }
  );

  return (
    <div className="marg-sale-grid-wrapper">
      <table className="marg-sale-grid">
        <thead>
          <tr>
            <th className="marg-grid col-sno">#</th>
            <th style={{ minWidth: 180 }}>Item</th>
            <th style={{ minWidth: 120 }}>Batch</th>
            <th className="col-numeric" style={{ width: 60 }}>Qty</th>
            <th className="col-numeric" style={{ width: 50 }}>Free</th>
            <th className="col-numeric" style={{ width: 70 }}>Rate</th>
            <th className="col-numeric" style={{ width: 50 }}>Disc%</th>
            <th className="col-numeric" style={{ width: 80 }}>Amount</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIdx) => (
            <tr key={row.id} className={row.itemId ? "marg-grid-row-filled" : ""}>
              <td className="marg-grid col-sno">{rowIdx + 1}</td>
              <td>
                <ItemCodeCell
                  value={row.itemCode}
                  setRef={setRef(rowIdx, "itemCode")}
                  onChange={(v) => updateField(rowIdx, "itemCode", v)}
                  onSelectItem={(item) => selectItem(rowIdx, item)}
                  onGridKeyDown={onKeyDown(rowIdx, "itemCode", {
                    onRowComplete: () => commitRow(rowIdx),
                    onDeleteRow: () => deleteRow(rowIdx),
                  })}
                />
              </td>
              <td>
                <BatchCell
                  value={row.batch}
                  itemId={row.itemId}
                  setRef={setRef(rowIdx, "batch")}
                  onChange={(v) => updateField(rowIdx, "batch", v)}
                  onSelectBatch={(b) => selectBatch(rowIdx, b)}
                  onGridKeyDown={onKeyDown(rowIdx, "batch", {
                    onRowComplete: () => commitRow(rowIdx),
                    onDeleteRow: () => deleteRow(rowIdx),
                  })}
                />
              </td>
              {(["qty", "free", "rate", "disc"] as const).map((field) => (
                <td key={field}>
                  <input
                    ref={setRef(rowIdx, field) as any}
                    value={row[field]}
                    onChange={(e) => updateField(rowIdx, field, e.target.value)}
                    onKeyDown={onKeyDown(rowIdx, field, {
                      onRowComplete: () => commitRow(rowIdx),
                      onDeleteRow: () => deleteRow(rowIdx),
                    })}
                    className="marg-grid-cell-input col-numeric"
                    type="text"
                    inputMode="decimal"
                  />
                </td>
              ))}
              <td className="col-numeric marg-grid-amount">
                {row.amount.toFixed(2)}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="marg-grid-totals">
            <td colSpan={3}></td>
            <td className="col-numeric">{totals.qty}</td>
            <td className="col-numeric">{totals.free}</td>
            <td colSpan={2}></td>
            <td className="col-numeric">{totals.amount.toFixed(2)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
});
