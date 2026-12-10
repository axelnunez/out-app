let cachedToken: string | null = null;
let tokenExpiresAt = 0;

export async function getSpotifyToken(): Promise<string> {
  if (cachedToken && Date.now() < tokenExpiresAt) {
    return cachedToken;
  }

  const clientId = (process.env.SPOTIFY_CLIENT_ID || "").trim();
  const clientSecret = (process.env.SPOTIFY_CLIENT_SECRET || "").trim();

  if (!clientId || !clientSecret) {
    console.error("spotify credentials missing: SPOTIFY_CLIENT_ID or SPOTIFY_CLIENT_SECRET not set");
    throw new Error("spotify credentials not configured");
  }

  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization:
        "Basic " +
        Buffer.from(`${clientId}:${clientSecret}`).toString("base64"),
    },
    body: "grant_type=client_credentials",
  });

  if (!res.ok) {
    const errText = await res.text();
    console.error("spotify token error:", res.status, errText);
    throw new Error(`failed to get spotify token: ${res.status}`);
  }

  const data = await res.json();
  cachedToken = data.access_token;
  // expire 60s early to avoid edge-case failures
  tokenExpiresAt = Date.now() + (data.expires_in - 60) * 1000;

  return cachedToken!;
}

export type SpotifyTrack = {
  id: string;
  title: string;
  artist: string;
  album: string;
  album_art_url: string;
  preview_url: string | null;
  spotify_url: string;
};

export async function searchTracks(
  query: string,
  limit = 10
): Promise<SpotifyTrack[]> {
  try {
    const tracks = await searchSpotify(query, limit);
    if (tracks.length > 0) return tracks;
  } catch (err) {
    console.error("spotify search failed, using itunes:", err);
  }
  return searchItunes(query, limit);
}

// Apple's public search API: no key or subscription needed
async function searchItunes(
  query: string,
  limit: number
): Promise<SpotifyTrack[]> {
  const params = new URLSearchParams({
    term: query,
    entity: "song",
    limit: String(limit),
  });

  const res = await fetch(`https://itunes.apple.com/search?${params.toString()}`);
  if (!res.ok) {
    console.error("itunes search error:", res.status);
    return [];
  }

  const data = await res.json();

  return (data.results || []).map(
    (track: {
      trackId: number;
      trackName: string;
      artistName: string;
      collectionName?: string;
      artworkUrl100?: string;
      previewUrl?: string;
      trackViewUrl?: string;
    }) => ({
      id: `itunes:${track.trackId}`,
      title: track.trackName,
      artist: track.artistName,
      album: track.collectionName || "",
      album_art_url: (track.artworkUrl100 || "").replace("100x100", "300x300"),
      preview_url: track.previewUrl || null,
      spotify_url: track.trackViewUrl || "",
    })
  );
}

async function searchSpotify(
  query: string,
  limit: number
): Promise<SpotifyTrack[]> {
  const token = await getSpotifyToken();

  const params = new URLSearchParams({
    q: query,
    type: "track",
    limit: String(limit),
  });

  const res = await fetch(
    `https://api.spotify.com/v1/search?${params.toString()}`,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );

  if (!res.ok) {
    return [];
  }

  const data = await res.json();

  return (data.tracks?.items || []).map(
    (track: {
      id: string;
      name: string;
      artists: { name: string }[];
      album: { name: string; images: { url: string }[] };
      preview_url: string | null;
      external_urls: { spotify: string };
    }) => ({
      id: track.id,
      title: track.name,
      artist: track.artists.map((a) => a.name).join(", "),
      album: track.album.name,
      album_art_url: track.album.images[0]?.url || "",
      preview_url: track.preview_url,
      spotify_url: track.external_urls.spotify,
    })
  );
}
