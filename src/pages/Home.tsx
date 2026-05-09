import * as React from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Play,
  Plus,
  Search,
  Tv,
  Film,
  MonitorPlay,
  History,
  ArrowRight,
  Loader2,
  Database,
  Info,
  LogIn,
} from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { useIptv } from "../context/IptvContext";
import { ContentGrid } from "../components/ContentGrid";

/**
 * Home Page
 * Displays a personalized dashboard based on the active IPTV playlist.
 * Shows library statistics, featured content, and quick access to categories.
 */
export default function Home() {
  const navigate = useNavigate();
  const {
    currentPlaylist,
    liveStreams,
    movies,
    series,
    loading,
    setPlayingItem,
  } = useIptv();
  const [searchQuery, setSearchQuery] = React.useState("");

  // Featured items - first 6 movies
  const featuredMovies = React.useMemo(() => movies.slice(0, 6), [movies]);

  // Recent channels - first 6 live channels
  const featuredLive = React.useMemo(
    () => liveStreams.slice(0, 6),
    [liveStreams],
  );

  const handleDetails = (type: "movie" | "series", id: string | number) => {
    navigate(`/details/${type}/${id}`);
  };

  const filteredMovies = React.useMemo(
    () =>
      movies.filter((movie) =>
        movie.name.toLowerCase().includes(searchQuery.toLowerCase()),
      ),
    [movies, searchQuery],
  );
  const filteredSeries = React.useMemo(
    () =>
      series.filter((series) =>
        series.name.toLowerCase().includes(searchQuery.toLowerCase()),
      ),
    [series, searchQuery],
  );
  const filteredChannels = React.useMemo(
    () =>
      liveStreams.filter((channel) =>
        channel.name.toLowerCase().includes(searchQuery.toLowerCase()),
      ),
    [liveStreams, searchQuery],
  );

  const searchResults = React.useMemo(
    () => [...filteredMovies, ...filteredSeries, ...filteredChannels],
    [filteredMovies, filteredSeries, filteredChannels],
  );

  if (!currentPlaylist && !loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] text-center space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="relative">
          <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center border border-primary/20">
            <Tv className="w-12 h-12 text-primary" />
          </div>
          <div className="absolute -top-2 -right-2 w-8 h-8 bg-background rounded-full border border-white/5 flex items-center justify-center">
            <Plus className="w-4 h-4 text-muted-foreground" />
          </div>
        </div>

        <div className="max-w-md space-y-4">
          <h1 className="text-4xl font-bold tracking-tight">
            Welcome to IPTV Player
          </h1>
          <p className="text-muted-foreground text-lg">
            Connect your favorite M3U playlist or Xtream Codes service to start
            streaming live channels, movies, and shows.
          </p>
        </div>

        <Link to="/add-playlist">
          <Button
            size="lg"
            className="h-14 px-10 text-lg font-bold shadow-xl shadow-primary/20"
          >
            <Plus className="mr-2 w-6 h-6" />
            Add Your First Playlist
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-12 pb-10 animate-in fade-in duration-700">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-indigo-900/40 via-background to-background border border-white/10 p-8 md:p-14">
        <div className="relative z-10 max-w-2xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-bold text-primary uppercase tracking-widest">
            <Database className="w-3 h-3" />
            {currentPlaylist?.name || "Active Playlist"}
          </div>

          <h1 className="text-4xl md:text-6xl font-black tracking-tighter leading-none">
            Stream Everything <br />
            <span className="text-primary">In One Place.</span>
          </h1>

          <p className="text-muted-foreground text-lg max-w-lg leading-relaxed">
            Experience premium playback for{" "}
            {liveStreams.length.toLocaleString()} channels and over{" "}
            {(movies.length + series.length).toLocaleString()} VOD titles.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <div className="relative flex-1 group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <Input
                placeholder="Search across all content..."
                className="pl-12 h-14 bg-secondary/40 border-white/10 w-full rounded-2xl text-base focus:ring-primary focus:bg-secondary/60 transition-all"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Link to="/live">
              <Button
                size="lg"
                className="h-14 px-8 font-bold rounded-2xl group"
              >
                Watch Live
                <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Decorative Background Element */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] pointer-events-none animate-pulse" />
      </section>

      {searchQuery ? (
        <div className="flex flex-col h-[calc(100vh-8rem)] gap-8 animate-in fade-in duration-300">
          <ContentGrid
            filteredItems={searchResults}
            title="Search Results"
            loading={loading}
            error={null}
            icon={<div className="w-12 h-12 text-muted-foreground/20 mb-4" />}
            handleDetails={(item: any) => {
              // Handle search result click - could setPlayingItem or navigate to details
              console.log('Search item clicked:', item);
            }}
          />
        </div>
      ) : (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              label: "Live TV",
              icon: Tv,
              color: "text-blue-400",
              bg: "bg-blue-400/10",
              count: `${liveStreams.length.toLocaleString()} Channels`,
              link: "/live",
            },
            {
              label: "Movies",
              icon: Film,
              color: "text-purple-400",
              bg: "bg-purple-400/10",
              count: `${movies.length.toLocaleString()} Titles`,
              link: "/movies",
            },
            {
              label: "TV Series",
              icon: MonitorPlay,
              color: "text-emerald-400",
              bg: "bg-emerald-400/10",
              count: `${series.length.toLocaleString()} Series`,
              link: "/series",
            },
            {
              label: "Recently Added",
              icon: History,
              color: "text-orange-400",
              bg: "bg-orange-400/10",
              count: "Check latest content",
              link: "/recents",
            },
          ].map((item) => (
            <Link
              key={item.label}
              to={item.link}
              className="group p-6 rounded-3xl bg-secondary/20 border border-white/5 hover:border-primary/40 hover:bg-secondary/30 transition-all duration-300 shadow-sm"
            >
              <div
                className={`w-14 h-14 rounded-2xl ${item.bg} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500 shadow-inner`}
              >
                <item.icon className={`w-7 h-7 ${item.color}`} />
              </div>
              <h3 className="font-bold text-xl mb-1">{item.label}</h3>
              <p className="text-sm text-muted-foreground font-medium opacity-70 group-hover:opacity-100 transition-opacity">
                {loading ? "Counting..." : item.count}
              </p>
            </Link>
          ))}
        </section>
      )}

      {/* Featured Movies Section */}
      {movies.length > 0 && !searchQuery.length && (
        <section className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-2xl font-bold tracking-tight flex items-center gap-3">
              <Film className="text-primary w-6 h-6" />
              Featured Movies
            </h2>
            <Link
              to="/movies"
              className="text-sm font-bold text-muted-foreground hover:text-primary transition-colors flex items-center gap-1 group"
            >
              View Collection
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {featuredMovies.map((movie) => (
              <div
                key={movie.id}
                className="group space-y-3 cursor-pointer"
                onClick={() => handleDetails("movie", movie.id)}
              >
                <div className="aspect-[2/3] rounded-2xl bg-secondary/30 overflow-hidden relative border border-white/5 transition-all duration-500 group-hover:scale-[1.05] group-hover:shadow-2xl group-hover:shadow-primary/10">
                  {movie.logo ? (
                    <img
                      src={movie.logo}
                      alt=""
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground/10 p-4 text-center">
                      <Film className="w-10 h-10 opacity-20" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center">
                    <div className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center shadow-xl scale-90 group-hover:scale-100 transition-transform">
                      <Info className="w-6 h-6 text-white" />
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="font-bold text-sm truncate group-hover:text-primary transition-colors">
                    {movie.name}
                  </h4>
                  <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">
                    {movie.year || "Movie"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Discover Live Channels */}
      {liveStreams.length > 0 && !searchQuery.length && (
        <section className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-2xl font-bold tracking-tight flex items-center gap-3">
              <Tv className="text-primary w-6 h-6" />
              Live Now
            </h2>
            <Link
              to="/live"
              className="text-sm font-bold text-muted-foreground hover:text-primary transition-colors flex items-center gap-1 group"
            >
              All Channels
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {featuredLive.map((channel) => (
              <div
                key={channel.id}
                className="group flex flex-col gap-3 p-3 rounded-2xl bg-secondary/10 border border-white/5 hover:border-primary/30 hover:bg-secondary/20 transition-all cursor-pointer"
                onClick={() => setPlayingItem(channel)}
              >
                <div className="aspect-video rounded-xl bg-black/40 flex items-center justify-center relative overflow-hidden">
                  {channel.logo ? (
                    <img
                      src={channel.logo}
                      alt=""
                      className="w-full h-full object-contain p-2"
                      loading="lazy"
                    />
                  ) : (
                    <Tv className="w-8 h-8 text-muted-foreground/20" />
                  )}
                  <div className="absolute inset-0 bg-primary/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                    <Play className="w-6 h-6 fill-current text-primary" />
                  </div>
                </div>
                <h4 className="font-bold text-xs truncate text-center group-hover:text-primary transition-colors px-1">
                  {channel.name}
                </h4>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Empty Content / Loading State for Sidebar Items */}
      {loading && (
        <div className="p-20 rounded-[3rem] bg-secondary/10 border border-dashed border-white/10 flex flex-col items-center justify-center text-center space-y-4">
          <Loader2 className="w-12 h-12 text-primary animate-spin" />
          <div className="space-y-1">
            <h3 className="text-xl font-bold">Synchronizing Library</h3>
            <p className="text-muted-foreground text-sm max-w-xs">
              We're organizing your channels and movies. This only happens once.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
