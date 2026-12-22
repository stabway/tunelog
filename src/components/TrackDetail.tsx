import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getAlbumInfo, getSimilarTracks, getTrackInfo } from "../api/lastfm";
import { getLyrics } from "../api/lyrics";
import { getPreview, type Preview } from "../api/preview";
import { toAlbum, toArtist, toGenre } from "../lib/nav";
import { useHistoryStore } from "../stores/historyStore";
import { usePlayerStore } from "../stores/playerStore";
import type { Track, TrackInfo } from "../types";
import { TrackRow } from "./Cards";
import SmartImage from "./SmartImage";

function formatDuration(ms: number) {
  if (!ms || !isFinite(ms)) return "";
  const sec = Math.round(ms / 1000);
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
}

export default function TrackDetail() {
  const { artist = "", track: trackName = "" } = useParams();
  const navigate = useNavigate();
  const addHistory = useHistoryStore((s) => s.add);
  const loadIntoPlayer = usePlayerStore((s) => s.load);
  const playingThis = usePlayerStore(
    (s) => !!s.preview && s.preview.artist === artist && s.preview.title === trackName
  );

  const [info, setInfo] = useState<TrackInfo | null>(null);
  const [cover, setCover] = useState("");
  const [similar, setSimilar] = useState<Track[]>([]);
  const [lyrics, setLyrics] = useState<string | null>(null);
  const [lyricsDone, setLyricsDone] = useState(false);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [error, setError] = useState("");

  const paramKey = `${artist}|||${trackName}`;
  const [prevKey, setPrevKey] = useState(paramKey);
  if (prevKey !== paramKey) {
    setPrevKey(paramKey);
    setInfo(null);
    setCover("");
    setSimilar([]);
    setLyrics(null);
    setLyricsDone(false);
    setPreview(null);
    setError("");
  }

  useEffect(() => {
    let cancelled = false;
    getPreview(artist, trackName).then((p) => {
      if (!cancelled) setPreview(p);
    });
    return () => { cancelled = true; };
  }, [artist, trackName]);

  useEffect(() => {
    let cancelled = false;
    addHistory({ kind: "track", name: trackName, artist });
    (async () => {
      try {
        const [i, s, l] = await Promise.all([
          getTrackInfo(artist, trackName),
          getSimilarTracks(artist, trackName),
          getLyrics(artist, trackName).catch(() => null),
        ]);
        if (cancelled) return;
        setInfo(i);
        setSimilar(s);
        setLyrics(l);
        setLyricsDone(true);
        const albumTitle = typeof i.album === "string" ? i.album : i.album?.title;
        const albumArtist =
          typeof i.album === "object" && i.album?.artist
            ? i.album.artist
            : typeof i.artist === "string"
              ? i.artist
              : (i.artist?.name ?? artist);
        if (albumTitle) {
          const ai = await getAlbumInfo(albumArtist, albumTitle).catch(() => null);
          if (cancelled || !ai) return;
          setCover(ai.image?.find((im) => im.size === "large")?.["#text"] ?? "");
        }
      } catch (e) {
        if (!cancelled) setError((e as Error).message);
      }
    })();
    return () => { cancelled = true; };
  }, [artist, trackName, addHistory]);

  if (error) return <p className="error">{error}</p>;
  if (!info) return <p className="muted">Loading {trackName}…</p>;

  const artistName = typeof info.artist === "string" ? info.artist : (info.artist?.name ?? artist);
  const albumName = typeof info.album === "string" ? info.album : info.album?.title;
  const desc = info.wiki?.summary?.replace(/<a[^>]*>.*?<\/a>/g, "").trim() ?? "";
  const duration = formatDuration(Number(info.duration));

  return (
    <section>
      <button className="link" onClick={() => navigate(-1)}>← Back</button>
      <div className="artist-head">
        <SmartImage className="artist-img" src={cover} alt={trackName} />
        <div>
          <h2>{info.name}</h2>
          <button className="album-artist" onClick={() => navigate(toArtist(artistName))}>{artistName}</button>
          {info.toptags?.tag && (
            <div className="tags">
              {info.toptags.tag.map((t) => (
                <button key={t.name} className="tag" onClick={() => navigate(toGenre(t.name))}>{t.name}</button>
              ))}
            </div>
          )}
          {(duration || info.listeners || info.playcount || albumName) && (
            <p className="muted">
              {duration && <>{duration} · </>}
              {info.listeners && <>{Number(info.listeners).toLocaleString()} listeners</>}
              {info.listeners && info.playcount && " · "}
              {info.playcount && <>{Number(info.playcount).toLocaleString()} plays</>}
              {albumName && (
                <> · from the album{" "}
                  <button className="link" onClick={() => navigate(toAlbum(artistName, albumName))}>
                    “{albumName}”
                  </button>
                </>
              )}
            </p>
          )}
        </div>
      </div>

      {preview && (
        <button className="listen-btn" onClick={() => loadIntoPlayer(preview)}>
          ▶ {playingThis ? "Playing in the bottom player" : "Listen to preview"}
        </button>
      )}

      <h3>Lyrics</h3>
      {lyrics ? (
        <div className="lyrics">{lyrics}</div>
      ) : (
        <p className="muted">{lyricsDone ? "Lyrics not available for this track." : "Loading lyrics…"}</p>
      )}

      {desc && (
        <>
          <h3>About</h3>
          <p className="bio">{desc}</p>
        </>
      )}

      <h3>Similar tracks</h3>
      {similar.length ? (
        <div className="track-list">
          {similar.map((t, i) => (
            <TrackRow key={t.name + i} track={t} />
          ))}
        </div>
      ) : (
        <p className="muted">No similar tracks found.</p>
      )}
    </section>
  );
}
