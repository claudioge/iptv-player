import { useNavigate } from "react-router-dom";
import { Film } from "lucide-react";
import { IptvItem, useIptv } from "../context/IptvContext";
import { List } from "../components/List";

export default function Movies() {
  const navigate = useNavigate();
  const { movies, movieCategories, loading, error } = useIptv();

  const handleDetails = (item: IptvItem) => {
    navigate(`/details/movie/${item.id}`);
  };

  return (
    <List
      loading={loading}
      error={error}
      items={movies}
      title="Movies"
      itemCategories={movieCategories}
      handleDetails={handleDetails}
      icon={<Film className="w-16 h-16 text-muted-foreground/10 mb-4" />}
    />
  );
}
