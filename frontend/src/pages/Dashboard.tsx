import { useEffect, useState } from "react";
import { Heart, Eye } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import Welcome from "../components/Welcome";
import StatsCards from "../components/StatsCards";
import MyListings, { type Item } from "../components/MyListings";
import FavoriteButton from "../components/FavoriteButton";

function Dashboard() {
  const [listings, setListings] = useState<Item[]>([]);
  const [favoriteItems, setFavoriteItems] = useState<Item[]>([]);
  const [loadingFavs, setLoadingFavs] = useState<boolean>(true);
  const [pendingCount, setPendingCount] = useState<number>(0);
  const [tradedCount, setTradedCount] = useState<number>(0);
  const [reputationRating, setReputationRating] = useState<string>("New");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchListings = async () => {
      try {
        const res = await api.get<Item[]>("/items/my");
        setListings(res.data);
      } catch (error) {
        console.error("Failed to fetch listings:", error);
      }
    };

    const fetchFavorites = async () => {
      try {
        setLoadingFavs(true);
        const res = await api.get<Item[]>("/favorites/");
        setFavoriteItems(res.data);
      } catch (error) {
        console.error("Failed to fetch favorites:", error);
      } finally {
        setLoadingFavs(false);
      }
    };

    const fetchTradeStats = async () => {
      if (!localStorage.getItem("token")) return;
      try {
        // Use dedicated stats endpoint for accurate DB-level counts
        const statsRes = await api.get<{ pending_count: number; traded_count: number }>("/offers/stats");
        setPendingCount(statsRes.data.pending_count);
        setTradedCount(statsRes.data.traded_count);

        const me = await api.get<any>("/auth/me");
        if (me.data?.id) {
          const ratingRes = await api.get<any>(`/users/${me.data.id}/rating-summary`);
          if (ratingRes.data?.average_rating > 0) {
            setReputationRating(`${ratingRes.data.average_rating.toFixed(1)} ⭐`);
          }
        }
      } catch (e) {}
    };

    // Initial load
    fetchListings();
    fetchFavorites();
    fetchTradeStats();

    // Live polling every 30 seconds
    const pollInterval = setInterval(fetchTradeStats, 30_000);

    // Refresh immediately when user returns to this tab
    const handleVisibility = () => {
      if (document.visibilityState === "visible") fetchTradeStats();
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      clearInterval(pollInterval);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  const handleDelete = async (itemId: string) => {
    if (!window.confirm("Are you sure you want to delete this listing?")) return;

    try {
      await api.delete(`/items/${itemId}`);
      setListings((prev) => prev.filter((item) => item.id !== itemId));
      alert("Item deleted successfully!");
    } catch (error) {
      console.error(error);
      alert("Failed to delete item.");
    }
  };

  const getImageSrc = (item: Item) => {
    if (item.images && item.images.length > 0) {
      const img = item.images[0];
      if (img.startsWith("/")) return `http://127.0.0.1:8000${img}`;
      return img;
    }
    return "https://picsum.photos/400/250";
  };

  const activeListingsCount = listings.filter((item) => item.status === "available").length;

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <main className="max-w-[1650px] mx-auto px-6 md:px-12 py-10 space-y-12">
        <Welcome />

        <StatsCards
          activeListings={activeListingsCount}
          pendingRequests={pendingCount}
          itemsTraded={tradedCount}
          reputationRating={reputationRating}
        />

        {/* My Active Listings */}
        <MyListings listings={listings} onDelete={handleDelete} />

        {/* Saved Wishlist Items */}
        <section className="bg-white rounded-3xl p-8 border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-red-50 text-red-500 flex items-center justify-center font-bold">
                <Heart size={22} className="fill-red-500" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Saved Items / Wishlist</h2>
                <p className="text-xs text-gray-500">Bookmarked items you are interested in trading for</p>
              </div>
            </div>
          </div>

          {loadingFavs ? (
            <p className="text-sm text-gray-400 py-6 text-center">Loading saved items...</p>
          ) : favoriteItems.length === 0 ? (
            <div className="text-center py-10 text-gray-400 space-y-2">
              <Heart size={36} className="mx-auto text-gray-200" />
              <p className="text-sm font-semibold text-gray-700">No Saved Items Yet</p>
              <p className="text-xs text-gray-400">
                Click the heart icon on any Marketplace listing to bookmark items!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {favoriteItems.map((item) => (
                <div
                  key={item.id}
                  onClick={() => navigate(`/items/${item.id}`)}
                  className="bg-slate-50 rounded-2xl overflow-hidden border border-gray-200/80 shadow-sm hover:shadow-md transition cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    <div className="relative">
                      <img
                        src={getImageSrc(item)}
                        alt={item.title}
                        className="w-full h-48 object-cover"
                      />
                      <div className="absolute top-3 left-3">
                        <FavoriteButton
                          itemId={item.id}
                          isFavorited={true}
                          onToggle={(id, status) => {
                            if (!status) {
                              setFavoriteItems((prev) => prev.filter((i) => i.id !== id));
                            }
                          }}
                        />
                      </div>
                      <span className="absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-semibold bg-white/90 backdrop-blur-sm text-gray-800 shadow-sm">
                        {item.condition || "Available"}
                      </span>
                    </div>

                    <div className="p-5">
                      <p className="text-xs font-bold text-blue-600 uppercase tracking-wider">
                        {item.category}
                      </p>
                      <h3 className="text-lg font-bold text-gray-900 mt-1 line-clamp-1">
                        {item.title}
                      </h3>
                      {item.description && (
                        <p className="text-xs text-gray-500 mt-2 line-clamp-2">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="p-5 pt-0">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/items/${item.id}`);
                      }}
                      className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-xl transition text-xs shadow-sm"
                    >
                      <Eye size={15} />
                      View Item & Trade
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default Dashboard;