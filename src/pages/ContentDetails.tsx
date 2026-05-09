import * as React from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Play,
  Star,
  Clock,
  ChevronLeft,
  Calendar,
  Tv,
  Loader2,
  Info,
  ListVideo,
  AlertCircle,
} from "lucide-react";
import { Button } from "../components/ui/button";
import { useIptv } from "../context/IptvContext";
import { cn } from "../lib/utils";

/**
 * ContentDetails Page
 * Immersive Netflix-style overview for Movies and Series.
 * Handles season/episode selection for TV Shows.
 */
export default function ContentDetails() {
  const { type, id } = useParams<{ type: string; id: string }>();
  const navigate = useNavigate();
  const {
    movies,
    series,
    getSeriesInfo,
    setPlayingItem,
    movieCategories,
    seriesCategories,
    currentPlaylist,
  } = useIptv();

  const [item, setItem] = React.useState<any>(null);
  const [seriesInfo, setSeriesInfo] = React.useState<any>(null);
  const [activeSeason, setActiveSeason] = React.useState<string | number>(0);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const findItem = () => {
      if (type === "movie") {
        return movies.find((m) => String(m.id) === String(id));
      } else if (type === "series") {
        return series.find((s) => String(s.id) === String(id));
      }
      return null;
    };

    const foundItem = findItem();
    if (foundItem) {
      setItem(foundItem);
      if (type === "series") {
        getSeriesInfo(foundItem.id).then((info) => {
          if (info) {
            setSeriesInfo(info);
            // Default to first season available
            const seasons = Object.keys(info.episodes || {});
            if (seasons.length > 0) setActiveSeason(seasons[0]);
          }
          setLoading(false);
        });
      } else {
        setLoading(false);
      }
    } else {
      setLoading(false);
    }
  }, [id, type, movies, series, getSeriesInfo]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] space-y-4">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
        <p className="text-muted-foreground animate-pulse font-medium">
          Retrieving details...
        </p>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] text-center">
        <AlertCircle className="w-16 h-16 text-muted-foreground/20 mb-4" />
        <h2 className="text-2xl font-bold">Content Not Found</h2>
        <p className="text-muted-foreground mb-6">
          The item you are looking for is no longer available in this playlist.
        </p>
        <Button onClick={() => navigate(-1)}>Go Back</Button>
      </div>
    );
  }

  const categoryName =
    type === "movie"
      ? movieCategories.find((c) => String(c.id) === String(item.category_id))
          ?.name
      : seriesCategories.find((c) => String(c.id) === String(item.category_id))
          ?.name;

  return (
    <div className="relative -mt-6 -mx-4 md:-mx-8 animate-in fade-in duration-700">
      {/* Immersive Hero Backdrop */}
      <div className="relative h-[60vh] md:h-[75vh] w-full overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center transition-transform duration-1000 scale-105"
          style={{ backgroundImage: `url(${item.logo})` }}
        >
          <div className="absolute inset-0 bg-black/60 backdrop-blur-xl" />
        </div>

        {/* Gradients to blend with background */}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/20 to-transparent" />

        {/* Content Details Overlay */}
        <div className="absolute inset-0 flex flex-col justify-end p-6 md:p-12 pb-20 md:pb-32 max-w-7xl mx-auto w-full">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(-1)}
            className="absolute top-8 left-6 md:left-12 text-white/70 hover:text-white hover:bg-white/10 rounded-full pl-2 pr-4 h-10 border border-white/5 backdrop-blur-md"
          >
            <ChevronLeft className="w-5 h-5 mr-1" />
            Back
          </Button>

          <div className="flex flex-col md:flex-row gap-8 items-end md:items-start">
            {/* Poster Card */}
            <div className="hidden md:block w-64 shrink-0 aspect-[2/3] rounded-2xl overflow-hidden shadow-2xl border border-white/10 animate-in slide-in-from-left-8 duration-700">
              <img
                src={item.logo}
                alt=""
                className="w-full h-full object-cover"
              />
            </div>

            {/* Metadata */}
            <div className="space-y-6 flex-1 animate-in slide-in-from-bottom-8 duration-700 delay-150">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <span className="px-2 py-0.5 rounded bg-primary text-primary-foreground text-[10px] font-black uppercase tracking-widest">
                    {type === "movie" ? "Movie" : "Series"}
                  </span>
                  <span className="text-white/60 text-sm font-bold uppercase tracking-wider">
                    {categoryName}
                  </span>
                </div>
                <h1 className="text-4xl md:text-7xl font-black tracking-tighter text-white drop-shadow-2xl">
                  {item.name}
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-6 text-white/80 font-bold text-sm">
                <div className="flex items-center gap-2">
                  <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                  <span>{item.rating || "N/A"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-primary" />
                  <span>{item.year || "N/A"}</span>
                </div>
                {seriesInfo?.info?.releaseDate && (
                  <span className="text-white/40">
                    Released: {seriesInfo.info.releaseDate}
                  </span>
                )}
              </div>

              <p className="text-lg text-white/70 max-w-2xl leading-relaxed line-clamp-3 md:line-clamp-none">
                {seriesInfo?.info?.plot ||
                  "No plot summary available for this title. Enjoy premium streaming with high-quality playback and optimized bitrate."}
              </p>

              <div className="flex flex-wrap gap-4 pt-4">
                {type === "movie" ? (
                  <Button
                    size="lg"
                    onClick={() => setPlayingItem(item)}
                    className="h-14 px-10 text-lg font-black rounded-2xl shadow-xl shadow-primary/20 hover:scale-105 transition-transform"
                  >
                    <Play className="w-6 h-6 mr-2 fill-current" />
                    Watch Now
                  </Button>
                ) : (
                  <Button
                    size="lg"
                    variant="secondary"
                    className="h-14 px-10 text-lg font-black rounded-2xl bg-white/10 border border-white/10 hover:bg-white/20 transition-all backdrop-blur-md"
                    onClick={() =>
                      document
                        .getElementById("episodes")
                        ?.scrollIntoView({ behavior: "smooth" })
                    }
                  >
                    <ListVideo className="w-6 h-6 mr-2" />
                    Browse Episodes
                  </Button>
                )}
                <Button
                  size="icon"
                  className="h-14 w-14 rounded-2xl bg-white/10 border border-white/10 hover:bg-white/20 transition-all backdrop-blur-md"
                >
                  <Info className="w-6 h-6" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Episodes Section (Series Only) */}
      {type === "series" && seriesInfo && (
        <div
          id="episodes"
          className="max-w-7xl mx-auto px-6 md:px-12 py-12 space-y-10"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-white/5 pb-8">
            <h2 className="text-3xl font-black tracking-tight flex items-center gap-4">
              <Tv className="w-8 h-8 text-primary" />
              Seasons & Episodes
            </h2>

            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
              {Object.keys(seriesInfo.episodes || {}).map((seasonNum) => (
                <button
                  key={seasonNum}
                  onClick={() => setActiveSeason(seasonNum)}
                  className={cn(
                    "px-6 py-2.5 rounded-xl text-sm font-black uppercase tracking-widest transition-all border",
                    String(activeSeason) === String(seasonNum)
                      ? "bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20"
                      : "bg-secondary/20 text-muted-foreground border-white/5 hover:bg-secondary/40 hover:text-white",
                  )}
                >
                  Season {seasonNum}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {seriesInfo.episodes?.[activeSeason]?.map((episode: any) => (
              <div
                key={episode.id}
                onClick={() => {
                  if (!seriesInfo || !seriesInfo.creds) return;
                  const { baseUrl, username, password } = seriesInfo.creds;

                  // Enhanced stream URL construction with multiple patterns
                  const container =
                    episode.container || episode.info?.container || "ts";
                  const streamUrl = `${baseUrl}/series/${username}/${password}/${episode.id}.${container}`;

                  // Create multiple fallback URLs for different patterns
                  const fallbackUrls = [
                    `${baseUrl}/series/${username}/${password}/${episode.id}.m3u8`, // HLS
                    `${baseUrl}/series/${username}/${password}/${episode.id}.mp4`, // MP4
                    `${baseUrl}/series/${username}/${password}/${episode.id}.mkv`, // MKV
                    `${baseUrl}/series/${username}/${password}/${episode.id}`, // No extension
                    `${baseUrl}/movie/${username}/${password}/${episode.id}.ts`, // Movie endpoint
                    `${baseUrl}/stream/${username}/${password}/${episode.id}.ts`, // Stream endpoint
                    `${baseUrl}/hls/${username}/${password}/${episode.id}.m3u8`, // HLS endpoint
                  ];

                  console.log("🎭 Enhanced series episode URL construction:", {
                    episode_title: episode.title,
                    episode_id: episode.id,
                    container: container,
                    primary_url: streamUrl,
                    fallback_urls: fallbackUrls,
                    episode_data: episode,
                  });

                  // Validate episode has required data before playing
                  if (!episode.id) {
                    console.error(
                      "❌ Episode missing ID, cannot construct stream URL",
                    );
                    return;
                  }

                  setPlayingItem({
                    ...episode,
                    id: `ep-${episode.id}`,
                    name: `S${activeSeason}E${episode.episode_num}: ${episode.title}`,
                    stream_url: streamUrl,
                    stream_url_m3u8: fallbackUrls[0], // First fallback (m3u8)
                    stream_url_alternatives: fallbackUrls, // All fallback options
                    logo: episode.info?.movie_image || item.logo,
                    category_id: `Season ${activeSeason}`,
                  });
                }}
                className="group relative flex gap-4 p-4 rounded-3xl bg-secondary/10 border border-white/5 hover:bg-secondary/20 hover:border-primary/30 transition-all cursor-pointer overflow-hidden"
              >
                <div className="w-32 shrink-0 aspect-video rounded-xl bg-black/40 overflow-hidden relative">
                  <img
                    src={episode.info?.movie_image || item.logo}
                    alt=""
                    className="w-full h-full object-cover transition-transform group-hover:scale-110"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = item.logo;
                    }}
                  />
                  <div className="absolute inset-0 bg-primary/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Play className="w-8 h-8 fill-current text-white" />
                  </div>
                </div>
                <div className="flex-1 min-w-0 flex flex-col justify-center">
                  <span className="text-[10px] font-black text-primary uppercase tracking-widest mb-1">
                    Episode {episode.episode_num}
                  </span>
                  <h4 className="font-bold text-sm truncate group-hover:text-primary transition-colors">
                    {episode.title}
                  </h4>
                  <div className="flex items-center gap-2 text-[10px] text-muted-foreground mt-1 font-bold">
                    <Clock className="w-3 h-3" />
                    {episode.info?.duration || "N/A"}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Suggested Content (Placeholder) */}
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-20 border-t border-white/5">
        <h3 className="text-xl font-black uppercase tracking-widest mb-8 text-white/40">
          More Like This
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="aspect-[2/3] rounded-2xl bg-secondary/10 animate-pulse border border-white/5"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
