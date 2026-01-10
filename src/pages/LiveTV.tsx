import * as React from "react";
import { Search, Tv, Play, ChevronRight, Filter } from "lucide-react";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { cn } from "../lib/utils";

const CATEGORIES = [
  "All Channels",
  "Entertainment",
  "Movies",
  "Sports",
  "News",
  "Documentary",
  "Kids",
  "Music",
  "International",
];

const MOCK_CHANNELS = Array.from({ length: 24 }).map((_, i) => ({
  id: i,
  name: `Channel ${i + 1}`,
  category: CATEGORIES[Math.floor(Math.random() * (CATEGORIES.length - 1)) + 1],
  logo: null,
  nowPlaying: "Current Program Name",
}));

export default function LiveTV() {
  const [activeCategory, setActiveCategory] = React.useState("All Channels");

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-500">
      {/* Header & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Live TV</h1>
          <p className="text-muted-foreground text-sm">
            Browse and stream from over 2,000 live channels.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search channels..."
              className="pl-9 bg-secondary/30 border-white/5"
            />
          </div>
          <Button variant="outline" size="icon" className="shrink-0 border-white/5 bg-secondary/30">
            <Filter className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Categories Sidebar/Scrollable */}
        <aside className="w-full md:w-56 shrink-0">
          <div className="flex md:flex-col overflow-x-auto md:overflow-x-visible pb-2 md:pb-0 gap-1 no-scrollbar">
            {CATEGORIES.map((category) => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={cn(
                  "px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all text-left",
                  activeCategory === category
                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                    : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
                )}
              >
                {category}
              </button>
            ))}
          </div>
        </aside>

        {/* Channels Grid */}
        <div className="flex-1">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {MOCK_CHANNELS.map((channel) => (
              <div
                key={channel.id}
                className="group relative flex flex-col gap-3 p-3 rounded-xl bg-secondary/20 border border-white/5 hover:border-primary/50 hover:bg-secondary/40 transition-all cursor-pointer"
              >
                {/* Logo Placeholder */}
                <div className="aspect-video rounded-lg bg-black/40 flex items-center justify-center overflow-hidden relative">
                  <Tv className="w-8 h-8 text-muted-foreground/20" />

                  {/* Play Overlay */}
                  <div className="absolute inset-0 bg-primary/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center shadow-xl scale-90 group-hover:scale-100 transition-transform">
                      <Play className="w-5 h-5 fill-current" />
                    </div>
                  </div>

                  {/* Category Badge */}
                  <div className="absolute top-2 left-2 px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-black/60 text-white border border-white/10 backdrop-blur-sm">
                    {channel.category}
                  </div>
                </div>

                <div className="space-y-1 px-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-semibold text-sm truncate">{channel.name}</h3>
                    <ChevronRight className="w-3 h-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <p className="text-[11px] text-muted-foreground truncate">
                      {channel.nowPlaying}
                    </p>
                    {/* Progress bar placeholder for current show */}
                    <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-primary w-1/3" />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Load More */}
          <div className="mt-10 flex justify-center">
            <Button variant="ghost" className="text-muted-foreground">
              Load More Channels
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
