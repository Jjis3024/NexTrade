import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  RefreshCw,
  CheckCircle,
  XCircle,
  Trash2,
  Inbox,
  Send,
  MessageSquare,
  User,
  Star,
} from "lucide-react";
import api from "../services/api";
import { getCurrentUser } from "../services/auth";
import TradeChatModal from "../components/TradeChatModal";
import TradeReviewModal from "../components/TradeReviewModal";

interface TradeOfferItem {
  id: string;
  sender_id: string;
  receiver_id: string;
  offered_item_id: string;
  requested_item_id: string;
  message?: string;
  cash_topup?: number;
  status: string;
  created_at: string;
  sender?: { id?: string; username: string; full_name: string; email: string };
  receiver?: { id?: string; username: string; full_name: string; email: string };
  offered_item?: { title: string; category: string; images?: string[] };
  requested_item?: { title: string; category: string; images?: string[] };
}

function TradeOffers() {
  const [activeTab, setActiveTab] = useState<"received" | "sent">("received");
  const [receivedOffers, setReceivedOffers] = useState<TradeOfferItem[]>([]);
  const [sentOffers, setSentOffers] = useState<TradeOfferItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const [currentUserId, setCurrentUserId] = useState<string>("");

  // Modal states
  const [chatModalOffer, setChatModalOffer] = useState<TradeOfferItem | null>(null);
  const [reviewModalOffer, setReviewModalOffer] = useState<TradeOfferItem | null>(null);

  // Track reviewed offer IDs
  const [reviewedOfferIds, setReviewedOfferIds] = useState<string[]>([]);

  useEffect(() => {
    async function loadUser() {
      try {
        const u = await getCurrentUser();
        if (u) setCurrentUserId(u.id);
      } catch (e) {
        console.error("Error getting user:", e);
      }
    }
    loadUser();
  }, []);

  const fetchOffers = async () => {
    try {
      setLoading(true);
      const [receivedRes, sentRes] = await Promise.all([
        api.get<TradeOfferItem[]>("/offers/received"),
        api.get<TradeOfferItem[]>("/offers/sent"),
      ]);
      setReceivedOffers(receivedRes.data);
      setSentOffers(sentRes.data);
    } catch (err) {
      console.error("Failed to fetch trade offers:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOffers();
  }, []);

  const handleAccept = async (offerId: string) => {
    try {
      await api.put(`/offers/${offerId}/accept`);
      alert("Trade offer accepted! Both items are marked as traded.");
      fetchOffers();
    } catch (err: any) {
      alert(err.response?.data?.detail || "Failed to accept offer.");
    }
  };

  const handleReject = async (offerId: string) => {
    try {
      await api.put(`/offers/${offerId}/reject`);
      fetchOffers();
    } catch (err: any) {
      alert(err.response?.data?.detail || "Failed to decline offer.");
    }
  };

  const handleCancel = async (offerId: string) => {
    if (!window.confirm("Are you sure you want to cancel this offer?")) return;
    try {
      await api.delete(`/offers/${offerId}`);
      fetchOffers();
    } catch (err: any) {
      alert(err.response?.data?.detail || "Failed to cancel offer.");
    }
  };

  const getImageSrc = (images?: string[]) => {
    if (images && images.length > 0) {
      const img = images[0];
      if (img.startsWith("/")) return `http://127.0.0.1:8000${img}`;
      return img;
    }
    return "https://picsum.photos/120/120";
  };

  const activeOffers = activeTab === "received" ? receivedOffers : sentOffers;

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <main className="max-w-5xl mx-auto px-6 py-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
              Trade <span className="text-blue-600">Offers</span>
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              Manage incoming barter requests, chat with traders, and rate completed deals
            </p>
          </div>

          {/* Tabs */}
          <div className="flex bg-gray-200/70 p-1 rounded-2xl w-fit">
            <button
              onClick={() => setActiveTab("received")}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm transition ${
                activeTab === "received"
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              <Inbox size={16} />
              Received ({receivedOffers.length})
            </button>

            <button
              onClick={() => setActiveTab("sent")}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm transition ${
                activeTab === "sent"
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              <Send size={16} />
              Sent ({sentOffers.length})
            </button>
          </div>
        </div>

        {loading ? (
          <p className="text-center py-16 text-gray-500">Loading trade offers...</p>
        ) : activeOffers.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-gray-200 shadow-sm">
            <RefreshCw className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-800">
              No {activeTab === "received" ? "Received" : "Sent"} Offers
            </h3>
            <p className="text-gray-500 text-sm mt-1">
              {activeTab === "received"
                ? "You haven't received any trade proposals yet."
                : "You haven't proposed any trades yet. Browse the Marketplace to start!"}
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {activeOffers.map((offer) => {
              const partner = activeTab === "received" ? offer.sender : offer.receiver;
              const partnerName = partner?.full_name || partner?.username || "Trader";

              return (
                <div
                  key={offer.id}
                  className="bg-white rounded-3xl p-6 border border-gray-200 shadow-sm hover:shadow-md transition"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 mb-4 border-b border-gray-100 gap-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-gray-500">
                      <User size={14} className="text-blue-600" />
                      {activeTab === "received" ? (
                        <span>
                          From:{" "}
                          {partner?.id ? (
                            <Link to={`/users/${partner.id}`} className="font-bold text-gray-900 hover:text-blue-600 hover:underline">
                              {partnerName}
                            </Link>
                          ) : (
                            <strong className="text-gray-900">{partnerName}</strong>
                          )}
                        </span>
                      ) : (
                        <span>
                          To:{" "}
                          {partner?.id ? (
                            <Link to={`/users/${partner.id}`} className="font-bold text-gray-900 hover:text-blue-600 hover:underline">
                              {partnerName}
                            </Link>
                          ) : (
                            <strong className="text-gray-900">{partnerName}</strong>
                          )}
                        </span>
                      )}
                      <span className="text-gray-300">•</span>
                      <span>{new Date(offer.created_at).toLocaleDateString()}</span>
                    </div>

                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold uppercase w-fit ${
                        offer.status === "accepted"
                          ? "bg-green-100 text-green-700"
                          : offer.status === "rejected"
                          ? "bg-red-100 text-red-700"
                          : "bg-orange-100 text-orange-700"
                      }`}
                    >
                      {offer.status}
                    </span>
                  </div>

                  {/* Items Swap Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center bg-gray-50 p-4 rounded-2xl border border-gray-100">
                    {/* Offered Item */}
                    <div className="flex items-center gap-3">
                      <img
                        src={getImageSrc(offer.offered_item?.images)}
                        alt="Offered Item"
                        className="w-16 h-16 object-cover rounded-xl shrink-0"
                      />
                      <div>
                        <span className="text-[10px] font-bold uppercase text-blue-600 tracking-wider">
                          {activeTab === "received" ? "They Offer You:" : "You Offer:"}
                        </span>
                        <h4 className="font-bold text-gray-900 line-clamp-1">
                          {offer.offered_item?.title || "Offered Item"}
                        </h4>
                        <p className="text-xs text-gray-500">{offer.offered_item?.category}</p>
                      </div>
                    </div>

                    {/* Arrow Indicator on Desktop */}
                    <div className="flex items-center gap-3 md:border-l md:border-gray-200 md:pl-4">
                      <img
                        src={getImageSrc(offer.requested_item?.images)}
                        alt="Requested Item"
                        className="w-16 h-16 object-cover rounded-xl shrink-0"
                      />
                      <div>
                        <span className="text-[10px] font-bold uppercase text-blue-600 tracking-wider">
                          {activeTab === "received" ? "For Your:" : "For Their:"}
                        </span>
                        <h4 className="font-bold text-gray-900 line-clamp-1">
                          {offer.requested_item?.title || "Requested Item"}
                        </h4>
                        <p className="text-xs text-gray-500">{offer.requested_item?.category}</p>
                      </div>
                    </div>
                  </div>

                  {/* Initial Offer Message */}
                  {offer.message && (
                    <div className="mt-4 flex items-start gap-2 text-xs text-gray-600 bg-blue-50/50 p-3 rounded-xl border border-blue-100/60">
                      <MessageSquare size={14} className="text-blue-600 shrink-0 mt-0.5" />
                      <span>"{offer.message}"</span>
                    </div>
                  )}

                  {/* Cash Top-Up Badge */}
                  {offer.cash_topup && offer.cash_topup > 0 && (
                    <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-green-50 text-green-700 text-xs font-bold border border-green-200">
                      <span>💵</span>
                      <span>
                        {activeTab === "received" ? "They also offer" : "You also offer"}{" "}
                        <strong>${offer.cash_topup.toFixed(2)}</strong> cash top-up
                      </span>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center justify-between gap-3 mt-5 pt-3 border-t border-gray-100">
                    {/* Chat button for all active trade offers */}
                    <button
                      onClick={() => setChatModalOffer(offer)}
                      className="px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-600 font-bold text-xs transition flex items-center gap-1.5 border border-blue-200/60"
                    >
                      <MessageSquare size={15} />
                      Trade Chat
                    </button>

                    <div className="flex items-center gap-3 ml-auto">
                      {/* Rate Partner Button on Accepted Trades */}
                      {offer.status === "accepted" && (
                        <button
                          onClick={() => setReviewModalOffer(offer)}
                          disabled={reviewedOfferIds.includes(offer.id)}
                          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                            reviewedOfferIds.includes(offer.id)
                              ? "bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed"
                              : "bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200"
                          }`}
                        >
                          <Star size={15} className="fill-amber-400 text-amber-400" />
                          {reviewedOfferIds.includes(offer.id) ? "Reviewed" : "Rate Partner"}
                        </button>
                      )}

                      {activeTab === "received" && offer.status === "pending" && (
                        <>
                          <button
                            onClick={() => handleReject(offer.id)}
                            className="px-4 py-2 rounded-xl border border-gray-200 text-red-600 font-semibold text-xs hover:bg-red-50 transition flex items-center gap-1.5"
                          >
                            <XCircle size={15} />
                            Decline
                          </button>
                          <button
                            onClick={() => handleAccept(offer.id)}
                            className="px-5 py-2 rounded-xl bg-green-600 hover:bg-green-700 text-white font-semibold text-xs transition flex items-center gap-1.5 shadow-sm"
                          >
                            <CheckCircle size={15} />
                            Accept Trade
                          </button>
                        </>
                      )}

                      {activeTab === "sent" && offer.status === "pending" && (
                        <button
                          onClick={() => handleCancel(offer.id)}
                          className="px-4 py-2 rounded-xl border border-gray-200 text-red-600 font-semibold text-xs hover:bg-red-50 transition flex items-center gap-1.5"
                        >
                          <Trash2 size={15} />
                          Cancel Offer
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Trade Chat Modal */}
        {chatModalOffer && (
          <TradeChatModal
            isOpen={!!chatModalOffer}
            onClose={() => setChatModalOffer(null)}
            offerId={chatModalOffer.id}
            otherPartyName={
              activeTab === "received"
                ? chatModalOffer.sender?.full_name || chatModalOffer.sender?.username || "Trader"
                : chatModalOffer.receiver?.full_name || chatModalOffer.receiver?.username || "Trader"
            }
            offeredItemTitle={chatModalOffer.offered_item?.title || "Offered Item"}
            requestedItemTitle={chatModalOffer.requested_item?.title || "Requested Item"}
            currentUserId={currentUserId}
          />
        )}

        {/* Trade Review Modal */}
        {reviewModalOffer && (
          <TradeReviewModal
            isOpen={!!reviewModalOffer}
            onClose={() => setReviewModalOffer(null)}
            offerId={reviewModalOffer.id}
            partnerName={
              activeTab === "received"
                ? reviewModalOffer.sender?.full_name || reviewModalOffer.sender?.username || "Trader"
                : reviewModalOffer.receiver?.full_name || reviewModalOffer.receiver?.username || "Trader"
            }
            onReviewSubmitted={() => {
              if (reviewModalOffer) {
                setReviewedOfferIds((prev) => [...prev, reviewModalOffer.id]);
              }
            }}
          />
        )}
      </main>
    </div>
  );
}

export default TradeOffers;
