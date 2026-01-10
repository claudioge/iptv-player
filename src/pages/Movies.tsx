import * as React from "react";
import { Search, Play, Star, Filter, Info, ChevronRight } from "lucide-react";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { cn } from "../lib/utils";

const CATEGORIES = [
  "All Movies",
  "Action",
  "Comedy",
  "Horror",
  "Sci-Fi",
  "Drama",
  "Thriller",
  "Animation",
  "Documentary",
];

const MOCK_MOVIES = Array.from({ length: 18 }).map((_, i) => ({
  id: i,
  title: `Premium Movie Title ${i + 1}`,
  year: 2020 + (i % 5),
  rating: (8 + Math.random() * 2).toFixed(1),
  genre: CATEGORIES[Math.floor(Math.random() * (CATEGORIES.length - 1)) + 1],
  duration: "2h 15m",
}));

export default function Movies() {
  const [activeCategory, setActiveCategory] = React.useState("All Movies");

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header & Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Movies</h1>
          <p className="text-muted-foreground text-sm">
            Discover thousands of movies from your playlist.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search movies, actors, directors..."
              className="pl-9 bg-secondary/30 border-white/5 h-11"
            />
          </div>
          <Button variant="outline" size="icon" className="shrink-0 h-11 w-11 border-white/5 bg-secondary/30">
            <Filter className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Category Pills - Horizontal Scroll on Mobile */}
      <div className="flex overflow-x-auto pb-2 -mx-4 px-4 md:mx-0 md:px-0 gap-2 no-scrollbar">
        {CATEGORIES.map((category) => (
          <button
            key={category}
            onClick={() => setActiveCategory(category)}
            className={cn(
              "px-5 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all border",
              activeCategory === category
                ? "bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20"
                : "bg-secondary/20 text-muted-foreground border-white/5 hover:bg-secondary/40 hover:text-foreground"
            )}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Movie Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
        {MOCK_MOVIES.map((movie) => (
          <div key={movie.id} className="group space-y-3 cursor-pointer">
            <div className="relative aspect-[2/3] rounded-2xl overflow-hidden bg-secondary/20 border border-white/5 transition-transform duration-300 group-hover:scale-[1.02] group-hover:shadow-2xl group-hover:shadow-primary/10">
              {/* Poster Placeholder */}
              <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground/10 p-4 text-center">
                <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mb-2">
                  <Play className="w-6 h-6 opacity-20" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-tighter opacity-20 leading-tight">
                  No Poster Available
                </span>
              </div>

              {/* Badges */}
              <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                <div className="px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-md border border-white/10 flex items-center gap-1">
                  <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                  <span className="text-[10px] font-bold">{movie.rating}</span>
                </div>
                <div className="px-2 py-0.5 rounded-md bg-primary/90 text-primary-foreground text-[9px] font-bold uppercase tracking-wider">
                  4K
                </div>
              </div>

              {/* Hover Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col justify-end p-4">
                <div className="space-y-3 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                  <div className="flex gap-2">
                    <Button size="sm" className="flex-1 font-bold">
                      <Play className="w-3 h-3 mr-1.5 fill-current" /> Play
                    </Button>
                    <Button size="sm" variant="secondary" className="px-2">
                      <Info className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            <div className="px-1">
              <h3 className="font-semibold text-sm line-clamp-1 group-hover:text-primary transition-colors">
                {movie.title}
              </h3>
              <div className="flex items-center gap-2 text-[11px] text-muted-foreground mt-0.5">
                <span>{movie.year}</span>
                <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                <span>{movie.genre}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination / Load More */}
      <div className="pt-10 flex flex-col items-center gap-4">
        <p className="text-xs text-muted-foreground">Showing 18 of 15,240 movies</p>
        <Button variant="outline" className="px-10 border-white/5 bg-secondary/20 hover:bg-secondary/40">
          Load More
        </Button>
      </div>
    </div>
  );
}
