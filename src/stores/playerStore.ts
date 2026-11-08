import { create } from "zustand";
import type { Preview } from "../api/preview";

interface PlayerState {
  preview: Preview | null;
  isPlaying: boolean;
  current: number;
  duration: number;

  /** load a preview into the global player and start playing it */
  load: (p: Preview) => void;
  setPlaying: (v: boolean) => void;
  setProgress: (current: number, duration?: number) => void;
  resetProgress: () => void;
}

export const usePlayerStore = create<PlayerState>()((set) => ({
  preview: null,
  isPlaying: false,
  current: 0,
  duration: 30, // previews are ~30s; the real value arrives with metadata

  load: (p) => set({ preview: p, isPlaying: true, current: 0 }),
  setPlaying: (v) => set({ isPlaying: v }),
  setProgress: (current, duration) =>
    set((s) => ({ current, duration: duration ?? s.duration })),
  resetProgress: () => set({ current: 0, isPlaying: false }),
}));
