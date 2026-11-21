import { useEffect, useState } from "react";
import { useAddToPlaylistStore } from "../stores/addToPlaylistStore";
import { usePlaylistsStore } from "../stores/playlistsStore";
import { useToastStore } from "../stores/toastStore";

export default function AddToPlaylistModal() {
  const track = useAddToPlaylistStore((s) => s.track);
  const close = useAddToPlaylistStore((s) => s.close);
  const playlists = usePlaylistsStore((s) => s.playlists);
  const addTrack = usePlaylistsStore((s) => s.addTrack);
  const createPlaylist = usePlaylistsStore((s) => s.createPlaylist);
  const pushToast = useToastStore((s) => s.push);
  const [name, setName] = useState("");

  useEffect(() => {
    if (!track) return;
    setName("");
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [track, close]);

  if (!track) return null;

  const alreadyIn = (playlistId: string) =>
    usePlaylistsStore
      .getState()
      .playlists.find((p) => p.id === playlistId)
      ?.tracks.some((t) => t.name === track.name && t.artist === track.artist) ?? false;

  const pick = (playlistId: string, playlistName: string) => {
    if (alreadyIn(playlistId)) {
      pushToast(`“${track.name}” is already in “${playlistName}”`);
    } else {
      addTrack(playlistId, track);
      pushToast(`Added to “${playlistName}”`);
    }
    close();
  };

  const createAndAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    const id = createPlaylist(trimmed);
    addTrack(id, track);
    pushToast(`Added to “${trimmed}”`);
    setName("");
    close();
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4"
      onClick={close}
      role="dialog"
      aria-modal="true"
      aria-label="Add to playlist"
    >
      <div
        className="w-full max-w-md rounded-xl border border-edge bg-panel p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="m-0 mb-1 text-lg">Add to playlist</h2>
        <p className="m-0 mb-4 text-sm text-muted">
          “<span className="text-fg">{track.name}</span>” — {track.artist}
        </p>

        <form onSubmit={createAndAdd} className="mb-4 flex gap-2">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="New playlist name…"
            className="flex-1"
            autoFocus
          />
          <button type="submit" className="tab active" disabled={!name.trim()}>
            Create &amp; add
          </button>
        </form>

        {playlists.length > 0 && (
          <div className="mb-2 flex max-h-64 flex-col gap-2 overflow-y-auto">
            {playlists.map((p) => (
              <button
                key={p.id}
                className="flex w-full items-center justify-between rounded-lg border border-edge px-3 py-2 text-left hover:border-accent"
                onClick={() => pick(p.id, p.name)}
              >
                <span>{p.name}</span>
                <span className="text-xs text-muted">{p.tracks.length}</span>
              </button>
            ))}
          </div>
        )}

        <div className="mt-3 text-right">
          <button className="link" onClick={close}>cancel</button>
        </div>
      </div>
    </div>
  );
}
