import { useEffect, useState } from "react";
import { X, RefreshCw, Send, AlertCircle, DollarSign } from "lucide-react";
import api from "../services/api";
import type { Item } from "./MyListings";

interface TradeOfferModalProps {
  targetItem: Item;
  onClose: () => void;
  onSuccess: () => void;
}

function TradeOfferModal({ targetItem, onClose, onSuccess }: TradeOfferModalProps) {
  const [myItems, setMyItems] = useState<Item[]>([]);
  const [selectedItemId, setSelectedItemId] = useState<string>("");
  const [message, setMessage] = useState<string>("");
  const [cashTopup, setCashTopup] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    async function fetchMyInventory() {
      try {
        setLoading(true);
        const res = await api.get<Item[]>("/items/my");
        const availableItems = res.data.filter((item) => item.status === "available");
        setMyItems(availableItems);
        if (availableItems.length > 0) {
          setSelectedItemId(availableItems[0].id);
        }
      } catch (err) {
        console.error("Failed to fetch inventory:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchMyInventory();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItemId) {
      setError("Please select an item from your inventory to trade.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      const payload = {
        receiver_id: targetItem.owner_id || "",
        offered_item_id: selectedItemId,
        requested_item_id: targetItem.id,
        message: message ? message.trim() : "",
        cash_topup: cashTopup ? parseFloat(cashTopup) || 0.0 : 0.0,
      };

      await api.post("/offers/", payload);

      alert("Trade offer sent successfully!");
      onSuccess();
    } catch (err: any) {
      console.error("Trade offer creation failed:", err);
      const detail = err.response?.data?.detail;
      if (Array.isArray(detail)) {
        const msg = detail.map((d: any) => d.msg || JSON.stringify(d)).join(", ");
        setError(msg);
      } else if (typeof detail === "string") {
        setError(detail);
      } else {
        setError("Failed to send trade offer. Please check backend connection.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const getImageSrc = (item: Item) => {
    if (item.images && item.images.length > 0) {
      const img = item.images[0];
      if (img.startsWith("/")) {
        return `http://127.0.0.1:8000${img}`;
      }
      return img;
    }
    return "https://picsum.photos/100/100";
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 md:p-8 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100 transition"
        >
          <X size={20} />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <RefreshCw size={22} />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">Propose Trade</h3>
            <p className="text-xs text-gray-500">Offer an item from your inventory</p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-600 border border-red-200 rounded-xl text-xs flex items-center gap-2">
            <AlertCircle size={16} />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Target Item summary */}
          <div className="bg-gray-50 p-4 rounded-2xl border border-gray-200 flex items-center gap-4">
            <img
              src={getImageSrc(targetItem)}
              alt={targetItem.title}
              className="w-14 h-14 object-cover rounded-xl shrink-0"
            />
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase">You are requesting:</p>
              <h4 className="font-bold text-gray-900 line-clamp-1">{targetItem.title}</h4>
              <p className="text-xs text-blue-600 font-medium">{targetItem.category}</p>
            </div>
          </div>

          {/* Select item to offer */}
          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-2">
              Select item to swap:
            </label>

            {loading ? (
              <p className="text-sm text-gray-500 py-4">Loading your items...</p>
            ) : myItems.length === 0 ? (
              <div className="p-4 bg-orange-50 text-orange-700 rounded-2xl border border-orange-200 text-xs space-y-3">
                <p className="font-medium">
                  You don&apos;t have any active items listed in your inventory yet! You need at least one item to propose a barter trade.
                </p>
                <a
                  href="/add-item"
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl transition text-xs shadow-sm"
                >
                  + Add Item to Inventory
                </a>
              </div>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {myItems.map((item) => (
                  <label
                    key={item.id}
                    className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition ${
                      selectedItemId === item.id
                        ? "border-blue-600 bg-blue-50/60 ring-2 ring-blue-500/20"
                        : "border-gray-200 hover:bg-gray-50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="offeredItem"
                      value={item.id}
                      checked={selectedItemId === item.id}
                      onChange={() => setSelectedItemId(item.id)}
                      className="accent-blue-600"
                    />
                    <img
                      src={getImageSrc(item)}
                      alt={item.title}
                      className="w-10 h-10 object-cover rounded-lg shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900 truncate">
                        {item.title}
                      </p>
                      <p className="text-xs text-gray-500">{item.condition}</p>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Cash Top-Up */}
          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-1.5">
              Add Cash Top-Up (optional):
            </label>
            <div className="relative">
              <DollarSign size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="number"
                min="0"
                step="0.01"
                placeholder="e.g. 25.00"
                value={cashTopup}
                onChange={(e) => setCashTopup(e.target.value)}
                className="w-full border border-gray-200 rounded-xl pl-9 pr-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
              />
            </div>
            {cashTopup && parseFloat(cashTopup) > 0 && (
              <p className="text-xs text-green-600 font-medium mt-1.5 flex items-center gap-1">
                <DollarSign size={12} />
                You will add <strong>${parseFloat(cashTopup).toFixed(2)}</strong> cash alongside your item
              </p>
            )}
          </div>

          {/* Optional Message */}
          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-1.5">
              Message to owner (optional):
            </label>
            <textarea
              rows={3}
              placeholder="Hi! I would love to trade my item for yours..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full border border-gray-200 rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Action buttons */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || myItems.length === 0}
              className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold text-sm transition flex items-center gap-2 shadow-sm"
            >
              <Send size={16} />
              {submitting ? "Sending Offer..." : "Send Trade Offer"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default TradeOfferModal;
