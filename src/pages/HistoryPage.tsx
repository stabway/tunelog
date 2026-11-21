import { useNavigate } from "react-router-dom";
import { toAlbum, toArtist, toTrack } from "../lib/nav";
import { useHistoryStore, type HistoryEntry } from "../stores/historyStore";

function timeAgo(at: number) {
  const s = Math.floor((Date.now() - at) / 1000);
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} h ago`;
  return `${Math.floor(h / 24)} d ago`;
}

const KIND_BADGE: Record<HistoryEntry["kind"], string> = {
  artist: "bg-accent/15 text-accent",
  album: "bg-edge text-fg",
  track: "bg-edge text-fg",
};

export default function HistoryPage() {
  const navigate = useNavigate();
  const entries = useHistoryStore((s) => s.entries);
  const clear = useHistoryStore((s) => s.clear);

  const go = (e: HistoryEntry) => {
    if (e.kind === "artist") navigate(toArtist(e.name));
    else if (e.kind === "album" && e.artist) navigate(toAlbum(e.artist, e.name));
    else if (e.kind === "track" && e.artist) navigate(toTrack(e.artist, e.name));
  };

  return (
    <section>
      <div className="mb-4 flex items-center gap-3">
        <h2 className="m-0 text-xl">History</h2>
        <span className="text-sm text-muted">{entries.length}</span>
        {entries.length > 0 && (
          <button className="link danger" onClick={clear}>clear all</button>
        )}
      </div>

      {entries.length === 0 ? (
        <p className="text-muted">Nothing here yet — artists, albums and tracks you open will show up in this list.</p>
      ) : (
        <div className="flex flex-col gap-2">
          {entries.map((e, i) => (
            <div
              key={`${e.kind}-${e.name}-${e.artist ?? ""}-${i}`}
              className="flex items-center gap-3 rounded-lg border border-edge bg-panel px-3 py-2"
            >
              <span className={`shrink-0 rounded px-2 py-0.5 text-xs font-semibold ${KIND_BADGE[e.kind]}`}>
                {e.kind}
              </span>
              <div className="min-w-0 flex-1">
                <button className="track-name" onClick={() => go(e)}>{e.name}</button>
                {e.artist && e.kind !== "artist" && (
                  <button className="link block" onClick={() => navigate(toArtist(e.artist!))}>
                    {e.artist}
                  </button>
                )}
              </div>
              <span className="shrink-0 text-xs text-muted">{timeAgo(e.at)}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
