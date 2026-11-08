import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface HistoryEntry {
  kind: "artist" | "album" | "track";
  name: string;
  artist?: string;
  at: number;
}

const MAX_ENTRIES = 30;

interface HistoryState {
  entries: HistoryEntry[];
  add: (e: Omit<HistoryEntry, "at">) => void;
  clear: () => void;
}

export const useHistoryStore = create<HistoryState>()(
  persist(
    (set) => ({
      entries: [],
      add: (e) =>
        set((s) => ({
          entries: [
            { ...e, at: Date.now() },
            // drop the older duplicate of the same entity, keep the list bounded
            ...s.entries
              .filter((x) => !(x.kind === e.kind && x.name === e.name && x.artist === e.artist))
              .slice(0, MAX_ENTRIES - 1),
          ],
        })),
      clear: () => set({ entries: [] }),
    }),
    { name: "tunelog-history" }
  )
);
