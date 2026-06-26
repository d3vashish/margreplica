import { create } from 'zustand';
import type { Focusable } from '../types';

interface FocusState {
  items: Map<string, Focusable>;
  activeId: string | null;
  register: (item: Focusable) => void;
  unregister: (id: string) => void;
  focusById: (id: string) => void;
  focusNext: (section?: string) => void;
  focusPrev: (section?: string) => void;
  focusFirst: (section?: string) => void;
  focusLast: (section?: string) => void;
  getActive: () => Focusable | null;
  setActive: (id: string) => void;
}

function getSorted(items: Map<string, Focusable>, section?: string): Focusable[] {
  return Array.from(items.values())
    .filter((i) => !section || i.section === section)
    .filter((i) => {
      const el = i.el as HTMLInputElement;
      return !el.disabled;
    })
    .sort((a, b) => a.order - b.order);
}

export const useFocusStore = create<FocusState>((set, get) => ({
  items: new Map(),
  activeId: null,
  register: (item) => {
    const next = new Map(get().items);
    next.set(item.id, item);
    set({ items: next });
  },
  unregister: (id) => {
    const next = new Map(get().items);
    next.delete(id);
    set({ items: next });
  },
  focusById: (id) => {
    const item = get().items.get(id);
    if (item && typeof item.el.focus === 'function') {
      item.el.focus();
      if (item.type === 'text' || item.type === 'number') {
        const input = item.el as HTMLInputElement;
        if (input.select) input.select();
      }
      get().setActive(id);
    }
  },
  focusNext: (section) => {
    const sorted = getSorted(get().items, section);
    const active = document.activeElement as HTMLElement | null;
    const idx = sorted.findIndex((i) => i.el === active);
    const next = sorted[idx + 1] || sorted[0];
    if (next) get().focusById(next.id);
  },
  focusPrev: (section) => {
    const sorted = getSorted(get().items, section);
    const active = document.activeElement as HTMLElement | null;
    const idx = sorted.findIndex((i) => i.el === active);
    const prev = sorted[idx - 1] || sorted[sorted.length - 1];
    if (prev) get().focusById(prev.id);
  },
  focusFirst: (section) => {
    const sorted = getSorted(get().items, section);
    if (sorted[0]) get().focusById(sorted[0].id);
  },
  focusLast: (section) => {
    const sorted = getSorted(get().items, section);
    if (sorted.length) get().focusById(sorted[sorted.length - 1].id);
  },
  getActive: () => {
    const id = get().activeId;
    return id ? get().items.get(id) || null : null;
  },
  setActive: (id) => {
    set({ activeId: id });
  },
}));
