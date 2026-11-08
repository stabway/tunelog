import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { AlbumCard, ArtistCard, TrackRow } from "../components/Cards";
import { useSearchStore } from "../stores/searchStore";

export default function SearchPage() {
  const [params] = useSearchParams();
  const q = params.get("q") ?? "";
  const { tab, query, results, loading, error, searched, runSearch } = useSearchStore();

  useEffect(() => {
    if (!q) return;
    runSearch(q, useSearchStore.getState().tab);
  }, [q]);

  if (!q) return <p className="muted">Type a query above and hit Search.</p>;

  return (
    <>
      {error && <p className="error">{error}</p>}
      {loading && <p className="muted">Шукаю... {tab}…</p>}

      {searched && !loading && !error && (
        <section>
          <h2>Результати по “{query}”</h2>
          {tab === "artist" && (
            <div className="grid">
              {results.artists.map((a) => (
                <ArtistCard key={a.name} artist={a} />
              ))}
            </div>
          )}
          {tab === "album" && (
            <div className="grid">
              {results.albums.map((a) => (
                <AlbumCard key={a.name + (typeof a.artist === "string" ? a.artist : a.artist?.name)} album={a} />
              ))}
            </div>
          )}
          {tab === "track" && (
            <div className="track-list">
              {results.tracks.map((t) => (
                <TrackRow key={t.name + (typeof t.artist === "string" ? t.artist : t.artist?.name)} track={t} />
              ))}
            </div>
          )}
          {((tab === "artist" && !results.artists.length) ||
            (tab === "album" && !results.albums.length) ||
            (tab === "track" && !results.tracks.length)) && (
            <p className="muted">Нічого не знайдено</p>
          )}
        </section>
      )}
    </>
  );
}
