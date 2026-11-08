import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Playlist, PlaylistTrack } from "../types";

interface PlaylistsState {
  playlists: Playlist[];
  /** track waiting to be assigned to a playlist (set by the "+" button) */
  pendingTrack: PlaylistTrack | null;

  setPendingTrack: (t: PlaylistTrack | null) => void;
  createPlaylist: (name: string) => string;
  deletePlaylist: (id: string) => void;
  renamePlaylist: (id: string, name: string) => void;
  addTrack: (playlistId: string, track: PlaylistTrack) => void;
  removeTrack: (playlistId: string, index: number) => void;
  /** move a track up (-1) or down (+1) inside its playlist */
  moveTrack: (playlistId: string, index: number, dir: -1 | 1) => void;
}

export const usePlaylistsStore = create<PlaylistsState>()(
  persist(
    (set) => ({
      playlists: [],
      pendingTrack: null,

      setPendingTrack: (t) => set({ pendingTrack: t }),

      createPlaylist: (name) => {
        const id = crypto.randomUUID();
        set((s) => ({ playlists: [...s.playlists, { id, name, tracks: [] }] }));
        return id;
      },

      deletePlaylist: (id) =>
        set((s) => ({ playlists: s.playlists.filter((p) => p.id !== id) })),

      renamePlaylist: (id, name) =>
        set((s) => ({
          playlists: s.playlists.map((p) => (p.id === id ? { ...p, name } : p)),
        })),

      addTrack: (playlistId, track) =>
        set((s) => ({
          playlists: s.playlists.map((p) =>
            p.id === playlistId &&
            !p.tracks.some((t) => t.name === track.name && t.artist === track.artist)
              ? { ...p, tracks: [...p.tracks, track] }
              : p
          ),
        })),

      removeTrack: (playlistId, index) =>
        set((s) => ({
          playlists: s.playlists.map((p) =>
            p.id === playlistId ? { ...p, tracks: p.tracks.filter((_, i) => i !== index) } : p
          ),
        })),

      moveTrack: (playlistId, index, dir) =>
        set((s) => ({
          playlists: s.playlists.map((p) => {
            if (p.id !== playlistId) return p;
            const to = index + dir;
            if (to < 0 || to >= p.tracks.length) return p;
            const tracks = [...p.tracks];
            [tracks[index], tracks[to]] = [tracks[to], tracks[index]];
            return { ...p, tracks };
          }),
        })),
    }),
    {
      name: "tunelog-playlists", // same key the old context used — existing data carries over
      partialize: (s) => ({ playlists: s.playlists }), // never persist transient UI state
    }
  )
);
