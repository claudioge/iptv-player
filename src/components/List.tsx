import { Search, Filter, Loader2, AlertCircle, Film } from "lucide-react";
import { VirtuosoGrid } from "react-virtuoso";
import { cn } from "../lib/utils";
import { Card } from "./Card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { IptvCategory, IptvItem } from "../context/IptvContext";
import React from "react";

export const List = ({
  items,
  loading,
  error,
  title,
  itemCategories,
  handleDetails,
  icon,
}: {
  items: any[];
  loading: boolean;
  error: any;
  title: string;
  itemCategories: IptvCategory[];
  handleDetails: (item: IptvItem) => void;
  icon: React.ReactNode;
}) => {
  const [activeCategoryId, setActiveCategoryId] = React.useState<
    string | number
  >("all");
  const [searchQuery, setSearchQuery] = React.useState("");

  // Memoized filtering to prevent recalculation off every render
  const filteredItems = React.useMemo(() => {
    return items.filter((item) => {
      const matchesCategory =
        activeCategoryId === "all" ||
        String(item.category_id) === String(activeCategoryId);
      const matchesSearch = item.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [items, activeCategoryId, searchQuery]);

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] gap-8 animate-in fade-in duration-500">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 shrink-0">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
          <p className="text-muted-foreground text-sm">
            {loading
              ? `Syncing ${title} library...`
              : `Explore ${items.length} titles in your ${title} collection.`}
          </p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder={`Search ${title}s...`}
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
      <div className="flex flex-col md:flex-row gap-8 flex-1 min-h-0">
        {/* Categories Sidebar */}
        <aside className="w-full md:w-64 shrink-0 flex flex-col min-h-0">
          <h2 className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-2 mb-4 opacity-50">
            Categories
          </h2>
          <div className="flex md:flex-col overflow-x-auto md:overflow-y-auto pb-2 md:pb-0 gap-1 no-scrollbar pr-2">
            <button
              onClick={() => setActiveCategoryId("all")}
              className={cn(
                "px-4 py-2.5 rounded-xl text-sm font-semibold transition-all text-left whitespace-nowrap",
                activeCategoryId === "all"
                  ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                  : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground",
              )}
            >
              All {title}
            </button>
            {itemCategories.map((category) => (
              <button
                key={category.id}
                onClick={() => setActiveCategoryId(category.id)}
                className={cn(
                  "px-4 py-2.5 rounded-xl text-sm font-semibold transition-all text-left whitespace-nowrap",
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
        {/* Main Content Area - Virtualized Grid */}
        <div className="flex-1 min-w-0 bg-secondary/5 rounded-[2.5rem] border border-white/5 overflow-hidden">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground space-y-4">
              <Loader2 className="w-12 h-12 animate-spin text-primary" />
              <p className="animate-pulse font-medium">
                Building your movie theater...
              </p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center h-full text-center p-8">
              <AlertCircle className="w-16 h-16 text-destructive/40 mb-4" />
              <h3 className="text-xl font-bold mb-2">Library Sync Error</h3>
              <p className="text-sm text-muted-foreground max-w-xs">{error}</p>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center p-8">
              {icon}
              <p className="text-xl font-medium">No {title} found</p>
              <p className="text-sm text-muted-foreground">
                Try a different search or category.
              </p>
            </div>
          ) : (
            <VirtuosoGrid
              style={{ height: "100%" }}
              totalCount={filteredItems.length}
              listClassName="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-6 p-6"
              itemContent={(index) => {
                const item = filteredItems[index];
                return (
                  <Card
                    key={item.id}
                    item={item}
                    onClick={() => handleDetails(item)}
                    isChannel={title === "Live TV"}
                  />
                );
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
};
