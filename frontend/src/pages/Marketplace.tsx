import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, MapPin, Filter, RefreshCw, Eye } from "lucide-react";
import api from "../services/api";
import type { Item } from "../components/MyListings";


import FavoriteButton from "../components/FavoriteButton";

const CATEGORIES = [
  "All",
  "Electronics",
  "Fashion & Accessories",
  "Books & Stationery",
  "Furniture",
  "Sports & Outdoors",
  "Toys & Games",
  "Vehicles",
  "Other",
];

const CONDITIONS = ["All", "New", "Like New", "Good", "Fair"];

function Marketplace() {
  const [items, setItems] = useState<Item[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedCondition, setSelectedCondition] = useState<string>("All");
  const [locationQuery, setLocationQuery] = useState<string>("");
  const [minValue, setMinValue] = useState<string>("");
  const [maxValue, setMaxValue] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("newest");
  const navigate = useNavigate();

  const fetchFavorites = async () => {
    try {
      const res = await api.get<string[]>("/favorites/ids");
      setFavoriteIds(res.data);
    } catch (e) {
      // ignore
    }
  };

  useEffect(() => {
    fetchFavorites();
  }, []);
  

  const fetchMarketplaceItems = async () => {
    try {
      setLoading(true);
      const params: any = {};
      if (searchQuery) params.q = searchQuery;
      if (selectedCategory && selectedCategory !== "All") params.category = selectedCategory;
      if (selectedCondition && selectedCondition !== "All") params.condition = selectedCondition;
      if (locationQuery) params.location = locationQuery;
      if (minValue) params.min_value = parseFloat(minValue);
      if (maxValue) params.max_value = parseFloat(maxValue);
      params.sort_by = sortBy;

      const response = await api.get<Item[]>("/items/", { params });
      setItems(response.data);
    } catch (error) {
      console.error("Failed to fetch marketplace items:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMarketplaceItems();
  }, [selectedCategory, selectedCondition, sortBy]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchMarketplaceItems();
  };

  const handleResetFilters = () => {
    setSelectedCategory("All");
    setSelectedCondition("All");
    setSearchQuery("");
    setLocationQuery("");
    setMinValue("");
    setMaxValue("");
    setSortBy("newest");
    setTimeout(() => {
      fetchMarketplaceItems();
    }, 50);
  };

  const getImageSrc = (item: Item) => {
    if (item.images && item.images.length > 0) {
      const img = item.images[0];
      if (img.startsWith("/")) {
        return `http://127.0.0.1:8000${img}`;
      }
      return img;
    }
    return "https://picsum.photos/400/250";
  };

  return (
    <div className="min-h-screen bg-[#f8fafc]">

      <main className="max-w-[1650px] mx-auto px-6 md:px-12 py-10">
        {/* Header & Search */}
        <div className="mb-10 text-center max-w-3xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight">
            Explore <span className="text-blue-600">Marketplace</span>
          </h1>
          <p className="text-gray-500 mt-3 text-lg">
            Discover local products available for exchange in your area.
          </p>

          <form
            onSubmit={handleSearchSubmit}
            className="mt-8 flex flex-col md:flex-row items-center gap-3 bg-white p-3 rounded-2xl shadow-md border border-gray-200"
          >
            <div className="flex items-center flex-1 w-full px-3 py-2 bg-gray-50 rounded-xl border border-gray-200">
              <Search className="w-5 h-5 text-gray-400 mr-2 shrink-0" />
              <input
                type="text"
                placeholder="Search items to trade..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent outline-none text-sm text-gray-800 placeholder:text-gray-400"
              />
            </div>

            <div className="flex items-center w-full md:w-64 px-3 py-2 bg-gray-50 rounded-xl border border-gray-200">
              <MapPin className="w-5 h-5 text-gray-400 mr-2 shrink-0" />
              <input
                type="text"
                placeholder="Location (e.g. Kozhikode)"
                value={locationQuery}
                onChange={(e) => setLocationQuery(e.target.value)}
                className="w-full bg-transparent outline-none text-sm text-gray-800 placeholder:text-gray-400"
              />
            </div>

            <button
              type="submit"
              className="w-full md:w-auto px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition"
            >
              Search
            </button>
          </form>
        </div>

        {/* Filters & Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Filters */}
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm h-fit">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Filter className="w-5 h-5 text-blue-600" />
                Filters
              </h2>
              <button
                onClick={handleResetFilters}
                className="text-xs text-blue-600 hover:underline font-medium"
              >
                Reset All
              </button>
            </div>

            {/* Category Filter */}
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Category</h3>
              <div className="space-y-1">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`w-full text-left px-3 py-2 rounded-xl text-sm font-medium transition ${
                      selectedCategory === cat
                        ? "bg-blue-50 text-blue-600 font-semibold"
                        : "text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Condition Filter */}
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Condition</h3>
              <div className="flex flex-wrap gap-2">
                {CONDITIONS.map((cond) => (
                  <button
                    key={cond}
                    onClick={() => setSelectedCondition(cond)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                      selectedCondition === cond
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
                    }`}
                  >
                    {cond}
                  </button>
                ))}
              </div>
            </div>

            {/* Value Range Filter */}
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Estimated Value ($)</h3>
              <div className="flex gap-2 items-center">
                <input
                  type="number"
                  min="0"
                  placeholder="Min"
                  value={minValue}
                  onChange={(e) => setMinValue(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-2.5 py-2 text-xs focus:outline-none focus:border-blue-500"
                />
                <span className="text-gray-400 text-xs font-bold shrink-0">–</span>
                <input
                  type="number"
                  min="0"
                  placeholder="Max"
                  value={maxValue}
                  onChange={(e) => setMaxValue(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-2.5 py-2 text-xs focus:outline-none focus:border-blue-500"
                />
              </div>
              <button
                onClick={fetchMarketplaceItems}
                className="mt-2 w-full bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold py-2 rounded-lg transition border border-blue-200"
              >
                Apply Value Filter
              </button>
            </div>

            {/* Sort By */}
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Sort By</h3>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs font-medium text-gray-700 focus:outline-none focus:border-blue-500 cursor-pointer"
              >
                <option value="newest">⏱ Newest First</option>
                <option value="value_high">💰 Value: High to Low</option>
                <option value="value_low">💲 Value: Low to High</option>
                <option value="title">🔤 Alphabetical (A–Z)</option>
              </select>
            </div>
          </div>

          {/* Item Listing Grid */}
          <div className="lg:col-span-3">
            {loading ? (
              <div className="text-center py-16">
                <p className="text-gray-500 text-lg">Loading items...</p>
              </div>
            ) : items.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center border border-gray-200 shadow-sm">
                <RefreshCw className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-800">No Items Found</h3>
                <p className="text-gray-500 mt-2">
                  Try adjusting your search query or filters to find what you're looking for.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {items.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => navigate(`/items/${item.id}`)}
                    className="bg-white rounded-2xl overflow-hidden border border-gray-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition duration-300 cursor-pointer flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative">
                        <img
                          src={getImageSrc(item)}
                          alt={item.title}
                          className="w-full h-52 object-cover"
                        />
                        <div className="absolute top-3 left-3">
                          <FavoriteButton
                            itemId={item.id}
                            isFavorited={favoriteIds.includes(item.id)}
                          />
                        </div>
                        <span className="absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-semibold bg-white/90 backdrop-blur-sm text-gray-800 shadow-sm">
                          {item.condition}
                        </span>
                      </div>

                      <div className="p-5">
                        <p className="text-xs font-semibold text-blue-600 uppercase tracking-wider">
                          {item.category}
                        </p>
                        <h3 className="text-xl font-bold text-gray-900 mt-1 line-clamp-1">
                          {item.title}
                        </h3>

                        {item.location && (
                          <p className="flex items-center gap-1 text-xs text-gray-500 mt-2">
                            <MapPin size={13} />
                            {item.location}
                          </p>
                        )}

                        <p className="text-gray-600 text-sm mt-3 line-clamp-2">
                          {item.description}
                        </p>

                        {item.desired_exchange && (
                          <div className="mt-4 p-3 bg-blue-50/70 border border-blue-100 rounded-xl">
                            <p className="text-xs font-semibold text-blue-900">
                              Trade For:
                            </p>
                            <p className="text-xs text-blue-700 line-clamp-1 mt-0.5">
                              {item.desired_exchange}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="p-5 pt-0 mt-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/items/${item.id}`);
                        }}
                        className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-xl transition text-sm shadow-sm"
                      >
                        <Eye size={16} />
                        View Details & Trade
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default Marketplace;
