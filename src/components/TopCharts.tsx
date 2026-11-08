import { useEffect, useState } from "react";
import { getTopArtists, getTopArtistsByCountry, getTopTracks, getTopTracksByCountry } from "../api/lastfm";
import { useSearchStore } from "../stores/searchStore";
import type { Artist, Track } from "../types";
import { ArtistCard, TrackRow } from "./Cards";

const COUNTRIES = ["Ukraine", "United States", "United Kingdom", "Germany", "Poland", "France", "Japan", "Brazil"];

function sortByListenersDesc(artists: Artist[]) {
  return artists
    .slice()
    .sort((a, b) => Number(b.listeners ?? 0) - Number(a.listeners ?? 0));
}

export default function TopCharts() {
  const { mode, country, chartTab } = useSearchStore((s) => s.charts);
  const setChartsMode = useSearchStore((s) => s.setChartsMode);
  const setChartsCountry = useSearchStore((s) => s.setChartsCountry);
  const setChartsTab = useSearchStore((s) => s.setChartsTab);

  const [artists, setArtists] = useState<Artist[]>([]);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const paramsKey = `${mode}|${country}|${chartTab}`;
  const [prevKey, setPrevKey] = useState(paramsKey);
  if (prevKey !== paramsKey) {
    setPrevKey(paramsKey);
    setLoading(true);
    setError("");
  }

  useEffect(() => {
    let cancelled = false;
    const load = chartTab === "artists"
      ? mode === "global" ? getTopArtists(20) : getTopArtistsByCountry(country, 20)
      : mode === "global" ? getTopTracks(20) : getTopTracksByCountry(country, 20);
    load
      .then((data) => {
        if (cancelled) return;
        if (chartTab === "artists") setArtists(sortByListenersDesc(data as Artist[]));
        else setTracks(data as Track[]);
      })
      .catch((e) => !cancelled && setError(e.message))
      .finally(() => !cancelled && setLoading(false));
    return () => { cancelled = true; };
  }, [mode, country, chartTab]);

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
    </section>
  );
}
