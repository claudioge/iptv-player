import { AlertCircle, Loader2 } from "lucide-react";
import { VirtuosoGrid } from "react-virtuoso";
import { Card } from "./Card";

type ContentGridProps = {
  loading: boolean;
  error: string | null;
  filteredItems: any[];
  title: string;
  icon: React.ReactNode;
  handleDetails: (item: any) => void;
};

export const ContentGrid = ({
  loading,
  error,
  filteredItems,
  title,
  icon,
  handleDetails,
}: ContentGridProps) => {
  return (
    <div className="flex-1 min-w-0 bg-secondary/5 rounded-[2.5rem] border border-white/5 overflow-hidden">
      {loading ? (
        <div className="flex flex-col items-center justify-center h-full text-muted-foreground space-y-4">
          <Loader2 className="w-12 h-12 animate-spin text-primary" />
          <p className="animate-pulse font-medium">Fetching content...</p>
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
          listClassName="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-4 gap-6 p-6"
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
  );
};
