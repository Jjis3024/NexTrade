import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  RefreshCw,
  User,
  ShieldCheck,
  Tag,
  Edit,
} from "lucide-react";
import api from "../services/api";
import { getCurrentUser } from "../services/auth";
import type { Item } from "../components/MyListings";
import TradeOfferModal from "../components/TradeOfferModal";

import FavoriteButton from "../components/FavoriteButton";

function ItemDetail() {
  const { id } = useParams<{ id: string }>();
  const [item, setItem] = useState<Item | null>(null);
  const [currentUser, setCurrentUser] = useState<{ id: string } | null>(null);
  const [isFavorited, setIsFavorited] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeImageIndex, setActiveImageIndex] = useState<number>(0);
  const [isTradeModalOpen, setIsTradeModalOpen] = useState<boolean>(false);
  const navigate = useNavigate();
  const isLoggedIn = Boolean(localStorage.getItem("token"));

  useEffect(() => {
    async function checkFavorite() {
      if (id && isLoggedIn) {
        try {
          const res = await api.get<string[]>("/favorites/ids");
          setIsFavorited(res.data.includes(id));
        } catch (e) {}
      }
    }
    checkFavorite();
  }, [id, isLoggedIn]);

  useEffect(() => {
    async function loadUser() {
      if (isLoggedIn) {
        try {
          const u = await getCurrentUser();
          setCurrentUser(u);
        } catch (e) {}
      }
    }
    loadUser();
  }, [isLoggedIn]);

  useEffect(() => {
    async function fetchItem() {
      try {
        setLoading(true);
        const res = await api.get<Item>(`/items/${id}`);
        setItem(res.data);
      } catch (err) {
        console.error("Failed to fetch item:", err);
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      fetchItem();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8fafc]">
        
        <div className="max-w-5xl mx-auto px-6 py-20 text-center text-gray-500">
          Loading item details...
        </div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="min-h-screen bg-[#f8fafc]"> 
        <div className="max-w-5xl mx-auto px-6 py-20 text-center">
          <h2 className="text-2xl font-bold text-gray-800">Item Not Found</h2>
          <p className="text-gray-500 mt-2">The requested listing does not exist or has been removed.</p>
          <Link
            to="/marketplace"
            className="inline-block mt-6 px-6 py-2.5 bg-blue-600 text-white rounded-xl font-semibold"
          >
            Back to Marketplace
          </Link>
        </div>
      </div>
    );
  }

  const getImageSrc = (url?: string) => {
    if (!url) return "https://picsum.photos/600/400";
    if (url.startsWith("/")) return `http://127.0.0.1:8000${url}`;
    return url;
  };

  const imagesList = item.images && item.images.length > 0 ? item.images : [];
  const isOwner = currentUser && item ? currentUser.id === item.owner_id : false;

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <main className="max-w-6xl mx-auto px-6 py-8">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-gray-900 transition mb-6"
        >
          <ArrowLeft size={16} />
          Back to Listings
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Left: Image Gallery */}
          <div>
            <div className="bg-white rounded-3xl overflow-hidden border border-gray-200 shadow-sm aspect-4/3 relative">
              <img
                src={getImageSrc(imagesList[activeImageIndex])}
                alt={item.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-4 left-4 z-10">
                <FavoriteButton itemId={item.id} isFavorited={isFavorited} size={20} />
              </div>
              <span className="absolute top-4 right-4 px-4 py-1.5 rounded-full text-xs font-bold uppercase bg-white/90 backdrop-blur-md text-gray-800 shadow-sm">
                {item.condition}
              </span>
            </div>

            {/* Thumbnails */}
            {imagesList.length > 1 && (
              <div className="flex gap-3 mt-4 overflow-x-auto pb-2">
                {imagesList.map((img: string, idx: number) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    className={`w-20 h-20 rounded-xl overflow-hidden border-2 shrink-0 transition ${
                      activeImageIndex === idx
                        ? "border-blue-600 ring-2 ring-blue-500/20"
                        : "border-gray-200 opacity-70 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={getImageSrc(img)}
                      alt={`Thumbnail ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Info & Actions */}
          <div className="flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-600 mb-2">
                <Tag size={14} />
                {item.category}
              </div>

              <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 leading-tight">
                {item.title}
              </h1>

              {item.location && (
                <p className="flex items-center gap-1.5 text-sm text-gray-500 mt-2 font-medium">
                  <MapPin size={16} className="text-blue-600" />
                  {item.location}
                </p>
              )}

              {/* Description Card */}
              <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm mt-6">
                <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-2">
                  Description
                </h3>
                <p className="text-gray-700 leading-relaxed text-sm whitespace-pre-line">
                  {item.description}
                </p>
              </div>

              {/* Desired Exchange Card */}
              {item.desired_exchange && (
                <div className="bg-blue-50/80 border border-blue-100 rounded-2xl p-6 mt-4">
                  <h3 className="text-sm font-bold text-blue-900 flex items-center gap-2">
                    <RefreshCw size={16} className="text-blue-600" />
                    Looking to Swap For:
                  </h3>
                  <p className="text-blue-800 text-sm mt-2 font-medium whitespace-pre-line">
                    {item.desired_exchange}
                  </p>
                </div>
              )}

              {/* Owner Info Snippet */}
              <div
                onClick={() => navigate(isOwner ? "/profile" : `/users/${item.owner_id}`)}
                className="mt-6 p-4 bg-white hover:bg-blue-50/50 rounded-2xl border border-gray-200 flex items-center justify-between gap-4 cursor-pointer transition group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-blue-100 group-hover:bg-blue-600 text-blue-600 group-hover:text-white flex items-center justify-center font-bold transition">
                    <User size={24} />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900 text-sm group-hover:text-blue-600 transition">
                      Listed by Verified Member
                    </h4>
                    <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                      <ShieldCheck size={14} className="text-green-500" />
                      Trusted NexTrade Trader
                    </p>
                  </div>
                </div>
                <span className="text-xs font-bold text-blue-600 group-hover:underline">
                  View Profile &rarr;
                </span>
              </div>
            </div>

            {/* Action Bar */}
            <div className="mt-8 pt-6 border-t border-gray-200">
              {isOwner ? (
                <button
                  onClick={() => navigate(`/edit-item/${item.id}`)}
                  className="w-full flex items-center justify-center gap-3 bg-amber-600 hover:bg-amber-700 text-white font-bold py-4 rounded-2xl shadow-lg transition text-base"
                >
                  <Edit size={20} />
                  Edit Your Listing
                </button>
              ) : isLoggedIn ? (
                <button
                  onClick={() => setIsTradeModalOpen(true)}
                  className="w-full flex items-center justify-center gap-3 bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-2xl shadow-lg transition text-base"
                >
                  <RefreshCw size={20} />
                  Propose Trade Offer
                </button>
              ) : (
                <div className="bg-gray-100 p-4 rounded-2xl text-center">
                  <p className="text-sm text-gray-600 mb-3">
                    You must be logged in to propose a trade.
                  </p>
                  <Link
                    to="/login"
                    className="inline-block px-6 py-2.5 bg-blue-600 text-white rounded-xl font-semibold text-sm"
                  >
                    Log In to Trade
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Trade Offer Modal */}
      {isTradeModalOpen && (
        <TradeOfferModal
          targetItem={item}
          onClose={() => setIsTradeModalOpen(false)}
          onSuccess={() => {
            setIsTradeModalOpen(false);
            navigate("/trade-offers");
          }}
        />
      )}
    </div>
  );
}

export default ItemDetail;
