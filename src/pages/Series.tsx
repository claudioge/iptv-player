import { useNavigate } from "react-router-dom";
import { Tv } from "lucide-react";
import { IptvItem, useIptv } from "../context/IptvContext";
import { List } from "../components/List";

export default function Series() {
  const navigate = useNavigate();
  const { series, seriesCategories, loading, error } = useIptv();

  const handleDetails = (item: IptvItem) => {
    navigate(`/details/series/${item.id}`);
  };

  return (
    <List
      items={series}
      title={"TV Series"}
      handleDetails={handleDetails}
      loading={loading}
      itemCategories={seriesCategories}
      error={error}
      icon={<Tv className="w-16 h-16 text-muted-foreground/10 mb-4" />}
    />
  );
}
