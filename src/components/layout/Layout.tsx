import * as React from "react";
import { Outlet } from "react-router-dom";
import { Sidebar, BottomNav } from "./Navigation";
import { useIsMobile } from "../../hooks/use-mobile";
import { cn } from "../../lib/utils";
import { useIptv } from "../../context/IptvContext";
import { VideoPlayer } from "../player/VideoPlayer";

/**
 * Main Layout component that wraps all pages.
 * It provides a responsive navigation system:
 * - Sidebar for desktop users.
 * - Bottom navigation bar for mobile users.
 * Handles safe area insets and modern dark mode styling.
 */
export function Layout() {
  const isMobile = useIsMobile();
  const { playingItem, setPlayingItem } = useIptv();

  return (
    <div className="flex min-h-screen bg-background text-foreground selection:bg-primary/20">
      {/* Desktop Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <main
        className={cn(
          "flex-1 flex flex-col min-w-0 transition-all duration-300",
          // Padding for sidebar on desktop
          !isMobile && "md:pl-64",
          // Padding for bottom nav on mobile
          isMobile && "pb-20",
        )}
      >
        <div className="flex-1 flex flex-col w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6 sm:py-8 h-full">
            <Outlet />
          </div>
        </div>
      </main>

      {/* Mobile Navigation */}
      <BottomNav />

      {/* Global Video Player Overlay */}
      {playingItem && (
        <VideoPlayer item={playingItem} onClose={() => setPlayingItem(null)} />
      )}
    </div>
  );
}
