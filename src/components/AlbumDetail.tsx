import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getAlbumInfo, getSimilarAlbums } from "../api/lastfm";
import { toArtist, toGenre } from "../lib/nav";
import { useHistoryStore } from "../stores/historyStore";
import type { Album, AlbumInfo, Track } from "../types";
import { AlbumCard, TrackRow } from "./Cards";
import SmartImage from "./SmartImage";

export default function AlbumDetail() {
  const { artist = "", album = "" } = useParams();
  const navigate = useNavigate();
  const addHistory = useHistoryStore((s) => s.add);

  const [info, setInfo] = useState<AlbumInfo | null>(null);
  const [similar, setSimilar] = useState<Album[]>([]);
  const [error, setError] = useState("");

  const paramKey = `${artist}|||${album}`;
  const [prevKey, setPrevKey] = useState(paramKey);
  if (prevKey !== paramKey) {
    setPrevKey(paramKey);
    setInfo(null);
    setSimilar([]);
    setError("");
  }

  useEffect(() => {
    let cancelled = false;
    addHistory({ kind: "album", name: album, artist });
    Promise.all([getAlbumInfo(artist, album), getSimilarAlbums(artist, album)])
      .then(([i, s]) => {
        if (cancelled) return;
        setInfo(i);
        setSimilar(s);
      })
      .catch((e) => !cancelled && setError(e.message));
    return () => { cancelled = true; };
  }, [artist, album, addHistory]);

  if (error) return <p className="error">{error}</p>;
  if (!info) return <p className="muted">Loading {album}…</p>;

  const artistName = typeof info.artist === "string" ? info.artist : (info.artist?.name ?? artist);
  const rawTracks = info.tracks?.track;
  const tracks: Track[] = Array.isArray(rawTracks) ? rawTracks : rawTracks ? [rawTracks] : [];
  const desc = info.wiki?.summary?.replace(/<a[^>]*>.*?<\/a>/g, "").trim() ?? "";

  return (
    <section>
      <button className="link" onClick={() => navigate(-1)}>← Back</button>
      <div className="artist-head">
        <SmartImage
          className="artist-img"
          src={info.image?.find((i) => i.size === "large")?.["#text"]}
          artist={artistName}
          alt={info.name}
        />
        <div>
          <h2>{info.name}</h2>
          <button className="album-artist" onClick={() => navigate(toArtist(artistName))}>{artistName}</button>
          {info.tags?.tag && (
            <div className="tags">
              {info.tags.tag.map((t) => (
                <button key={t.name} className="tag" onClick={() => navigate(toGenre(t.name))}>{t.name}</button>
              ))}
            </div>
          )}
          {info.listeners && info.playcount && (
            <p className="muted">
              {Number(info.listeners).toLocaleString()} listeners ·{" "}
              {Number(info.playcount).toLocaleString()} plays
            </p>
          )}
        </div>
      </div>

      <h3>About</h3>
      {desc ? <p className="bio">{desc}</p> : <p className="muted">No description available for this album.</p>}

      <h3>Tracklist</h3>
      {tracks.length ? (
        <div className="track-list">
          {tracks.map((t, i) => (
            <TrackRow key={t.name + i} track={{ ...t, artist: t.artist ?? artistName }} rank={i + 1} />
          ))}
        </div>
      ) : (
        <p className="muted">No tracklist available for this album.</p>
      )}

      <h3>Similar albums</h3>
      {similar.length ? (
        <div className="grid">
          {similar.map((a) => (
            <AlbumCard key={(typeof a.artist === "string" ? a.artist : a.artist?.name ?? "") + a.name} album={a} />
          ))}
        </div>
      ) : (
        <p className="muted">No similar albums found.</p>
      )}
    </section>
  );
}
