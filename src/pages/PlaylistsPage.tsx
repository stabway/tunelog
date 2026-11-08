import { useState } from "react";
import { Link } from "react-router-dom";
import { toPlaylist } from "../lib/nav";
import { usePlaylistsStore } from "../stores/playlistsStore";

export default function PlaylistsPage() {
  const playlists = usePlaylistsStore((s) => s.playlists);
  const pendingTrack = usePlaylistsStore((s) => s.pendingTrack);
  const { createPlaylist, deletePlaylist, addTrack, setPendingTrack } = usePlaylistsStore.getState();

  const [name, setName] = useState("");
  const [target, setTarget] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    createPlaylist(name.trim());
    setName("");
  };

  const effectiveTarget = target || playlists[0]?.id || "";

  return (
    <section>
      <h2>Playlists</h2>
      <form className="playlist-form" onSubmit={submit}>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="New playlist name…" />
        <button type="submit">Create</button>
      </form>

      {pendingTrack && playlists.length > 0 && (
        <div className="pending">
          Add “{pendingTrack.name}” — {pendingTrack.artist} to:
          <select value={effectiveTarget} onChange={(e) => setTarget(e.target.value)}>
            {playlists.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <button onClick={() => { addTrack(effectiveTarget, pendingTrack); setPendingTrack(null); }}>Add</button>
          <button className="link" onClick={() => setPendingTrack(null)}>cancel</button>
        </div>
      )}

      {playlists.length === 0 && <p className="muted">No playlists yet — create one above.</p>}

      {playlists.map((p) => (
        <div key={p.id} className="playlist">
          <div className="playlist-head">
            <Link className="playlist-link" to={toPlaylist(p.id)}>{p.name}</Link>
            <span className="muted">{p.tracks.length} tracks</span>
            <button className="link danger" onClick={() => deletePlaylist(p.id)}>delete</button>
          </div>
        </div>
      ))}
    </section>
  );
}
