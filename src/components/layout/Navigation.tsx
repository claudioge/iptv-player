import * as React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Home,
  Tv,
  Film,
  MonitorPlay,
  History,
  Settings,
  Search,
  PlusCircle,
} from "lucide-react";
import { cn } from "../../lib/utils";
import { useIsMobile } from "../../hooks/use-mobile";

const navItems = [
  { icon: Home, label: "Home", href: "/" },
  { icon: Tv, label: "Live TV", href: "/live" },
  { icon: Film, label: "Movies", href: "/movies" },
  { icon: MonitorPlay, label: "Series", href: "/series" },
  { icon: History, label: "Recents", href: "/recents" },
  { icon: Search, label: "Search", href: "/search" },
];

export function Sidebar() {
  const location = useLocation();
  const isMobile = useIsMobile();

  if (isMobile) return null;

  return (
    <aside className="fixed left-0 top-0 hidden h-full w-64 flex-col border-r bg-card md:flex">
      <div className="flex h-16 items-center px-6 border-b">
        <span className="text-xl font-bold tracking-tight text-primary flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Tv className="text-primary-foreground w-5 h-5" />
          </div>
          IPTV Player
        </span>
      </div>

      <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        <div className="px-3 mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Library
        </div>
        {navItems.map((item) => {
          const isActive = location.pathname === item.href;
          return (
            <Link
              key={item.href}
              to={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-md transition-all duration-200 group",
                isActive
                  ? "bg-secondary text-primary font-medium"
                  : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground",
              )}
            >
              <item.icon
                className={cn(
                  "w-5 h-5",
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground group-hover:text-foreground",
                )}
              />
              {item.label}
            </Link>
          );
        })}

        <div className="px-3 mt-8 mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Playlist
        </div>
        <Link
          to="/add-playlist"
          className="flex items-center gap-3 px-3 py-2 rounded-md text-muted-foreground hover:bg-secondary/50 hover:text-foreground transition-all"
        >
          <PlusCircle className="w-5 h-5" />
          Add M3U Link
        </Link>
      </div>

      <div className="p-4 border-t">
        <Link
          to="/settings"
          className={cn(
            "flex items-center gap-3 px-3 py-2 rounded-md text-muted-foreground hover:bg-secondary/50 hover:text-foreground transition-all",
            location.pathname === "/settings" && "bg-secondary text-primary",
          )}
        >
          <Settings className="w-5 h-5" />
          Settings
        </Link>
      </div>
    </aside>
  );
}

export function BottomNav() {
  const location = useLocation();
  const isMobile = useIsMobile();

  if (!isMobile) return null;

  return (
    <nav className="fixed bottom-0 left-0 z-50 w-full bg-card/80 backdrop-blur-lg border-t safe-bottom">
      <div className="grid h-16 grid-cols-6">
        {navItems.map((item) => {
          const isActive = location.pathname === item.href;
          return (
            <Link
              key={item.href}
              to={item.href}
              className="flex flex-col items-center justify-center gap-1 group"
            >
              <item.icon
                className={cn(
                  "w-6 h-6 transition-transform group-active:scale-90",
                  isActive ? "text-primary" : "text-muted-foreground",
                )}
              />
              <span
                className={cn(
                  "text-[10px] font-medium transition-colors",
                  isActive ? "text-primary" : "text-muted-foreground",
                )}
              >
                {item.label}
              </span>
              {isActive && (
                <div className="absolute top-0 w-8 h-1 bg-primary rounded-full shadow-[0_0_8px_rgba(255,255,255,0.5)]" />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
