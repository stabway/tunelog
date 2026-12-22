import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { AlbumCard, ArtistCard, TrackRow } from "../components/Cards";
import { useSearchStore } from "../stores/searchStore";

export default function SearchPage() {
  const [params] = useSearchParams();
  const q = params.get("q") ?? "";
  const { tab, query, results, loading, loadingMore, error, searched, pages, totalPages, runSearch, loadMore } =
    useSearchStore();

  useEffect(() => {
    if (!q) return;
    runSearch(q, useSearchStore.getState().tab);
  }, [q]);

  if (!q) return <p className="muted">Type a query above and hit Search.</p>;

  const resultKey = tab === "artist" ? "artists" : tab === "album" ? "albums" : "tracks";
  const hasMore = pages[tab] > 0 && pages[tab] < totalPages[tab] && results[resultKey].length > 0;

  return (
    <>
      {error && <p className="error">{error}</p>}
      {loading && <p className="muted">Searching... {tab}…</p>}

      {searched && !loading && !error && (
        <section>
          <h2>Results for “{query}”</h2>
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
            <p className="muted">Nothing found.</p>
          )}
          {hasMore && (
            <button className="mt-4 w-full rounded-lg border border-edge px-4 py-2 text-sm text-muted transition-colors hover:border-accent hover:text-fg disabled:opacity-50" onClick={loadMore} disabled={loadingMore}>
              {loadingMore ? "Loading…" : "Load more"}
            </button>
          )}
        </section>
      )}
    </>
  );
}
