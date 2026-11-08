import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getPreview } from "../api/preview";
import { toArtist, toTrack } from "../lib/nav";
import { usePlaylistsStore } from "../stores/playlistsStore";
import { usePlayerStore } from "../stores/playerStore";

export default function PlaylistPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const playlist = usePlaylistsStore((s) => s.playlists.find((p) => p.id === id));
  const { renamePlaylist, deletePlaylist, removeTrack, moveTrack } = usePlaylistsStore.getState();
  const loadIntoPlayer = usePlayerStore((s) => s.load);
  const nowPlayingUrl = usePlayerStore((s) => s.preview?.previewUrl ?? "");

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");

  if (!playlist) {
    return (
      <section>
        <p className="muted">Playlist not found.</p>
        <button className="link" onClick={() => navigate("/playlists")}>← Back to playlists</button>
      </section>
    );
  }

  const saveName = () => {
    if (draft.trim()) renamePlaylist(playlist.id, draft.trim());
    setEditing(false);
  };

  return (
    <section>
      <button className="link" onClick={() => navigate("/playlists")}>← Back</button>

      <div className="playlist-head">
        {editing ? (
          <>
            <input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === "Enter" && saveName()} autoFocus />
            <button className="tab active" onClick={saveName}>save</button>
            <button className="link" onClick={() => setEditing(false)}>cancel</button>
          </>
        ) : (
          <>
            <h2>{playlist.name}</h2>
            <span className="muted">{playlist.tracks.length} tracks</span>
            <button className="link" onClick={() => { setDraft(playlist.name); setEditing(true); }}>rename</button>
            <button className="link danger" onClick={() => { deletePlaylist(playlist.id); navigate("/playlists"); }}>delete</button>
          </>
        )}
      </div>

      {playlist.tracks.length === 0 && <p className="muted">Empty — add tracks with the + button anywhere in the app.</p>}

      <div className="track-list">
        {playlist.tracks.map((t, i) => (
          <div key={i} className="track-row">
            <span className="rank">{i + 1}</span>
            <div className="track-info">
              <button className="track-name" onClick={() => navigate(toTrack(t.artist, t.name))}>{t.name}</button>
              <button className="link" onClick={() => navigate(toArtist(t.artist))}>{t.artist}</button>
            </div>
            <button
              className="add-btn"
              title="Play preview"
              onClick={() => {
                getPreview(t.artist, t.name).then((p) => {
                  if (p) loadIntoPlayer(p);
                });
              }}
            >
              ▶
            </button>
            <button className="add-btn" title="Move up" disabled={i === 0} onClick={() => moveTrack(playlist.id, i, -1)}>↑</button>
            <button className="add-btn" title="Move down" disabled={i === playlist.tracks.length - 1} onClick={() => moveTrack(playlist.id, i, 1)}>↓</button>
            <button className="add-btn" title="Remove" onClick={() => removeTrack(playlist.id, i)}>×</button>
          </div>
        ))}
      </div>

      {nowPlayingUrl && <p className="muted">Playing in the bottom player…</p>}
    </section>
  );
}
