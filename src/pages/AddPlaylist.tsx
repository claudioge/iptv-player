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
  Text,
  X,
} from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { cn } from "../lib/utils";
import { parse } from "iptv-playlist-parser";

export default function AddPlaylist() {
  const navigate = useNavigate();
  const [url, setUrl] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const [isSuccess, setIsSuccess] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;

    setIsLoading(true);
    // Simulate API call/parsing
    //
    try {
      const res1 = await fetch(url);
      const res = parse(await res1.text());
      console.log("result", res);
    } catch (error) {
      console.error(error);
      if (error instanceof Error) {
        setError(error.message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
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

      {/* Form Card */}
      <div className="bg-secondary/20 border border-white/5 rounded-2xl p-6 md:p-8 space-y-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="playlist-url" className="text-sm font-medium px-1">
              Playlist URL
            </label>
            <div className="relative">
              <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="playlist-url"
                placeholder="https://example.com/playlist.m3u"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="pl-10 h-12 bg-background/50 border-white/10 focus:ring-primary"
                disabled={isLoading || isSuccess}
                required
              />
            </div>
            {error && (
              <div className="flex items-center space-x-2">
                <X className="w-4 h-4 text-red-500" />
                <h2 className="text-red-500">{error}</h2>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="playlist-name" className="text-sm font-medium px-1">
              Playlist Name (Optional)
            </label>
            <Input
              id="playlist-name"
              placeholder="e.g. My Premium IPTV"
              className="h-12 bg-background/50 border-white/10"
              disabled={isLoading || isSuccess}
            />
          </div>

          <Button
            type="submit"
            className="w-full h-12 text-base font-semibold"
            disabled={!url || isLoading || isSuccess}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Parsing Playlist...
              </>
            ) : isSuccess ? (
              <>
                <CheckCircle2 className="mr-2 h-5 w-5 text-emerald-400" />
                Playlist Added!
              </>
            ) : (
              <>
                <Plus className="mr-2 h-5 w-5" />
                Add Playlist
              </>
            )}
          </Button>
        </form>

        <div className="pt-4 border-t border-white/5 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-start gap-3 p-3 rounded-xl bg-primary/5 border border-primary/10">
            <ShieldCheck className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-xs font-bold uppercase tracking-wider text-primary">
                Secure
              </h4>
              <p className="text-[11px] text-muted-foreground">
                Your links are stored locally on this device.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-3 rounded-xl bg-blue-500/5 border border-blue-500/10">
            <Info className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-xs font-bold uppercase tracking-wider text-blue-400">
                Supported
              </h4>
              <p className="text-[11px] text-muted-foreground">
                Compatible with standard M3U and M3U8 formats.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Instructions */}
      <div className="rounded-2xl border border-dashed border-white/10 p-6 text-center space-y-3">
        <FileText className="w-8 h-8 text-muted-foreground mx-auto" />
        <h3 className="font-medium">Need help finding a link?</h3>
        <p className="text-sm text-muted-foreground max-w-sm mx-auto">
          Contact your IPTV provider to get your unique M3U URL. Most providers
          offer it in your account dashboard.
        </p>
      </div>
    </div>
  );
}
