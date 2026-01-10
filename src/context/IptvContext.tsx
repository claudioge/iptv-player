import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import axios from "axios";

/**
 * Types for our IPTV System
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

interface IptvContextType {
  playlists: Playlist[];
  currentPlaylist: Playlist | null;
  loading: boolean;
  error: string | null;
  addPlaylist: (url: string, name?: string) => Promise<void>;
  removePlaylist: (id: string) => void;
  selectPlaylist: (id: string) => void;
}

const IptvContext = createContext<IptvContextType | undefined>(undefined);

/**
 * IPTV Provider component to manage global IPTV state
 */
export function IptvProvider({ children }: { children: React.ReactNode }) {
  const [playlists, setPlaylists] = useState<Playlist[]>(() => {
    const saved = localStorage.getItem("iptv_playlists");
    return saved ? JSON.parse(saved) : [];
  });
  const [currentPlaylistId, setCurrentPlaylistId] = useState<string | null>(() => {
    return localStorage.getItem("iptv_active_id");
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Persistence
  useEffect(() => {
    localStorage.setItem("iptv_playlists", JSON.stringify(playlists));
  }, [playlists]);

  useEffect(() => {
    if (currentPlaylistId) {
      localStorage.setItem("iptv_active_id", currentPlaylistId);
    }
  }, [currentPlaylistId]);

  /**
   * Logic to determine if a URL is an Xtream Codes API or a static M3U file
   */
  const determinePlaylistType = async (rawUrl: string) => {
    try {
      const urlObj = new URL(rawUrl);
      const params = new URLSearchParams(urlObj.search);

      const username = params.get("username");
      const password = params.get("password");

      // CASE A: We found credentials (Xtream Codes)
      if (username && password) {
        const baseUrl = `${urlObj.protocol}//${urlObj.host}`;
        const apiTestUrl = `${baseUrl}/player_api.php?username=${username}&password=${password}`;

        try {
          const check = await axios.get(apiTestUrl, { timeout: 5000 });
          if (check.data && check.data.user_info) {
            return {
              type: "XTREAM_API" as PlaylistType,
              creds: { baseUrl, username, password },
              info: check.data.user_info,
            };
          }
        } catch (e) {
          console.warn("API check failed, falling back to M3U download...");
        }
      }

      // CASE B: No credentials, or API failed (Static M3U)
      return { type: "M3U_FILE" as PlaylistType, url: rawUrl };
    } catch (e) {
      throw new Error("Invalid URL provided. Please check the format.");
    }
  };

  const addPlaylist = useCallback(async (url: string, name?: string) => {
    setLoading(true);
    setError(null);
    try {
      const result = await determinePlaylistType(url);
      const newPlaylist: Playlist = {
        id: crypto.randomUUID(),
        name: name || (result.type === "XTREAM_API" ? "Xtream Playlist" : "M3U Playlist"),
        url: url,
        type: result.type,
        creds: result.creds,
        lastUpdated: Date.now(),
      };
      setPlaylists((prev) => [...prev, newPlaylist]);
      if (!currentPlaylistId) setCurrentPlaylistId(newPlaylist.id);
    } catch (err: any) {
      setError(err.message || "Failed to add playlist");
      throw err;
    } finally {
      setLoading(false);
    }
  }, [currentPlaylistId]);

  const removePlaylist = useCallback((id: string) => {
    setPlaylists((prev) => prev.filter((p) => p.id !== id));
    if (currentPlaylistId === id) setCurrentPlaylistId(null);
  }, [currentPlaylistId]);

  const selectPlaylist = useCallback((id: string) => {
    setCurrentPlaylistId(id);
  }, []);

  const currentPlaylist = playlists.find((p) => p.id === currentPlaylistId) || null;

  return (
    <IptvContext.Provider
      value={{
        playlists,
        currentPlaylist,
        loading,
        error,
        addPlaylist,
        removePlaylist,
        selectPlaylist,
      }}
    >
      {children}
    </IptvContext.Provider>
  );
}

/**
 * Hook to use the IPTV context
 */
export function useIptv() {
  const context = useContext(IptvContext);
  if (context === undefined) {
    throw new Error("useIptv must be used within an IptvProvider");
  }
  return context;
}
