import { create } from "zustand";
import { searchAlbums, searchArtists, searchTracks } from "../api/lastfm";
import type { Album, Artist, SearchTab, Track } from "../types";

interface ChartsFilters {
  mode: "global" | "country";
  country: string;
  chartTab: "artists" | "tracks";
}

interface SearchState {
  tab: SearchTab;
  query: string;
  searched: boolean;
  loading: boolean;
  error: string;
  results: { artists: Artist[]; albums: Album[]; tracks: Track[] };
  charts: ChartsFilters;

  setTab: (t: SearchTab) => void;
  setQuery: (q: string) => void;
  setChartsMode: (m: ChartsFilters["mode"]) => void;
  setChartsCountry: (c: string) => void;
  setChartsTab: (t: ChartsFilters["chartTab"]) => void;
  runSearch: (q: string, tab: SearchTab) => Promise<void>;
  reset: () => void;
}

const initialResults = { artists: [] as Artist[], albums: [] as Album[], tracks: [] as Track[] };

export const useSearchStore = create<SearchState>()((set, get) => ({
  tab: "artist",
  query: "",
  searched: false,
  loading: false,
  error: "",
  results: initialResults,
  charts: { mode: "global", country: "Ukraine", chartTab: "artists" },

  setTab: (t) => set({ tab: t }),
  setQuery: (q) => set({ query: q }),
  setChartsMode: (m) => set((s) => ({ charts: { ...s.charts, mode: m } })),
  setChartsCountry: (c) => set((s) => ({ charts: { ...s.charts, country: c } })),
  setChartsTab: (t) => set((s) => ({ charts: { ...s.charts, chartTab: t } })),

  runSearch: async (q, tab) => {
    set({ loading: true, error: "", query: q, searched: true });
    try {
      if (tab === "artist") {
        set({ results: { ...get().results, artists: await searchArtists(q) } });
      } else if (tab === "album") {
        set({ results: { ...get().results, albums: await searchAlbums(q) } });
      } else {
        set({ results: { ...get().results, tracks: await searchTracks(q) } });
      }
    } catch (e) {
      set({ error: (e as Error).message });
    } finally {
      set({ loading: false });
    }
  },

  reset: () => set({ query: "", searched: false, error: "", loading: false, results: initialResults }),
}));
