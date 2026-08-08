import { useState } from "react";
import { X, Star, Loader2, Award } from "lucide-react";
import api from "../services/api";

interface TradeReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  offerId: string;
  partnerName: string;
  onReviewSubmitted: () => void;
}

export default function TradeReviewModal({
  isOpen,
  onClose,
  offerId,
  partnerName,
  onReviewSubmitted,
}: TradeReviewModalProps) {
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await api.post(`/offers/${offerId}/reviews`, {
        rating,
        comment: comment.trim() || undefined,
      });
      alert("Thank you! Your review has been submitted.");
      onReviewSubmitted();
      onClose();
    } catch (err: any) {
      alert(err.response?.data?.detail || "Failed to submit review.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl p-6 border border-gray-100 animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-5">
          <div className="flex items-center gap-2 text-amber-500 font-extrabold text-lg">
            <Award size={22} />
            <span>Rate Trade Partner</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <p className="text-sm text-gray-600">
            How was your barter experience trading with <strong className="text-gray-900">{partnerName}</strong>?
          </p>

          {/* Star Selection */}
          <div className="flex flex-col items-center justify-center bg-amber-50/50 p-6 rounded-2xl border border-amber-100">
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="p-1 transition-transform hover:scale-125 focus:outline-none"
                >
                  <Star
                    size={32}
                    className={`${
                      (hoverRating || rating) >= star
                        ? "text-amber-400 fill-amber-400"
                        : "text-gray-300 fill-gray-100"
                    } transition-colors`}
                  />
                </button>
              ))}
            </div>
            <span className="text-xs font-bold text-amber-700 mt-2 uppercase tracking-wide">
              {rating === 5
                ? "Excellent Trade!"
                : rating === 4
                ? "Good Experience"
                : rating === 3
                ? "Average Trade"
                : rating === 2
                ? "Poor Experience"
                : "Terrible Trade"}
            </span>
          </div>

          {/* Comment */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
              Feedback Comment (Optional)
            </label>
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Was the item accurately described? Prompt responses? Smooth handover?"
              className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm focus:bg-white focus:border-blue-500 focus:outline-none transition"
            />
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-semibold text-xs hover:bg-gray-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white font-bold text-xs transition flex items-center gap-2 shadow-sm"
            >
              {submitting ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                "Submit Review"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
