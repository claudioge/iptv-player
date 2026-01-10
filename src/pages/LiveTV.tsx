import * as React from "react";
import {
  Search,
  Tv,
  Play,
  ChevronRight,
  Filter,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { VirtuosoGrid } from "react-virtuoso";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { cn } from "../lib/utils";
import { useIptv, IptvItem } from "../context/IptvContext";
import { Card } from "../components/Card";
import { List } from "../components/List";

/**
 * LiveTV Page
 * Features a high-performance virtualized grid to handle thousands of channels.
 * Uses react-virtuoso for efficient rendering and DOM management.
 */
export default function LiveTV() {
  const { liveStreams, liveCategories, loading, error, setPlayingItem } =
    useIptv();
  const [activeCategoryId, setActiveCategoryId] = React.useState<
    string | number
  >("all");
  const [searchQuery, setSearchQuery] = React.useState("");

  // Memoized filtering for performance
  const filteredChannels = React.useMemo(() => {
    return liveStreams.filter((channel) => {
      const matchesCategory =
        activeCategoryId === "all" ||
        String(channel.category_id) === String(activeCategoryId);
      const matchesSearch = channel.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [liveStreams, activeCategoryId, searchQuery]);

  return (
    <List
      items={liveStreams}
      itemCategories={liveCategories}
      loading={loading}
      error={error}
      handleDetails={setPlayingItem}
      title="Live TV"
      icon={<Tv className="w-12 h-12 text-muted-foreground/20 mb-4" />}
    />
  );

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] gap-6 animate-in fade-in duration-500">
      {/* Header & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 shrink-0">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Live TV</h1>
          <p className="text-muted-foreground text-sm">
            {loading
              ? "Updating library..."
              : `Access ${liveStreams.length} channels from your provider.`}
          </p>
        </div>
        <div className="flex items-center gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search channels..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 bg-secondary/30 border-white/5 h-11 focus:ring-primary"
            />
          </div>
          <Button
            variant="outline"
            size="icon"
            className="shrink-0 h-11 w-11 border-white/5 bg-secondary/30"
          >
            <Filter className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-6 flex-1 min-h-0">
        {/* Categories Sidebar */}
        <aside className="w-full md:w-60 shrink-0 flex flex-col min-h-0">
          <div className="flex md:flex-col overflow-x-auto md:overflow-y-auto pb-2 md:pb-0 gap-1 no-scrollbar pr-2">
            <button
              onClick={() => setActiveCategoryId("all")}
              className={cn(
                "px-4 py-2.5 rounded-xl text-sm font-medium transition-all text-left whitespace-nowrap",
                activeCategoryId === "all"
                  ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                  : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground",
              )}
            >
              All Channels
            </button>
            {liveCategories.map((category) => (
              <button
                key={category.id}
                onClick={() => setActiveCategoryId(category.id)}
                className={cn(
                  "px-4 py-2.5 rounded-xl text-sm font-medium transition-all text-left whitespace-nowrap",
                  String(activeCategoryId) === String(category.id)
                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                    : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground",
                )}
              >
                {category.name}
              </button>
            ))}
          </div>
        </aside>

        {/* Channels Virtualized Grid */}
        <div className="flex-1 min-w-0 bg-secondary/10 rounded-3xl border border-white/5 overflow-hidden">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground space-y-4">
              <Loader2 className="w-10 h-10 animate-spin text-primary" />
              <p>Fetching your stream metadata...</p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center h-full text-center p-8">
              <AlertCircle className="w-12 h-12 text-destructive/50 mb-4" />
              <p className="text-destructive font-medium mb-2">Sync Error</p>
              <p className="text-sm text-muted-foreground">{error}</p>
            </div>
          ) : filteredChannels.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center p-8">
              <Tv className="w-12 h-12 text-muted-foreground/20 mb-4" />
              <p className="text-lg font-medium">No matches found</p>
              <p className="text-sm text-muted-foreground">
                Try a different category or search term.
              </p>
            </div>
          ) : (
            <VirtuosoGrid
              style={{ height: "100%" }}
              totalCount={filteredChannels.length}
              listClassName="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4 p-4"
              itemContent={(index) => {
                const channel = filteredChannels[index];
                return (
                  <Card
                    key={channel.id}
                    item={channel}
                    onClick={() => setPlayingItem(channel)}
                    isChannel
                  />
                );
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
