import * as React from "react";
import { Link } from "react-router-dom";
import {
  Trash2,
  CheckCircle2,
  Plus,
  RefreshCw,
  Globe,
  Database,
  Calendar,
  Settings as SettingsIcon,
  ShieldCheck,
} from "lucide-react";
import { Button } from "../components/ui/button";
import { useIptv } from "../context/IptvContext";
import { cn } from "../lib/utils";

/**
 * Settings Page
 * Manages IPTV Playlists: switching, deleting, and updating content.
 */
export default function Settings() {
  const {
    playlists,
    currentPlaylist,
    selectPlaylist,
    removePlaylist,
    refreshContent,
    loading,
  } = useIptv();

  return (
    <div className="max-w-4xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <SettingsIcon className="w-8 h-8 text-primary" />
            Settings
          </h1>
          <p className="text-muted-foreground">
            Manage your IPTV subscriptions and application preferences.
          </p>
        </div>
        <Link to="/add-playlist">
          <Button className="font-semibold">
            <Plus className="w-4 h-4 mr-2" />
            Add New Playlist
          </Button>
        </Link>
      </div>

      {/* Playlists Management Section */}
      <section className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Database className="w-5 h-5 text-muted-foreground" />
            My Playlists
          </h2>
          <span className="text-xs text-muted-foreground bg-secondary/50 px-2 py-1 rounded-full border border-white/5">
            {playlists.length} Total
          </span>
        </div>

        <div className="grid gap-4">
          {playlists.length === 0 ? (
            <div className="text-center p-12 rounded-3xl border border-dashed border-white/10 bg-secondary/10">
              <Database className="w-12 h-12 text-muted-foreground/20 mx-auto mb-4" />
              <p className="text-muted-foreground mb-4">
                You haven't added any playlists yet.
              </p>
              <Link to="/add-playlist">
                <Button variant="outline">Import your first M3U link</Button>
              </Link>
            </div>
          ) : (
            playlists.map((playlist) => {
              const isActive = currentPlaylist?.id === playlist.id;
              return (
                <div
                  key={playlist.id}
                  className={cn(
                    "group relative overflow-hidden rounded-2xl border transition-all duration-300",
                    isActive
                      ? "bg-primary/5 border-primary/50 ring-1 ring-primary/20 shadow-lg shadow-primary/5"
                      : "bg-secondary/20 border-white/5 hover:border-white/10 hover:bg-secondary/30",
                  )}
                >
                  <div className="p-5 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div
                        className={cn(
                          "w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-colors",
                          isActive
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-muted-foreground",
                        )}
                      >
                        {playlist.type === "XTREAM_API" ? (
                          <ShieldCheck className="w-6 h-6" />
                        ) : (
                          <Globe className="w-6 h-6" />
                        )}
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-lg">{playlist.name}</h3>
                          {isActive && (
                            <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/20">
                              <CheckCircle2 className="w-3 h-3" /> Active
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground font-mono truncate max-w-[200px] md:max-w-md">
                          {playlist.url}
                        </p>
                        <div className="flex items-center gap-3 pt-1">
                          <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            Added{" "}
                            {new Date(
                              playlist.lastUpdated,
                            ).toLocaleDateString()}
                          </span>
                          <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                            <Database className="w-3 h-3" />
                            {playlist.type === "XTREAM_API"
                              ? "Xtream API"
                              : "M3U Link"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 mt-2 md:mt-0 self-end md:self-center">
                      {!isActive && (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => selectPlaylist(playlist.id)}
                          className="font-semibold"
                        >
                          Switch to this
                        </Button>
                      )}
                      {isActive && (
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={loading}
                          onClick={() => refreshContent()}
                          className="border-primary/20 hover:bg-primary/10"
                        >
                          <RefreshCw
                            className={cn(
                              "w-4 h-4 mr-2",
                              loading && "animate-spin",
                            )}
                          />
                          Sync Content
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removePlaylist(playlist.id)}
                        className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* App Preferences Placeholder */}
      <section className="pt-6 border-t border-white/5 space-y-6">
        <h2 className="text-lg font-semibold px-2">Application Preferences</h2>
        <div className="rounded-3xl bg-secondary/10 border border-white/5 divide-y divide-white/5">
          <div className="p-6 flex items-center justify-between">
            <div className="space-y-1">
              <h4 className="font-medium">Video Player Backend</h4>
              <p className="text-xs text-muted-foreground">
                Choose the internal engine used for streaming.
              </p>
            </div>
            <Button variant="outline" size="sm" className="bg-background/50">
              Auto-Detect
            </Button>
          </div>
          <div className="p-6 flex items-center justify-between">
            <div className="space-y-1">
              <h4 className="font-medium">Hardcore Dark Mode</h4>
              <p className="text-xs text-muted-foreground">
                Use absolute black #000 for OLED screens.
              </p>
            </div>
            <div className="w-10 h-6 bg-primary rounded-full relative flex items-center px-1">
              <div className="w-4 h-4 bg-primary-foreground rounded-full ml-auto shadow-sm" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
