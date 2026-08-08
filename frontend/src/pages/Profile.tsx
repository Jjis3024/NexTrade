import { useEffect, useState } from "react";
import { User, Mail, Phone, ShieldCheck, Star, Award } from "lucide-react";
import MyListings from "../components/MyListings";
import RatingStars from "../components/RatingStars";
import { getCurrentUser } from "../services/auth";
import api from "../services/api";

interface UserProfile {
  id: string;
  full_name: string;
  username: string;
  email: string;
  phone: string;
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

function Profile() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [ratingSummary, setRatingSummary] = useState<RatingSummary>({
    average_rating: 0,
    total_reviews: 0,
  });
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadUserProfile() {
      try {
        setLoading(true);
        const data = await getCurrentUser();
        setUser(data);

        if (data && data.id) {
          const [summaryRes, reviewsRes] = await Promise.all([
            api.get<RatingSummary>(`/users/${data.id}/rating-summary`),
            api.get<ReviewItem[]>(`/users/${data.id}/reviews`),
          ]);
          setRatingSummary(summaryRes.data);
          setReviews(reviewsRes.data);
        }
      } catch (err) {
        console.error("Failed to load user profile:", err);
      } finally {
        setLoading(false);
      }
    }
    loadUserProfile();
  }, []);

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <main className="max-w-5xl mx-auto px-6 py-10">
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight mb-8">
          User <span className="text-blue-600">Profile</span>
        </h1>

        {loading ? (
          <p className="text-gray-500 py-10 text-center">Loading profile...</p>
        ) : !user ? (
          <p className="text-gray-500 py-10 text-center">Failed to load profile data.</p>
        ) : (
          <div className="space-y-8">
            {/* User Profile Card */}
            <div className="bg-white rounded-3xl p-8 border border-gray-200 shadow-sm flex flex-col md:flex-row items-center md:items-start gap-8">
              <div className="w-24 h-24 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-3xl font-bold shrink-0 shadow-inner">
                <User size={48} />
              </div>

              <div className="flex-1 text-center md:text-left space-y-4">
                <div>
                  <div className="flex flex-col md:flex-row md:items-center gap-3">
                    <h2 className="text-2xl font-bold text-gray-900">{user.full_name}</h2>
                    
                    <div className="flex items-center gap-2 mx-auto md:mx-0">
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                        <ShieldCheck size={14} /> Verified Member
                      </span>

                      {/* Trader Rating Summary Badge */}
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
                        <Star size={14} className="fill-amber-400 text-amber-400" />
                        <span>
                          {ratingSummary.average_rating > 0
                            ? `${ratingSummary.average_rating} (${ratingSummary.total_reviews} reviews)`
                            : "New Trader"}
                        </span>
                      </div>
                    </div>
                  </div>
                  <p className="text-sm font-medium text-gray-500 mt-1">@{user.username}</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-gray-100">
                  <div className="flex items-center justify-center md:justify-start gap-2.5 text-sm text-gray-600">
                    <Mail size={16} className="text-blue-600" />
                    <span>{user.email}</span>
                  </div>

                  <div className="flex items-center justify-center md:justify-start gap-2.5 text-sm text-gray-600">
                    <Phone size={16} className="text-blue-600" />
                    <span>{user.phone || "Not provided"}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Trader Reviews Section */}
            <div className="bg-white rounded-3xl p-8 border border-gray-200 shadow-sm space-y-6">
              <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                <div className="flex items-center gap-2 text-gray-900 font-extrabold text-xl">
                  <Award size={22} className="text-amber-500" />
                  <h3>Trader Reputation & Feedback</h3>
                </div>
                <div className="flex items-center gap-2 bg-slate-50 px-4 py-2 rounded-2xl border border-gray-100">
                  <RatingStars rating={ratingSummary.average_rating} size={18} showText />
                  <span className="text-xs text-gray-400 font-medium">({ratingSummary.total_reviews} total)</span>
                </div>
              </div>

              {reviews.length === 0 ? (
                <div className="text-center py-8 text-gray-400 space-y-2">
                  <Star size={36} className="mx-auto text-gray-200" />
                  <p className="text-sm font-medium text-gray-600">No Trader Reviews Yet</p>
                  <p className="text-xs text-gray-400">Complete barter trades with other users to earn reputation stars!</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="bg-slate-50 rounded-2xl p-5 border border-gray-100 flex flex-col justify-between space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs">
                            <User size={16} />
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-gray-900">
                              {rev.reviewer?.full_name || rev.reviewer?.username || "Trader"}
                            </h4>
                            <p className="text-[10px] text-gray-400">
                              {new Date(rev.created_at).toLocaleDateString()}
                            </p>
                          </div>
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
            </div>

            {/* My Listings Section */}
            <MyListings />
          </div>
        )}
      </main>
    </div>
  );
}

export default Profile;
