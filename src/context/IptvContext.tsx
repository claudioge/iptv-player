import React, { createContext, useContext, useState, useCallback } from "react";
import axios from "axios";
import { parse } from "iptv-playlist-parser";
import { db, DbIptvItem, DbIptvCategory } from "../lib/db";
import { useLiveQuery } from "dexie-react-hooks";

/**
 * Core Types
 */
export type PlaylistType = "XTREAM_API" | "M3U_FILE";

export interface XtreamCreds {
  baseUrl: string;
  username: string;
  password: string;
}

export interface Playlist {
  id: string;
  name: string;
  url: string;
  type: PlaylistType;
  creds?: XtreamCreds;
  lastUpdated: number;
}

export interface IptvCategory {
  id: string | number;
  name: string;
}

export interface IptvItem {
  id: string | number;
  name: string;
  category_id: string | number;
  logo?: string;
  stream_url: string;
  stream_url_m3u8?: string; // Fallback URL for live streams and series episodes
  stream_url_alternatives?: string[]; // Multiple fallback URLs for series episodes
  rating?: string;
  year?: string;
}

interface IptvContextType {
  // Playlist State
  playlists: Playlist[];
  currentPlaylist: Playlist | null;
  loading: boolean;
  error: string | null;

  // Content State (Loaded from DB)
  liveCategories: IptvCategory[];
  liveStreams: IptvItem[];
  movieCategories: IptvCategory[];
  movies: IptvItem[];
  seriesCategories: IptvCategory[];
  series: IptvItem[];

  // Player State
  playingItem: IptvItem | null;
  setPlayingItem: (item: IptvItem | null) => void;

  // Actions
  addPlaylist: (url: string, name?: string) => Promise<void>;
  removePlaylist: (id: string) => Promise<void>;
  selectPlaylist: (id: string) => void;
  refreshContent: () => Promise<void>;
  getSeriesInfo: (seriesId: string | number) => Promise<any>;
}

const IptvContext = createContext<IptvContextType | undefined>(undefined);

export function IptvProvider({ children }: { children: React.ReactNode }) {
  // Use Dexie's useLiveQuery for automatic UI updates when DB changes
  const playlists = useLiveQuery(() => db.playlists.toArray()) || [];

  const [currentPlaylistId, setCurrentPlaylistId] = useState<string | null>(
    localStorage.getItem("iptv_active_id"),
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [playingItem, setPlayingItem] = useState<IptvItem | null>(null);

  // Derive current playlist object
  const currentPlaylist =
    playlists.find((p) => p.id === currentPlaylistId) || null;

  // Live Queries for content - only fetch if currentPlaylistId is set
  // This is highly performant as Dexie handles the observation
  const liveCategories = useLiveQuery(() => {
    if (!currentPlaylistId) return [];
    return db.liveCategories.where("playlistId").equals(currentPlaylistId).toArray();
  }, [currentPlaylistId]) || [];

  const liveStreams = useLiveQuery(() => {
    if (!currentPlaylistId) return [];
    const streams = db.liveStreams.where("playlistId").equals(currentPlaylistId).toArray();
    streams.then((data) => {
      console.log("📺 Live streams loaded from DB:", {
        count: data.length,
        playlistId: currentPlaylistId,
        sample_items: data.slice(0, 3).map((s) => ({
          name: s.name,
          id: s.id,
          stream_url: s.stream_url,
          stream_url_m3u8: s.stream_url_m3u8,
          category_id: s.category_id,
        })),
      });
    });
    return streams;
  }, [currentPlaylistId]) || [];

  const movieCategories = useLiveQuery(() => {
    if (!currentPlaylistId) return [];
    return db.movieCategories.where("playlistId").equals(currentPlaylistId).toArray();
  }, [currentPlaylistId]) || [];

  const movies = useLiveQuery(() => {
    if (!currentPlaylistId) return [];
    return db.movies.where("playlistId").equals(currentPlaylistId).toArray();
  }, [currentPlaylistId]) || [];

  const seriesCategories = useLiveQuery(() => {
    if (!currentPlaylistId) return [];
    return db.seriesCategories.where("playlistId").equals(currentPlaylistId).toArray();
  }, [currentPlaylistId]) || [];

  const series = useLiveQuery(() => {
    if (!currentPlaylistId) return [];
    return db.series.where("playlistId").equals(currentPlaylistId).toArray();
  }, [currentPlaylistId]) || [];

  /**
   * Data Fetching Logic (Xtream)
   */
  const fetchXtreamData = async (creds: XtreamCreds, playlistId: string) => {
    const { baseUrl, username, password } = creds;
    const baseParams = `username=${username}&password=${password}`;

    const [
      liveCats,
      liveItems,
      movieCats,
      movieItems,
      seriesCats,
      seriesItems,
    ] = await Promise.all([
      axios.get(
        `${baseUrl}/player_api.php?${baseParams}&action=get_live_categories`,
      ),
      axios.get(
        `${baseUrl}/player_api.php?${baseParams}&action=get_live_streams`,
      ),
      axios.get(
        `${baseUrl}/player_api.php?${baseParams}&action=get_vod_categories`,
      ),
      axios.get(
        `${baseUrl}/player_api.php?${baseParams}&action=get_vod_streams`,
      ),
      axios.get(
        `${baseUrl}/player_api.php?${baseParams}&action=get_series_categories`,
      ),
      axios.get(`${baseUrl}/player_api.php?${baseParams}&action=get_series`),
    ]);

    try {
      await db.transaction(
        "rw",
        [
          db.liveStreams,
          db.liveCategories,
          db.movies,
          db.movieCategories,
          db.series,
          db.seriesCategories,
        ],
        async () => {
          // Clear old content
          await db.clearPlaylistContent(playlistId);

          // Bulk Insert for performance
          if (liveCats.data && Array.isArray(liveCats.data)) {
            await db.liveCategories.bulkAdd(
              liveCats.data.map((c: any) => ({
                id: `${playlistId}-livecat-${c.category_id}`,
                name: c.category_name,
                playlistId,
              })),
            );
          }

          if (liveItems.data && Array.isArray(liveItems.data)) {
            console.log("📺 Processing live streams:", liveItems.data.length, "items");
            await db.liveStreams.bulkAdd(
              liveItems.data.map((i: any) => {
                const tsUrl = `${baseUrl}/live/${username}/${password}/${i.stream_id}.ts`;
                const m3u8Url = `${baseUrl}/live/${username}/${password}/${i.stream_id}.m3u8`;
                console.log("📺 Live stream URL:", {
                  name: i.name,
                  stream_id: i.stream_id,
                  ts_url: tsUrl,
                  m3u8_url: m3u8Url,
                });
                return {
                  id: `${playlistId}-live-${i.stream_id}`,
                  name: i.name,
                  category_id: `${playlistId}-livecat-${i.category_id}`,
                  logo: i.stream_icon,
                  stream_url: tsUrl,
                  stream_url_m3u8: m3u8Url,
                  original_id: i.stream_id,
                  playlistId,
                };
              }),
            );
          }

          if (movieCats.data && Array.isArray(movieCats.data)) {
            await db.movieCategories.bulkAdd(
              movieCats.data.map((c: any) => ({
                id: `${playlistId}-moviecat-${c.category_id}`,
                name: c.category_name,
                playlistId,
              })),
            );
          }

          if (movieItems.data && Array.isArray(movieItems.data)) {
            await db.movies.bulkAdd(
              movieItems.data.map((i: any) => ({
                id: `${playlistId}-movie-${i.stream_id}`,
                name: i.name,
                category_id: `${playlistId}-moviecat-${i.category_id}`,
                logo: i.stream_icon,
                stream_url: `${baseUrl}/movie/${username}/${password}/${i.stream_id}.ts`,
                rating: i.rating,
                year: i.year,
                playlistId,
              })),
            );
          }

          if (seriesCats.data && Array.isArray(seriesCats.data)) {
            await db.seriesCategories.bulkAdd(
              seriesCats.data.map((c: any) => ({
                id: `${playlistId}-seriescat-${c.category_id}`,
                name: c.category_name,
                playlistId,
              })),
            );
          }

          if (seriesItems.data && Array.isArray(seriesItems.data)) {
            await db.series.bulkAdd(
              seriesItems.data.map((i: any) => ({
                id: `${playlistId}-series-${i.series_id}`,
                name: i.name,
                category_id: `${playlistId}-seriescat-${i.category_id}`,
                logo: i.cover,
                stream_url: "", // Requires season lookup
                rating: i.rating,
                year: i.releaseDate,
                playlistId,
              })),
            );
          }
        },
      );
    } catch (err) {
      console.error("Xtream sync transaction failed:", err);
      throw new Error("Database transaction failed during Xtream sync.");
    }
  };

  /**
   * Data Fetching Logic (M3U)
   */
  const fetchM3uData = async (url: string, playlistId: string) => {
    const response = await axios.get(url);
    const parsed = parse(response.data);

    const items = parsed.items.map((item, idx) => ({
      id: `${playlistId}-m3u-${idx}`,
      name: item.name,
      category_id: `${playlistId}-m3ucat-${item.group.title || "Uncategorized"}`,
      logo: item.tvg.logo,
      stream_url: item.url,
      playlistId,
    }));

    const uniqueCats = Array.from(new Set(items.map((i) => i.category_id)));

    try {
      await db.transaction(
        "rw",
        [
          db.liveStreams,
          db.liveCategories,
          db.movies,
          db.movieCategories,
          db.series,
          db.seriesCategories,
        ],
        async () => {
          await db.clearPlaylistContent(playlistId);

          await db.liveCategories.bulkAdd(
            uniqueCats.map((cat) => ({
              id: cat,
              name: String(cat).replace(`${playlistId}-m3ucat-`, ""),
              playlistId,
            })),
          );

          await db.liveStreams.bulkAdd(items);
        },
      );
    } catch (err) {
      console.error("M3U sync transaction failed:", err);
      throw new Error("Database transaction failed during M3U sync.");
    }
  };

  /**
   * Sync Action
   */
  const refreshContent = useCallback(async () => {
    if (!currentPlaylist) return;
    setLoading(true);
    setError(null);
    try {
      if (currentPlaylist.type === "XTREAM_API" && currentPlaylist.creds) {
        await fetchXtreamData(currentPlaylist.creds, currentPlaylist.id);
      } else {
        await fetchM3uData(currentPlaylist.url, currentPlaylist.id);
      }
      await db.playlists.update(currentPlaylist.id, {
        lastUpdated: Date.now(),
      });
    } catch (err: any) {
      setError(err.message || "Failed to sync content");
    } finally {
      setLoading(false);
    }
  }, [currentPlaylist]);

  /**
   * Add Playlist
   */
  const addPlaylist = useCallback(async (url: string, name?: string) => {
    setLoading(true);
    setError(null);
    try {
      const urlObj = new URL(url);
      const params = new URLSearchParams(urlObj.search);
      const username = params.get("username");
      const password = params.get("password");

      let type: PlaylistType = "M3U_FILE";
      let creds: XtreamCreds | undefined;

      if (username && password) {
        const baseUrl = `${urlObj.protocol}//${urlObj.host}`;
        const test = await axios.get(
          `${baseUrl}/player_api.php?username=${username}&password=${password}`,
          { timeout: 5000 },
        );
        if (test.data && test.data.user_info) {
          type = "XTREAM_API";
          creds = { baseUrl, username, password };
        }
      }

      const id = crypto.randomUUID();
      const newPlaylist: Playlist = {
        id,
        name:
          name || (type === "XTREAM_API" ? "Xtream Service" : "M3U Playlist"),
        url,
        type,
        creds,
        lastUpdated: Date.now(),
      };

      await db.playlists.add(newPlaylist);

      // Auto-select and fetch
      setCurrentPlaylistId(id);
      localStorage.setItem("iptv_active_id", id);

      // Initial fetch
      if (type === "XTREAM_API" && creds) {
        await fetchXtreamData(creds, id);
      } else {
        await fetchM3uData(url, id);
      }
    } catch (err: any) {
      setError(err.message || "Failed to add playlist");
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const removePlaylist = useCallback(
    async (id: string) => {
      await db.playlists.delete(id);
      await db.clearPlaylistContent(id);
      if (currentPlaylistId === id) {
        setCurrentPlaylistId(null);
        localStorage.removeItem("iptv_active_id");
      }
    },
    [currentPlaylistId],
  );

  const selectPlaylist = useCallback((id: string) => {
    setCurrentPlaylistId(id);
    localStorage.setItem("iptv_active_id", id);
    setPlayingItem(null); // Stop playback when switching
  }, []);

  const getSeriesInfo = useCallback(
    async (seriesId: string | number) => {
      if (
        !currentPlaylist ||
        currentPlaylist.type !== "XTREAM_API" ||
        !currentPlaylist.creds
      ) {
        return null;
      }
      const { baseUrl, username, password } = currentPlaylist.creds;
      // Extract original ID from our prefixed ID
      const idParts = String(seriesId).split("-series-");
      const originalId = idParts.length > 1 ? idParts[1] : seriesId;

      try {
        const response = await axios.get(
          `${baseUrl}/player_api.php?username=${username}&password=${password}&action=get_series_info&series_id=${originalId}`,
        );
        return {
          ...response.data,
          creds: currentPlaylist.creds,
        };
      } catch (err) {
        console.error("Failed to fetch series info", err);
        return null;
      }
    },
    [currentPlaylist],
  );

  return (
    <IptvContext.Provider
      value={{
        playlists,
        currentPlaylist,
        loading,
        error,
        liveCategories,
        liveStreams,
        movieCategories,
        movies,
        seriesCategories,
        series,
        playingItem,
        setPlayingItem,
        addPlaylist,
        removePlaylist,
        selectPlaylist,
        refreshContent,
        getSeriesInfo,
      }}
    >
      {children}
    </IptvContext.Provider>
  );
}

export function useIptv() {
  const context = useContext(IptvContext);
  if (context === undefined) {
    throw new Error("useIptv must be used within an IptvProvider");
  }
  return context;
}
