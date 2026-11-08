import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { PlaylistTrack } from "../types";

interface FavoritesState {
  tracks: PlaylistTrack[];
  toggle: (t: PlaylistTrack) => void;
  has: (t: PlaylistTrack) => boolean;
}

const sameTrack = (a: PlaylistTrack, b: PlaylistTrack) =>
  a.name === b.name && a.artist === b.artist;

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      tracks: [],
      toggle: (t) =>
        set((s) => ({
          tracks: s.tracks.some((x) => sameTrack(x, t))
            ? s.tracks.filter((x) => !sameTrack(x, t))
            : [...s.tracks, t],
        })),
      has: (t) => get().tracks.some((x) => sameTrack(x, t)),
    }),
    { name: "tunelog-favorites" }
  )
);
