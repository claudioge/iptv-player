import * as React from "react";
import { Play, Plus, Search, Tv, Film, MonitorPlay, History } from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";

export default function Home() {
  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-900/40 via-background to-background border border-white/10 p-8 md:p-12">
        <div className="relative z-10 max-w-2xl">
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-4">
            Your Premium <span className="text-primary">IPTV</span> Experience
          </h1>
          <p className="text-muted-foreground text-lg mb-8">
            Stream your favorite live channels, movies, and TV shows in one place.
            High performance, modern design, and cross-platform support.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Enter M3U Playlist URL..."
                className="pl-10 h-12 bg-secondary/50 border-white/10 w-full"
              />
            </div>
            <Button size="lg" className="h-12 px-8 font-semibold">
              <Plus className="mr-2 w-5 h-5" />
              Add Playlist
            </Button>
          </div>
        </div>

        {/* Decorative Background Element */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-primary/10 rounded-full blur-[100px] pointer-events-none" />
      </section>

      {/* Quick Access Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Live TV", icon: Tv, color: "text-blue-400", bg: "bg-blue-400/10", count: "2,400+ Channels" },
          { label: "Movies", icon: Film, color: "text-purple-400", bg: "bg-purple-400/10", count: "15,000+ Titles" },
          { label: "TV Series", icon: MonitorPlay, color: "text-emerald-400", bg: "bg-emerald-400/10", count: "1,200+ Series" },
          { label: "Recent", icon: History, color: "text-orange-400", bg: "bg-orange-400/10", count: "Continue watching" },
        ].map((item) => (
          <div
            key={item.label}
            className="group p-6 rounded-2xl bg-secondary/30 border border-white/5 hover:border-primary/50 transition-all duration-300 cursor-pointer"
          >
            <div className={`w-12 h-12 rounded-xl ${item.bg} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
              <item.icon className={`w-6 h-6 ${item.color}`} />
            </div>
            <h3 className="font-semibold text-lg">{item.label}</h3>
            <p className="text-sm text-muted-foreground">{item.count}</p>
          </div>
        ))}
      </section>

      {/* Featured Section Placeholder */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold tracking-tight">Featured Content</h2>
          <Button variant="ghost" size="sm" className="text-muted-foreground">View all</Button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="group space-y-3">
              <div className="aspect-[2/3] rounded-xl bg-secondary/50 overflow-hidden relative border border-white/5">
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Button size="icon" className="rounded-full scale-110">
                    <Play className="fill-current" />
                  </Button>
                </div>
                {/* Image Placeholder */}
                <div className="w-full h-full flex items-center justify-center text-muted-foreground/20 italic">
                  Poster {i}
                </div>
              </div>
              <div>
                <h4 className="font-medium text-sm truncate">Premium Title {i}</h4>
                <p className="text-xs text-muted-foreground">Action • 2024</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Recent Activity Placeholder */}
      <section className="p-8 rounded-2xl bg-secondary/20 border border-white/5 flex flex-col items-center text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
          <History className="w-8 h-8 text-muted-foreground" />
        </div>
        <div className="max-w-xs space-y-2">
          <h3 className="text-xl font-semibold">No recent history</h3>
          <p className="text-sm text-muted-foreground">
            Start watching a channel or a movie to see your activity here.
          </p>
        </div>
      </section>
    </div>
  );
}
