import { ChevronRight, Info, Play, Star, Tv } from "lucide-react";
import { IptvItem } from "../context/IptvContext";
import { Button } from "./ui/button";

export const Card = ({
  item,
  onClick,
  isChannel = false,
}: {
  item: IptvItem;
  onClick: () => void;
  isChannel?: boolean;
}) => {
  return (
    <div className="group space-y-3 cursor-pointer select-none active:scale-[0.98] transition-transform">
      <div
        onClick={onClick}
        className="relative aspect-[2/3] rounded-3xl overflow-hidden bg-black/40 border border-white/5 transition-all duration-100 group-hover:scale-[1.01]  group-hover:border-primary/30"
      >
        {/* Poster Image */}
        {item.logo ? (
          <img
            src={item.logo}
            alt=""
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            loading="lazy"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.display = "none";
            }}
          />
        ) : null}

        {/* Fallback Icon */}
        <div className="absolute inset-0 -z-10 flex flex-col items-center justify-center text-muted-foreground/5 p-4 text-center">
          <Tv className="w-12 h-12 mb-2" />
          <span className="text-[10px] font-black uppercase tracking-widest leading-none">
            NO POSTER
          </span>
        </div>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-2">
          {item.rating && item.rating !== "0" && (
            <div className="px-2 py-1 rounded-lg bg-black/60 backdrop-blur-md border border-white/10 flex items-center gap-1.5 shadow-lg">
              <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
              <span className="text-[10px] font-bold text-white">
                {item.rating}
              </span>
            </div>
          )}
          {item.year && (
            <div className="px-2 py-1 rounded-lg bg-black/60 backdrop-blur-md border border-white/10 text-[10px] font-bold text-white shadow-lg">
              {item.year}
            </div>
          )}
        </div>
        {isChannel ? (
          <div className="absolute inset-0 bg-primary/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center ">
            <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center shadow-2xl scale-75 group-hover:scale-100 transition-all duration-100">
              <Play className="w-6 h-6 fill-current text-primary-foreground ml-1" />
            </div>
          </div>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-100 flex flex-col justify-end p-4 ">
            <div className="space-y-3 transform translate-y-6 group-hover:translate-y-0 transition-transform duration-100">
              <div className="flex gap-2">
                <Button
                  size="sm"
                  className="flex-1 font-bold h-9 shadow-xl shadow-primary/20"
                >
                  Details
                </Button>
                <Button
                  size="icon"
                  variant="secondary"
                  className="h-9 w-9 backdrop-blur-md bg-white/10 border-white/10 hover:bg-white/20"
                >
                  <Info className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="px-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-bold text-sm line-clamp-1 group-hover:text-primary transition-colors">
            {item.name}
          </h3>
          <ChevronRight className="w-3 h-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
        </div>
      </div>
    </div>
  );
};
