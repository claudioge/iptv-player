import Dexie, { type Table } from "dexie";
import { Playlist, IptvItem, IptvCategory } from "../context/IptvContext";

/**
 * Extended IptvItem for DB storage with playlistId
 */
export interface DbIptvItem extends IptvItem {
  playlistId: string;
}

/**
 * Extended IptvCategory for DB storage with playlistId
 */
export interface DbIptvCategory extends IptvCategory {
  playlistId: string;
}

/**
 * IptvDatabase Class
 * Handles persistent storage of IPTV content using IndexedDB via Dexie.
 * Versioning is strictly managed to prevent "Object Store Not Found" errors.
 */
export class IptvDatabase extends Dexie {
  playlists!: Table<Playlist>;
  liveStreams!: Table<DbIptvItem>;
  liveCategories!: Table<DbIptvCategory>;
  movies!: Table<DbIptvItem>;
  movieCategories!: Table<DbIptvCategory>;
  series!: Table<DbIptvItem>;
  seriesCategories!: Table<DbIptvCategory>;

  constructor() {
    super("IptvDatabase");

    // Version 3: Full schema definition
    // If you see "Object Store Not Found", incrementing this version forces a migration
    this.version(3).stores({
      playlists: "id, name, type",
      liveStreams: "id, playlistId, category_id, name",
      liveCategories: "id, playlistId, name",
      movies: "id, playlistId, category_id, name, year, rating",
      movieCategories: "id, playlistId, name",
      series: "id, playlistId, category_id, name, year, rating",
      seriesCategories: "id, playlistId, name",
    });

    // Handle database blocking/version changes
    this.on("blocked", () => {
      console.warn(
        "IptvDatabase: Database is blocked by another tab. Please close other tabs.",
      );
    });

    this.on("ready", () => {
      console.log("IptvDatabase: Connection established successfully.");
    });
  }

  /**
   * Helper to safely clear all data and start fresh
   * Useful if schema gets corrupted during development
   */
  async deleteAndRecreate() {
    await this.delete();
    window.location.reload();
  }

  /**
   * Clears all content for a specific playlist.
   *
   * CRITICAL: We removed the inner 'this.transaction' wrapper.
   * This prevents "SubTransactionError" when this method is called inside a parent transaction.
   * NOTE: Any transaction calling this MUST include all 6 content tables in its scope.
   */
  async clearPlaylistContent(playlistId: string) {
    try {
      await Promise.all([
        this.liveStreams.where("playlistId").equals(playlistId).delete(),
        this.liveCategories.where("playlistId").equals(playlistId).delete(),
        this.movies.where("playlistId").equals(playlistId).delete(),
        this.movieCategories.where("playlistId").equals(playlistId).delete(),
        this.series.where("playlistId").equals(playlistId).delete(),
        this.seriesCategories.where("playlistId").equals(playlistId).delete(),
      ]);
    } catch (error) {
      console.error("IptvDatabase: Failed to clear playlist content", error);
      throw error;
    }
  }
}

// Export a singleton instance
export const db = new IptvDatabase();
