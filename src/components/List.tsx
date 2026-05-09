import { Search, Filter } from "lucide-react";
import { cn } from "../lib/utils";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { IptvCategory, IptvItem } from "../context/IptvContext";
import React from "react";
import { ContentGrid } from "./ContentGrid";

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
    <div className="flex flex-col h-[calc(100vh-8rem)] gap-8 animate-in fade-in duration-300">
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
        <ContentGrid
          filteredItems={filteredItems}
          title={title}
          icon={icon}
          handleDetails={handleDetails}
          loading={loading}
          error={error}
        />
      </div>
    </div>
  );
};
