import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { User, ShieldCheck, Calendar, ArrowLeft, Eye, MessageSquare, Star } from "lucide-react";
import api from "../services/api";
import RatingStars from "../components/RatingStars";
import type { Item } from "../components/MyListings";

interface PublicUser {
  id: string;
  full_name: string;
  username: string;
  created_at: string;
}

interface RatingSummary {
  average_rating: number;
  total_reviews: number;
}

interface ReviewItem {
  id: string;
  rating: number;
  comment?: string;
  created_at: string;
  reviewer?: {
    username: string;
    full_name: string;
  };
}

function UserProfileView() {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();

  const [userProfile, setUserProfile] = useState<PublicUser | null>(null);
  const [userItems, setUserItems] = useState<Item[]>([]);
  const [ratingSummary, setRatingSummary] = useState<RatingSummary>({ average_rating: 0, total_reviews: 0 });
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadData() {
      if (!userId) return;
      try {
        setLoading(true);
        const [profileRes, itemsRes, ratingRes, reviewsRes] = await Promise.all([
          api.get<PublicUser>(`/users/${userId}/public`),
          api.get<Item[]>(`/users/${userId}/items`),
          api.get<RatingSummary>(`/users/${userId}/rating-summary`),
          api.get<ReviewItem[]>(`/users/${userId}/reviews`),
        ]);

        setUserProfile(profileRes.data);
        setUserItems(itemsRes.data);
        setRatingSummary(ratingRes.data);
        setReviews(reviewsRes.data);
      } catch (err) {
        console.error("Failed to load user profile:", err);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [userId]);

  const getImageSrc = (item: Item) => {
    if (item.images && item.images.length > 0) {
      const img = item.images[0];
      if (img.startsWith("/")) return `http://127.0.0.1:8000${img}`;
      return img;
    }
    return "https://picsum.photos/400/250";
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center">
        <p className="text-gray-500 font-medium">Loading user profile...</p>
      </div>
    );
  }

  if (!userProfile) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-6">
        <div className="bg-white rounded-3xl p-10 max-w-md w-full text-center border border-gray-200 shadow-sm">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">User Not Found</h2>
          <p className="text-gray-500 text-sm mb-6">The requested trader profile does not exist.</p>
          <Link to="/marketplace" className="px-6 py-2.5 bg-blue-600 text-white rounded-xl font-bold text-sm">
            Back to Marketplace
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <main className="max-w-6xl mx-auto px-6 py-10">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-gray-900 transition mb-6"
        >
          <ArrowLeft size={16} />
          Back
        </button>

        {/* User Banner Header */}
        <div className="bg-white rounded-3xl p-8 border border-gray-200 shadow-sm mb-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-col md:flex-row items-center gap-6 text-center md:text-left">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center font-bold text-3xl shadow-md shrink-0">
              {userProfile.full_name?.charAt(0).toUpperCase() || "U"}
            </div>
            <div>
              <div className="flex items-center justify-center md:justify-start gap-2">
                <h1 className="text-3xl font-extrabold text-gray-900">{userProfile.full_name}</h1>
                <ShieldCheck size={22} className="text-green-500" />
              </div>
              <p className="text-sm font-semibold text-blue-600 mt-0.5">@{userProfile.username}</p>
              
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mt-3 text-xs text-gray-500">
                <span className="flex items-center gap-1.5">
                  <Calendar size={14} className="text-gray-400" />
                  Member since {new Date(userProfile.created_at).toLocaleDateString("en-US", { month: "short", year: "numeric" })}
                </span>
                <span>•</span>
                <span className="font-bold text-gray-700">{userItems.length} Listed Items</span>
              </div>
            </div>
          </div>

          {/* Rating Badge */}
          <div className="bg-amber-50 border border-amber-200/80 rounded-2xl p-5 text-center min-w-[200px]">
            <div className="flex items-center justify-center gap-1.5 text-amber-500 font-extrabold text-2xl">
              <Star size={24} className="fill-amber-400" />
              <span>{ratingSummary.average_rating > 0 ? ratingSummary.average_rating.toFixed(1) : "New"}</span>
            </div>
            <p className="text-xs text-amber-800 font-semibold mt-1">
              {ratingSummary.total_reviews} Trader {ratingSummary.total_reviews === 1 ? "Review" : "Reviews"}
            </p>
          </div>
        </div>

        {/* Listings Section */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-200">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Listings by {userProfile.full_name}</h2>
              <p className="text-xs text-gray-500">Items available for swap from this user</p>
            </div>
          </div>

          {userItems.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-gray-200 shadow-sm text-gray-400">
              This user has no active items listed for trade right now.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {userItems.map((item) => (
                <div
                  key={item.id}
                  onClick={() => navigate(`/items/${item.id}`)}
                  className="bg-white rounded-2xl overflow-hidden border border-gray-200 shadow-sm hover:shadow-md transition cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    <div className="relative">
                      <img src={getImageSrc(item)} alt={item.title} className="w-full h-48 object-cover" />
                      <span className="absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-semibold bg-white/90 backdrop-blur-sm text-gray-800 shadow-sm">
                        {item.condition}
                      </span>
                    </div>

                    <div className="p-5">
                      <p className="text-xs font-bold text-blue-600 uppercase tracking-wider">{item.category}</p>
                      <h3 className="text-lg font-bold text-gray-900 mt-1 line-clamp-1">{item.title}</h3>
                      {item.description && <p className="text-xs text-gray-500 mt-2 line-clamp-2">{item.description}</p>}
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

        {/* Reviews Section */}
        <section className="bg-white rounded-3xl p-8 border border-gray-200 shadow-sm">
          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
            <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center font-bold">
              <MessageSquare size={20} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Trader Feedback & Reviews</h2>
              <p className="text-xs text-gray-500">Reviews left by trade partners after completed swaps</p>
            </div>
          </div>

          {reviews.length === 0 ? (
            <p className="text-sm text-gray-400 py-6 text-center">No reviews submitted for this trader yet.</p>
          ) : (
            <div className="space-y-4">
              {reviews.map((rev) => (
                <div key={rev.id} className="p-4 bg-gray-50 rounded-2xl border border-gray-100 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-bold text-gray-700">
                      <User size={14} className="text-blue-600" />
                      <span>{rev.reviewer?.full_name || rev.reviewer?.username || "Anonymous Trader"}</span>
                    </div>
                    <RatingStars rating={rev.rating} size={14} />
                  </div>
                  {rev.comment && (
                    <p className="text-xs text-gray-600 italic bg-white p-3 rounded-xl border border-gray-100">
                      &ldquo;{rev.comment}&rdquo;
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default UserProfileView;
