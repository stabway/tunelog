import { useEffect, useState } from "react";
import { getTopArtists, getTopArtistsByCountry, getTopTracks, getTopTracksByCountry, type Page } from "../api/lastfm";
import { useSearchStore } from "../stores/searchStore";
import type { Artist, Track } from "../types";
import { ArtistCard, TrackRow } from "./Cards";

const COUNTRIES = ["Ukraine", "United States", "United Kingdom", "Germany", "Poland", "France", "Japan", "Brazil"];
const LIMIT = 20;
type ChartTab = "artists" | "tracks";

function sortByListenersDesc(artists: Artist[]) {
  return artists
    .slice()
    .sort((a, b) => Number(b.listeners ?? 0) - Number(a.listeners ?? 0));
}

function fetchCharts(mode: "global" | "country", country: string, tab: ChartTab, page: number): Promise<Page<Artist | Track>> {
  return tab === "artists"
    ? mode === "global" ? getTopArtists(page, LIMIT) : getTopArtistsByCountry(country, page, LIMIT)
    : mode === "global" ? getTopTracks(page, LIMIT) : getTopTracksByCountry(country, page, LIMIT);
}

export default function TopCharts() {
  const { mode, country, chartTab } = useSearchStore((s) => s.charts);
  const setChartsMode = useSearchStore((s) => s.setChartsMode);
  const setChartsCountry = useSearchStore((s) => s.setChartsCountry);
  const setChartsTab = useSearchStore((s) => s.setChartsTab);

  const [artists, setArtists] = useState<Artist[]>([]);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [page, setPage] = useState<Record<ChartTab, number>>({ artists: 0, tracks: 0 });
  const [totalPages, setTotalPages] = useState<Record<ChartTab, number>>({ artists: 1, tracks: 1 });
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");

  // switching global/country resets both tabs' accumulated pages
  const filtersKey = `${mode}|${country}`;
  const [prevFiltersKey, setPrevFiltersKey] = useState(filtersKey);
  if (prevFiltersKey !== filtersKey) {
    setPrevFiltersKey(filtersKey);
    setArtists([]);
    setTracks([]);
    setPage({ artists: 0, tracks: 0 });
    setTotalPages({ artists: 1, tracks: 1 });
    setError("");
    setLoading(true);
  }

  useEffect(() => {
    if (page[chartTab] > 0) return; // already loaded — keep accumulated results
    let cancelled = false;
    setLoading(true);
    setError("");
    fetchCharts(mode, country, chartTab, 1)
      .then((r) => {
        if (cancelled) return;
        if (chartTab === "artists") setArtists(sortByListenersDesc(r.items as Artist[]));
        else setTracks(r.items as Track[]);
        setPage((s) => ({ ...s, [chartTab]: 1 }));
        setTotalPages((s) => ({ ...s, [chartTab]: r.totalPages }));
      })
      .catch((e) => !cancelled && setError(e.message))
      .finally(() => !cancelled && setLoading(false));
    return () => { cancelled = true; };
  }, [mode, country, chartTab, page]);

  const loadMore = () => {
    const next = page[chartTab] + 1;
    if (loadingMore || page[chartTab] === 0 || next > totalPages[chartTab]) return;
    let cancelled = false;
    setLoadingMore(true);
    setError("");
    fetchCharts(mode, country, chartTab, next)
      .then((r) => {
        if (cancelled) return;
        if (chartTab === "artists") setArtists((s) => sortByListenersDesc([...s, ...(r.items as Artist[])]));
        else setTracks((s) => [...s, ...(r.items as Track[])]);
        setPage((s) => ({ ...s, [chartTab]: next }));
        setTotalPages((s) => ({ ...s, [chartTab]: r.totalPages }));
      })
      .catch((e) => !cancelled && setError(e.message))
      .finally(() => !cancelled && setLoadingMore(false));
  };

  return (
    <section>
      <div className="section-head">
        <h2>Top charts</h2>
        <div className="tabs">
          <button className={mode === "global" ? "tab active" : "tab"} onClick={() => setChartsMode("global")}>Global</button>
          <button className={mode === "country" ? "tab active" : "tab"} onClick={() => setChartsMode("country")}>By country</button>
        </div>
        {mode === "country" && (
          <select value={country} onChange={(e) => setChartsCountry(e.target.value)}>
            {COUNTRIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        )}
        <div className="tabs">
          <button className={chartTab === "artists" ? "tab active" : "tab"} onClick={() => setChartsTab("artists")}>Artists</button>
          <button className={chartTab === "tracks" ? "tab active" : "tab"} onClick={() => setChartsTab("tracks")}>Tracks</button>
        </div>
      </div>
      {loading && <p className="muted">Loading…</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && chartTab === "artists" && (
        <div className="grid">
          {artists.map((a, i) => (
            <ArtistCard key={a.name} artist={a} rank={i + 1} />
          ))}
        </div>
      )}
      {!loading && !error && chartTab === "tracks" && (
        <div className="track-list">
          {tracks.map((t, i) => (
            <TrackRow key={t.name + i} track={t} rank={i + 1} />
          ))}
        </div>
      )}
      {!loading && !error && page[chartTab] > 0 && page[chartTab] < totalPages[chartTab] && (
        <button className="mt-4 w-full rounded-lg border border-edge px-4 py-2 text-sm text-muted transition-colors hover:border-accent hover:text-fg disabled:opacity-50" onClick={loadMore} disabled={loadingMore}>
          {loadingMore ? "Loading…" : "Load more"}
        </button>
      )}
    </section>
  );
}
