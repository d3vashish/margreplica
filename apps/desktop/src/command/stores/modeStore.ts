import { create } from 'zustand';
import type { AppMode } from '../types';

interface ModeState {
  mode: AppMode;
  previousMode: AppMode | null;
  setMode: (mode: AppMode) => void;
  pushMode: (mode: AppMode) => void;
  popMode: () => void;
}

export const useModeStore = create<ModeState>((set, get) => ({
  mode: 'NAVIGATE',
  previousMode: null,
  setMode: (mode) => set({ mode }),
  pushMode: (mode) => {
    set((state) => ({ mode, previousMode: state.mode }));
  },
  popMode: () => {
    const prev = get().previousMode;
    if (prev) set({ mode: prev, previousMode: null });
  },
}));
