import { useNavigate } from "react-router-dom";
import { toAlbum, toArtist, toTrack } from "../lib/nav";
import { useFavoritesStore } from "../stores/favoritesStore";
import { usePlaylistsStore } from "../stores/playlistsStore";
import type { Album, Artist, Track } from "../types";
import SmartImage from "./SmartImage";

const artistName = (a: string | { name?: string } | undefined) =>
  typeof a === "string" ? a : (a?.name ?? "Unknown");

export function ArtistCard({ artist, rank }: { artist: Artist; rank?: number }) {
  const navigate = useNavigate();
  return (
    <div className="card" onClick={() => navigate(toArtist(artist.name))}>
      {rank && <span className="rank">{rank}</span>}
      <SmartImage
        src={artist.image?.find((i) => i.size === "large")?.["#text"] || artist.image?.[artist.image.length - 1]?.["#text"]}
        artist={artist.name}
        alt={artist.name}
      />
      <div className="card-body">
        <strong>{artist.name}</strong>
        {artist.listeners && <span>{Number(artist.listeners).toLocaleString()} listeners</span>}
      </div>
    </div>
  );
}

export function AlbumCard({ album }: { album: Album }) {
  const navigate = useNavigate();
  const name = artistName(album.artist);
  return (
    <div className="card" onClick={() => name !== "Unknown" && navigate(toAlbum(name, album.name))}>
      <SmartImage
        src={album.image?.find((i) => i.size === "large")?.["#text"] ?? ""}
        alt={album.name}
      />
      <div className="card-body">
        <strong>{album.name}</strong>
        <span>{name}</span>
      </div>
    </div>
  );
}

export function TrackRow({ track, rank }: { track: Track; rank?: number }) {
  const navigate = useNavigate();
  const setPendingTrack = usePlaylistsStore((s) => s.setPendingTrack);
  const toggleFav = useFavoritesStore((s) => s.toggle);
  const isFav = useFavoritesStore((s) =>
    s.tracks.some((t) => t.name === track.name && t.artist === artistName(track.artist))
  );
  const name = artistName(track.artist);
  return (
    <div className="track-row">
      {rank && <span className="rank">{rank}</span>}
      <div className="track-info">
        <button className="track-name" onClick={() => navigate(toTrack(name, track.name))}>
          {track.name}
        </button>
        <button className="link" onClick={() => navigate(toArtist(name))}>
          {name}
        </button>
      </div>
      {track.listeners && <span className="listeners">{Number(track.listeners).toLocaleString()}</span>}
      <button
        className={isFav ? "fav-btn active" : "fav-btn"}
        title={isFav ? "Remove from favorites" : "Add to favorites"}
        onClick={() => toggleFav({ name: track.name, artist: name })}
      >
        ♥
      </button>
      <button
        className="add-btn"
        title="Add to playlist"
        onClick={() => setPendingTrack({ name: track.name, artist: name })}
      >
        +
      </button>
    </div>
  );
}
