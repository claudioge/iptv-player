import * as React from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Plus,
  Link as LinkIcon,
  FileText,
  ShieldCheck,
  Info,
  ChevronLeft,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { useIptv } from "../context/IptvContext";
import { db } from "../lib/db";

/**
 * AddPlaylist Page
 * Allows users to input an M3U link or Xtream Codes URL.
 * Uses the useIptv hook to determine the playlist type and save it.
 */
export default function AddPlaylist() {
  const navigate = useNavigate();
  const { addPlaylist, loading, error } = useIptv();

  const [url, setUrl] = React.useState("");
  const [name, setName] = React.useState("");
  const [isSuccess, setIsSuccess] = React.useState(false);
  const [localError, setLocalError] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;

    setLocalError(null);
    try {
      await addPlaylist(url, name || undefined);
      setIsSuccess(true);

      // Navigate back home after a short delay to show success state
      setTimeout(() => {
        navigate("/");
      }, 1500);
    } catch (err: any) {
      console.error("Failed to add playlist:", err);
      setLocalError(
        err.message ||
          "Failed to parse playlist. Please verify the URL and your internet connection.",
      );
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Navigation Back */}
      <div className="space-y-2">
        <Link
          to="/"
          className="inline-flex items-center text-sm text-muted-foreground hover:text-primary transition-colors mb-4 group"
        >
          <ChevronLeft className="w-4 h-4 mr-1 group-hover:-translate-x-1 transition-transform" />
          Back to Home
        </Link>
        <h1 className="text-3xl font-bold tracking-tight">Add M3U Playlist</h1>
        <p className="text-muted-foreground">
          Enter an M3U or M3U8 link to import your live channels and VOD
          content.
        </p>
      </div>

      {/* Import Form */}
      <div className="bg-secondary/20 border border-white/5 rounded-2xl p-6 md:p-8 space-y-6 backdrop-blur-sm">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="playlist-url" className="text-sm font-medium px-1">
              Playlist URL
            </label>
            <div className="relative">
              <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="playlist-url"
                type="url"
                placeholder="https://example.com/playlist.m3u"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="pl-10 h-12 bg-background/50 border-white/10 focus:ring-primary transition-all"
                disabled={loading || isSuccess}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="playlist-name" className="text-sm font-medium px-1">
              Playlist Name (Optional)
            </label>
            <Input
              id="playlist-name"
              placeholder="e.g. My Premium IPTV"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-12 bg-background/50 border-white/10 focus:ring-primary transition-all"
              disabled={loading || isSuccess}
            />
          </div>

          {/* Error Feedback */}
          {(localError || error) && (
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20 flex items-start gap-3 text-destructive text-sm animate-in fade-in zoom-in-95">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="leading-relaxed">{localError || error}</p>
                </div>
              </div>

              {/* Emergency Reset for Database Errors */}
              {(localError || error)?.toString().includes("objectStore") && (
                <div className="p-4 rounded-xl bg-orange-500/10 border border-orange-500/20 space-y-3">
                  <div className="flex items-center gap-2 text-orange-500">
                    <AlertCircle className="w-4 h-4" />
                    <span className="text-xs font-bold uppercase tracking-wider">
                      Database Sync Issue Detected
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    A critical database error occurred. Resetting the local
                    storage will fix this by recreating the necessary tables.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="w-full h-9 text-xs border-orange-500/20 hover:bg-orange-500/10 hover:text-orange-500"
                    onClick={() => db.deleteAndRecreate()}
                  >
                    Emergency Database Reset
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* Action Button */}
          <Button
            type="submit"
            className="w-full h-12 text-base font-semibold transition-all active:scale-[0.98]"
            disabled={!url || loading || isSuccess}
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Analyzing Playlist...
              </>
            ) : isSuccess ? (
              <>
                <CheckCircle2 className="mr-2 h-5 w-5 text-emerald-400" />
                Playlist Added Successfully!
              </>
            ) : (
              <>
                <Plus className="mr-2 h-5 w-5" />
                Add Playlist
              </>
            )}
          </Button>
        </form>

        {/* Info Badges */}
        <div className="pt-4 border-t border-white/5 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-start gap-3 p-3 rounded-xl bg-primary/5 border border-primary/10 transition-colors hover:bg-primary/10">
            <ShieldCheck className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-xs font-bold uppercase tracking-wider text-primary">
                Secure
              </h4>
              <p className="text-[11px] text-muted-foreground leading-tight">
                All playlist data and credentials are stored strictly on your
                local device.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-3 rounded-xl bg-blue-500/5 border border-blue-500/10 transition-colors hover:bg-blue-500/10">
            <Info className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-xs font-bold uppercase tracking-wider text-blue-400">
                Supported
              </h4>
              <p className="text-[11px] text-muted-foreground leading-tight">
                Works with Xtream Codes API and standard M3U/M3U8 file formats.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Help Section */}
      <div className="rounded-2xl border border-dashed border-white/10 p-8 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto">
          <FileText className="w-6 h-6 text-muted-foreground" />
        </div>
        <div className="space-y-2">
          <h3 className="font-medium text-lg">Where can I find my link?</h3>
          <p className="text-sm text-muted-foreground max-w-sm mx-auto">
            Contact your IPTV service provider. They typically provide a "M3U
            Plus" link or Xtream login credentials in your subscription portal.
          </p>
        </div>
      </div>
    </div>
  );
}
