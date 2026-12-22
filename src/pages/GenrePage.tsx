import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getTopAlbumsByTag } from "../api/lastfm";
import { AlbumCard } from "../components/Cards";
import type { Album } from "../types";

const LIMIT = 20;

export default function GenrePage() {
  const { tag = "" } = useParams();
  const [albums, setAlbums] = useState<Album[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");

  // switching tags resets accumulated pages
  const [prevTag, setPrevTag] = useState(tag);
  if (prevTag !== tag) {
    setPrevTag(tag);
    setAlbums([]);
    setPage(0);
    setTotalPages(1);
    setError("");
    setLoading(true);
  }

  useEffect(() => {
    if (!tag || page > 0) return;
    let cancelled = false;
    setLoading(true);
    setError("");
    getTopAlbumsByTag(tag, LIMIT, 1)
      .then((r) => {
        if (cancelled) return;
        setAlbums(r.items);
        setPage(1);
        setTotalPages(r.totalPages);
      })
      .catch((e) => !cancelled && setError(e.message))
      .finally(() => !cancelled && setLoading(false));
    return () => { cancelled = true; };
  }, [tag, page]);

  const loadMore = () => {
    const next = page + 1;
    if (!tag || loadingMore || page === 0 || next > totalPages) return;
    let cancelled = false;
    setLoadingMore(true);
    setError("");
    getTopAlbumsByTag(tag, LIMIT, next)
      .then((r) => {
        if (cancelled) return;
        setAlbums((s) => [...s, ...r.items]);
        setPage(next);
        setTotalPages(r.totalPages);
      })
      .catch((e) => !cancelled && setError(e.message))
      .finally(() => !cancelled && setLoadingMore(false));
  };

  return (
    <section>
      <h2>Genre: {tag}</h2>
      {error && <p className="error">{error}</p>}
      {loading && <p className="muted">Loading…</p>}
      {!loading && !error && albums.length === 0 && <p className="muted">No albums found for this tag.</p>}
      {albums.length > 0 && (
        <>
          <div className="grid">
            {albums.map((a) => (
              <AlbumCard key={(typeof a.artist === "string" ? a.artist : a.artist?.name ?? "") + a.name} album={a} />
            ))}
          </div>
          {page < totalPages && (
            <button className="mt-4 w-full rounded-lg border border-edge px-4 py-2 text-sm text-muted transition-colors hover:border-accent hover:text-fg disabled:opacity-50" onClick={loadMore} disabled={loadingMore}>
              {loadingMore ? "Loading…" : "Load more"}
            </button>
          )}
        </>
      )}
    </section>
  );
}
