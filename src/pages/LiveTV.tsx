import * as React from "react";
import { Tv } from "lucide-react";
import { useIptv } from "../context/IptvContext";
import { List } from "../components/List";

/**
 * LiveTV Page
 * Features a high-performance virtualized grid to handle thousands of channels.
 * Uses react-virtuoso for efficient rendering and DOM management.
 */
export default function LiveTV() {
  const { liveStreams, liveCategories, loading, error, setPlayingItem } =
    useIptv();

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
}
