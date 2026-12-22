// Reads the key from .env (VITE_LASTFM_API_KEY) instead of a hardcoded value.

const API_KEY: string = import.meta.env.VITE_LASTFM_API_KEY ?? "";
const BASE = "https://ws.audioscrobbler.com/2.0/";

/** one page of Last.fm results (Format B pagination: page-based navigation) */
export interface Page<T> {
  items: T[];
  page: number;
  totalPages: number;
}

async function lfm(params: Record<string, string>) {
  if (!API_KEY) {
    throw new Error(
      "VITE_LASTFM_API_KEY is missing. Copy .env.example to .env and paste your Last.fm API key (https://www.last.fm/api/account/create)."
    );
  }
  const qs = new URLSearchParams({
    api_key: API_KEY,
    format: "json",
    ...params,
  });
  const res = await fetch(`${BASE}?${qs}`);
  if (!res.ok) throw new Error(`Last.fm error: ${res.status}`);
  const data = await res.json();
  if (data.error) throw new Error(data.message ?? "Last.fm API error");
  return data;
}

// Last.fm returns a single object instead of an array when a result set has one item
function toArray<T>(raw: unknown): T[] {
  if (Array.isArray(raw)) return raw as T[];
  return raw ? [raw as T] : [];
}

function attrTotalPages(d: unknown, fallback = 1): number {
  const totalPages = Number((d as { "@attr"?: { totalPages?: string } } | undefined)?.["@attr"]?.totalPages ?? 0);
  return totalPages > 0 ? totalPages : fallback;
}

// ---- search ----
export async function searchArtists(q: string, page = 1, limit = 20): Promise<Page<import("../types").Artist>> {
  const d = await lfm({ method: "artist.search", artist: q, page: String(page), limit: String(limit) });
  const total = Number(d.results?.["opensearch:totalResults"] ?? 0);
  const perPage = Number(d.results?.["opensearch:itemsPerPage"] ?? limit) || limit;
  return {
    items: toArray<import("../types").Artist>(d.results?.artistmatches?.artist),
    page,
    totalPages: Math.max(1, Math.ceil(total / perPage)),
  };
}

export async function searchAlbums(q: string, page = 1, limit = 20): Promise<Page<import("../types").Album>> {
  const d = await lfm({ method: "album.search", album: q, page: String(page), limit: String(limit) });
  const total = Number(d.results?.["opensearch:totalResults"] ?? 0);
  const perPage = Number(d.results?.["opensearch:itemsPerPage"] ?? limit) || limit;
  return {
    items: toArray<import("../types").Album>(d.results?.albummatches?.album),
    page,
    totalPages: Math.max(1, Math.ceil(total / perPage)),
  };
}

export async function searchTracks(q: string, page = 1, limit = 20): Promise<Page<import("../types").Track>> {
  const d = await lfm({ method: "track.search", track: q, page: String(page), limit: String(limit) });
  const total = Number(d.results?.["opensearch:totalResults"] ?? 0);
  const perPage = Number(d.results?.["opensearch:itemsPerPage"] ?? limit) || limit;
  return {
    items: toArray<import("../types").Track>(d.results?.trackmatches?.track),
    page,
    totalPages: Math.max(1, Math.ceil(total / perPage)),
  };
}

// ---- charts ----
export async function getTopArtists(page = 1, limit = 30): Promise<Page<import("../types").Artist>> {
  const d = await lfm({ method: "chart.gettopartists", page: String(page), limit: String(limit) });
  return {
    items: toArray<import("../types").Artist>(d.artists?.artist),
    page,
    totalPages: attrTotalPages(d.artists),
  };
}

export async function getTopTracks(page = 1, limit = 30): Promise<Page<import("../types").Track>> {
  const d = await lfm({ method: "chart.gettoptracks", page: String(page), limit: String(limit) });
  return {
    items: toArray<import("../types").Track>(d.tracks?.track),
    page,
    totalPages: attrTotalPages(d.tracks),
  };
}

export async function getTopArtistsByCountry(country: string, page = 1, limit = 30): Promise<Page<import("../types").Artist>> {
  const d = await lfm({ method: "geo.gettopartists", country, page: String(page), limit: String(limit) });
  return {
    items: toArray<import("../types").Artist>(d.topartists?.artist),
    page,
    totalPages: attrTotalPages(d.topartists),
  };
}

export async function getTopTracksByCountry(country: string, page = 1, limit = 30): Promise<Page<import("../types").Track>> {
  const d = await lfm({ method: "geo.gettoptracks", country, page: String(page), limit: String(limit) });
  return {
    items: toArray<import("../types").Track>(d.toptracks?.track),
    page,
    totalPages: attrTotalPages(d.toptracks),
  };
}

// ---- artist detail ----
export async function getArtistInfo(name: string) {
  const d = await lfm({ method: "artist.getinfo", artist: name });
  return d.artist as import("../types").ArtistInfo;
}

export async function getSimilarArtists(name: string, limit = 12) {
  const d = await lfm({ method: "artist.getsimilar", artist: name, limit: String(limit) });
  return toArray<import("../types").Artist>(d.similarartists?.artist);
}

export async function getArtistTopAlbums(name: string, limit = 12) {
  const d = await lfm({ method: "artist.gettopalbums", artist: name, limit: String(limit) });
  return toArray<import("../types").Album>(d.topalbums?.album);
}

export async function getArtistTopTracks(name: string, limit = 12) {
  const d = await lfm({ method: "artist.gettoptracks", artist: name, limit: String(limit) });
  return toArray<import("../types").Track>(d.toptracks?.track);
}

// ---- track detail ----
export async function getTrackInfo(artist: string, name: string) {
  const d = await lfm({ method: "track.getinfo", artist, track: name });
  return d.track as import("../types").TrackInfo;
}

export async function getSimilarTracks(artist: string, name: string, limit = 12) {
  const d = await lfm({ method: "track.getsimilar", artist, track: name, limit: String(limit) });
  return toArray<import("../types").Track>(d.similartracks?.track);
}

// ---- album detail ----
export async function getAlbumInfo(artist: string, album: string) {
  const d = await lfm({ method: "album.getinfo", artist, album });
  return d.album as import("../types").AlbumInfo;
}

export async function getAlbumTopTags(artist: string, album: string, limit = 3) {
  const d = await lfm({ method: "album.gettoptags", artist, album });
  const tags = toArray<{ name: string; count?: string }>(d.toptags?.tag);
  return tags
    .slice()
    .sort((a, b) => Number(b.count ?? 0) - Number(a.count ?? 0))
    .slice(0, limit)
    .map((t) => t.name);
}

// ---- genre (tag) ----
export async function getTopAlbumsByTag(tag: string, limit = 20, page = 1): Promise<Page<import("../types").Album>> {
  const d = await lfm({ method: "tag.gettopalbums", tag, page: String(page), limit: String(limit) });
  return {
    items: toArray<import("../types").Album>(d.albums?.album),
    page,
    totalPages: attrTotalPages(d.albums),
  };
}

export async function getSimilarAlbums(artist: string, album: string, limit = 12) {
  const tags = await getAlbumTopTags(artist, album, 3);
  const lists = await Promise.all(
    tags.map((t) => getTopAlbumsByTag(t, 20).then((p) => p.items).catch(() => [] as import("../types").Album[]))
  );
  const scored = new Map<string, { album: import("../types").Album; score: number }>();
  lists.forEach((list, i) => {
    list.forEach((a, idx) => {
      const aArtist = typeof a.artist === "string" ? a.artist : a.artist?.name;
      if (!aArtist) return;
      if (aArtist.toLowerCase() === artist.toLowerCase() && a.name.toLowerCase() === album.toLowerCase()) return;
      const key = `${aArtist}|||${a.name}`.toLowerCase();
      const score = (3 - i) * 100 + (20 - idx); // earlier tag weighs more, higher chart rank is better
      const entry = scored.get(key);
      if (entry) entry.score += score;
      else scored.set(key, { album: a, score });
    });
  });
  return [...scored.values()]
    .sort((x, y) => y.score - x.score)
    .slice(0, limit)
    .map((e) => e.album);
}
