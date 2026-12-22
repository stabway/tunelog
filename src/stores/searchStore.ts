import { create } from "zustand";
import { searchAlbums, searchArtists, searchTracks } from "../api/lastfm";
import type { Album, Artist, SearchTab, Track } from "../types";

interface ChartsFilters {
  mode: "global" | "country";
  country: string;
  chartTab: "artists" | "tracks";
}

const LIMIT = 20;

const RESULT_KEY: Record<SearchTab, "artists" | "albums" | "tracks"> = {
  artist: "artists",
  album: "albums",
  track: "tracks",
};

interface SearchState {
  tab: SearchTab;
  query: string;
  searched: boolean;
  loading: boolean;
  loadingMore: boolean;
  error: string;
  results: { artists: Artist[]; albums: Album[]; tracks: Track[] };
  /** last loaded page per tab (0 = not loaded yet) */
  pages: Record<SearchTab, number>;
  totalPages: Record<SearchTab, number>;
  charts: ChartsFilters;

  setTab: (t: SearchTab) => void;
  setQuery: (q: string) => void;
  setChartsMode: (m: ChartsFilters["mode"]) => void;
  setChartsCountry: (c: string) => void;
  setChartsTab: (t: ChartsFilters["chartTab"]) => void;
  runSearch: (q: string, tab: SearchTab) => Promise<void>;
  loadMore: () => Promise<void>;
  reset: () => void;
}

const initialResults = { artists: [] as Artist[], albums: [] as Album[], tracks: [] as Track[] };
const initialPages: Record<SearchTab, number> = { artist: 0, album: 0, track: 0 };
const initialTotalPages: Record<SearchTab, number> = { artist: 1, album: 1, track: 1 };

export const useSearchStore = create<SearchState>()((set, get) => ({
  tab: "artist",
  query: "",
  searched: false,
  loading: false,
  loadingMore: false,
  error: "",
  results: initialResults,
  pages: initialPages,
  totalPages: initialTotalPages,
  charts: { mode: "global", country: "Ukraine", chartTab: "artists" },

  setTab: (t) => set({ tab: t }),
  setQuery: (q) => set({ query: q }),
  setChartsMode: (m) => set((s) => ({ charts: { ...s.charts, mode: m } })),
  setChartsCountry: (c) => set((s) => ({ charts: { ...s.charts, country: c } })),
  setChartsTab: (t) => set((s) => ({ charts: { ...s.charts, chartTab: t } })),

  runSearch: async (q, tab) => {
    const resKey = RESULT_KEY[tab];
    // already have results for this exact query/tab — keep accumulated pages
    if (
      get().query === q &&
      get().pages[tab] > 0 &&
      get().results[resKey].length > 0 &&
      !get().loading
    ) {
      return;
    }
    set({ loading: true, error: "", query: q, searched: true });
    try {
      if (tab === "artist") {
        const r = await searchArtists(q, 1, LIMIT);
        set((s) => ({
          results: { ...s.results, artists: r.items },
          pages: { ...s.pages, artist: 1 },
          totalPages: { ...s.totalPages, artist: r.totalPages },
        }));
      } else if (tab === "album") {
        const r = await searchAlbums(q, 1, LIMIT);
        set((s) => ({
          results: { ...s.results, albums: r.items },
          pages: { ...s.pages, album: 1 },
          totalPages: { ...s.totalPages, album: r.totalPages },
        }));
      } else {
        const r = await searchTracks(q, 1, LIMIT);
        set((s) => ({
          results: { ...s.results, tracks: r.items },
          pages: { ...s.pages, track: 1 },
          totalPages: { ...s.totalPages, track: r.totalPages },
        }));
      }
    } catch (e) {
      set({ error: (e as Error).message });
    } finally {
      set({ loading: false });
    }
  },

  loadMore: async () => {
    const { tab, query, pages, totalPages, loadingMore } = get();
    if (!query || loadingMore || pages[tab] === 0 || pages[tab] >= totalPages[tab]) return;
    const next = pages[tab] + 1;
    set({ loadingMore: true, error: "" });
    try {
      if (tab === "artist") {
        const r = await searchArtists(query, next, LIMIT);
        set((s) => ({
          results: { ...s.results, artists: [...s.results.artists, ...r.items] },
          pages: { ...s.pages, artist: next },
          totalPages: { ...s.totalPages, artist: r.totalPages },
        }));
      } else if (tab === "album") {
        const r = await searchAlbums(query, next, LIMIT);
        set((s) => ({
          results: { ...s.results, albums: [...s.results.albums, ...r.items] },
          pages: { ...s.pages, album: next },
          totalPages: { ...s.totalPages, album: r.totalPages },
        }));
      } else {
        const r = await searchTracks(query, next, LIMIT);
        set((s) => ({
          results: { ...s.results, tracks: [...s.results.tracks, ...r.items] },
          pages: { ...s.pages, track: next },
          totalPages: { ...s.totalPages, track: r.totalPages },
        }));
      }
    } catch (e) {
      set({ error: (e as Error).message });
    } finally {
      set({ loadingMore: false });
    }
  },

  reset: () =>
    set({
      query: "",
      searched: false,
      error: "",
      loading: false,
      loadingMore: false,
      results: initialResults,
      pages: initialPages,
      totalPages: initialTotalPages,
    }),
}));
