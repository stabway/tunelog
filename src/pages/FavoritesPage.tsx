import { TrackRow } from "../components/Cards";
import { useFavoritesStore } from "../stores/favoritesStore";

export default function FavoritesPage() {
  const tracks = useFavoritesStore((s) => s.tracks);

  return (
    <section>
      <div className="mb-4 flex items-center gap-3">
        <h2 className="m-0 text-xl">Favorites</h2>
        <span className="text-sm text-muted">{tracks.length}</span>
      </div>

      {tracks.length === 0 ? (
        <p className="text-muted">No favorite tracks yet — tap ♥ on any track to save it here.</p>
      ) : (
        <div className="track-list">
          {tracks.map((t) => (
            <TrackRow key={`${t.artist}|||${t.name}`} track={{ name: t.name, artist: t.artist }} />
          ))}
        </div>
      )}
    </section>
  );
}
