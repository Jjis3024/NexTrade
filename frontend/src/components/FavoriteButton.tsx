import { useState, useEffect } from "react";
import { Heart } from "lucide-react";
import api from "../services/api";

interface FavoriteButtonProps {
  itemId: string;
  isFavorited?: boolean;
  onToggle?: (itemId: string, newStatus: boolean) => void;
  size?: number;
}

export default function FavoriteButton({
  itemId,
  isFavorited = false,
  onToggle,
  size = 18,
}: FavoriteButtonProps) {
  const [fav, setFav] = useState(isFavorited);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setFav(isFavorited);
  }, [isFavorited]);

  const handleToggle = async (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();

    if (loading) return;

    // Optimistic toggle
    const nextState = !fav;
    setFav(nextState);

    try {
      setLoading(true);
      const res = await api.post<{ is_favorited: boolean }>(`/favorites/${itemId}`);
      setFav(res.data.is_favorited);
      if (onToggle) onToggle(itemId, res.data.is_favorited);
    } catch (err: any) {
      // Revert if error (e.g. user not logged in)
      setFav(!nextState);
      if (err.response?.status === 401) {
        alert("Please log in to add items to your wishlist!");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleToggle}
      className={`p-2 rounded-full backdrop-blur-md transition shadow-sm ${
        fav
          ? "bg-red-50 text-red-500 hover:bg-red-100"
          : "bg-white/80 text-gray-400 hover:text-red-500 hover:bg-white"
      }`}
      title={fav ? "Remove from wishlist" : "Add to wishlist"}
    >
      <Heart
        size={size}
        className={`${fav ? "fill-red-500 text-red-500" : "text-gray-500"} transition-colors`}
      />
    </button>
  );
}
