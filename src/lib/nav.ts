export const toArtist = (name: string) => `/artist/${encodeURIComponent(name)}`;

export const toAlbum = (artist: string, album: string) =>
  `/album/${encodeURIComponent(artist)}/${encodeURIComponent(album)}`;

export const toTrack = (artist: string, name: string) =>
  `/track/${encodeURIComponent(artist)}/${encodeURIComponent(name)}`;

export const toSearch = (q: string) => `/search?q=${encodeURIComponent(q)}`;

export const toPlaylist = (id: string) => `/playlists/${id}`;

export const toGenre = (tag: string) => `/genre/${encodeURIComponent(tag)}`;
