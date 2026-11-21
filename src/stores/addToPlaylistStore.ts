import { create } from "zustand";
import type { PlaylistTrack } from "../types";

interface AddToPlaylistState {
  track: PlaylistTrack | null;
  open: (t: PlaylistTrack) => void;
  close: () => void;
}

export const useAddToPlaylistStore = create<AddToPlaylistState>()((set) => ({
  track: null,
  open: (t) => set({ track: t }),
  close: () => set({ track: null }),
}));
