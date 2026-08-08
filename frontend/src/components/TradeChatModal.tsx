import { useState, useEffect, useRef } from "react";
import { X, Send, MessageSquare, Loader2, User } from "lucide-react";
import api from "../services/api";

interface MessageItem {
  id: string;
  offer_id: string;
  sender_id: string;
  content: string;
  created_at: string;
  sender?: {
    id: string;
    username: string;
    full_name: string;
  };
}

interface TradeChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  offerId: string;
  otherPartyName: string;
  offeredItemTitle: string;
  requestedItemTitle: string;
  currentUserId?: string;
}

export default function TradeChatModal({
  isOpen,
  onClose,
  offerId,
  otherPartyName,
  offeredItemTitle,
  requestedItemTitle,
  currentUserId,
}: TradeChatModalProps) {
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchMessages = async (showLoading = false) => {
    try {
      if (showLoading) setLoading(true);
      const res = await api.get<MessageItem[]>(`/offers/${offerId}/messages`);
      setMessages(res.data);
    } catch (err) {
      console.error("Failed to load chat messages:", err);
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && offerId) {
      fetchMessages(true);
      const interval = setInterval(() => {
        fetchMessages(false);
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [isOpen, offerId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || sending) return;

    try {
      setSending(true);
      const res = await api.post<MessageItem>(`/offers/${offerId}/messages`, {
        content: newMessage.trim(),
      });
      setMessages((prev) => [...prev, res.data]);
      setNewMessage("");
    } catch (err: any) {
      alert(err.response?.data?.detail || "Failed to send message.");
    } finally {
      setSending(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl flex flex-col h-[600px] overflow-hidden border border-gray-100 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-5 text-white flex items-center justify-between shadow-md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center font-bold text-lg">
              <MessageSquare size={20} />
            </div>
            <div>
              <h3 className="font-bold text-base leading-tight">
                Trade Chat: {otherPartyName}
              </h3>
              <p className="text-xs text-blue-100 mt-0.5 line-clamp-1">
                {offeredItemTitle} ↔ {requestedItemTitle}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/20 transition text-white"
          >
            <X size={20} />
          </button>
        </div>

        {/* Messages Body */}
        <div className="flex-1 p-5 overflow-y-auto space-y-4 bg-slate-50">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-400 gap-2">
              <Loader2 size={28} className="animate-spin text-blue-600" />
              <span className="text-xs font-medium">Loading trade chat...</span>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center text-gray-400 p-6">
              <MessageSquare size={40} className="text-blue-300 mb-2" />
              <p className="text-sm font-semibold text-gray-700">No messages yet</p>
              <p className="text-xs text-gray-400 mt-1">
                Start discussing trade logistics, item condition, or meetups!
              </p>
            </div>
          ) : (
            messages.map((msg) => {
              const isMine = currentUserId ? msg.sender_id === currentUserId : false;

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    isMine ? "items-end" : "items-start"
                  }`}
                >
                  <div className="flex items-center gap-1.5 mb-1 px-1 text-[11px] text-gray-400">
                    <User size={12} className="text-blue-500" />
                    <span>{isMine ? "You" : msg.sender?.full_name || msg.sender?.username}</span>
                    <span>•</span>
                    <span>{new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>

                  <div
                    className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm font-medium leading-relaxed shadow-sm ${
                      isMine
                        ? "bg-blue-600 text-white rounded-tr-none"
                        : "bg-white text-gray-800 border border-gray-200/80 rounded-tl-none"
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Message Input Footer */}
        <form
          onSubmit={handleSendMessage}
          className="p-4 bg-white border-t border-gray-100 flex items-center gap-3"
        >
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type your trade message..."
            className="flex-1 bg-gray-100 hover:bg-gray-100/80 focus:bg-white text-gray-800 px-4 py-3 rounded-xl border border-transparent focus:border-blue-500 focus:outline-none text-sm transition"
          />
          <button
            type="submit"
            disabled={!newMessage.trim() || sending}
            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-5 py-3 rounded-xl font-bold text-sm transition flex items-center gap-2 shrink-0 shadow-md"
          >
            {sending ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <>
                <Send size={16} />
                <span>Send</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
