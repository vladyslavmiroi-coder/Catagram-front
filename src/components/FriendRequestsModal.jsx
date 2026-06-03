import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { X, Check, Trash2, Cat, Loader2 } from "lucide-react";
import {
  getFriendRequestsByUserId,
  deleteFriendRequest,
  acceptFriendRequest,
} from "../api/friendshipRequestApi";

function FriendRequestsModal({ userId, onClose, onFriendAccepted }) {
  const { t } = useAuth();
  const [requests, setRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  useEffect(() => {
    if (userId) loadRequests();
  }, [userId]);

  const loadRequests = async () => {
    try {
      setIsLoading(true);
      const data = await getFriendRequestsByUserId(userId);
      setRequests(data || []);
    } catch (err) {
      console.error("Error loading requests:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAction = async (requestId, actionFn, errorKey) => {
    setProcessingId(requestId);
    try {
      await actionFn(requestId);
      setRequests((prev) => prev.filter((r) => r.id !== requestId));
      if (onFriendAccepted) onFriendAccepted();
    } catch (err) {
      alert(t(`friendRequests.${errorKey}`));
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="fixed inset-0 bg-zinc-900/60 backdrop-blur-md z-[100] flex items-center justify-center sm:p-4">
      <div className="bg-white w-full h-full sm:h-auto sm:max-w-md sm:rounded-[40px] shadow-2xl overflow-hidden flex flex-col animate-in slide-in-from-bottom-10 duration-300">
        <div className="p-8 border-b border-zinc-100 flex justify-between items-center bg-gradient-to-br from-white to-sky-50/30">
          <div>
            <h2 className="text-2xl font-black text-zinc-800 tracking-tighter uppercase">
              {t("friendRequests.title")}
            </h2>
            <p className="text-[10px] font-black text-sky-500 uppercase tracking-[0.2em]">
              {requests.length} {t("friendRequests.pendingCount")}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-12 h-12 flex items-center justify-center rounded-2xl bg-zinc-50 text-zinc-400 hover:text-rose-500 hover:bg-rose-50 transition-all active:scale-90"
          >
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 text-sky-500">
              <Loader2 size={40} className="animate-spin mb-4" />
              <p className="text-xs font-black uppercase tracking-widest text-zinc-400">
                {t("friendRequests.loading")}
              </p>
            </div>
          ) : requests.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-zinc-200">
              <Cat size={80} strokeWidth={1} className="mb-4" />
              <p className="text-sm font-bold text-zinc-400 italic">
                {t("friendRequests.empty")}
              </p>
            </div>
          ) : (
            requests.map((req) => (
              <div
                key={req.id}
                className="group flex items-center gap-4 bg-zinc-50 p-4 rounded-[30px] border border-transparent hover:border-sky-100 hover:bg-white hover:shadow-xl hover:shadow-sky-100/50 transition-all duration-300"
              >
                <div className="w-14 h-14 rounded-[22px] bg-gradient-to-tr from-orange-100 to-rose-100 overflow-hidden shrink-0 border-2 border-white shadow-sm transition-transform group-hover:scale-105">
                  {req.senderImageUrl ? (
                    <img
                      src={req.senderImageUrl}
                      alt={req.senderName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-orange-400">
                      <Cat size={24} />
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="font-black text-zinc-800 truncate uppercase text-sm tracking-tight">
                    {req.senderName || t("friendRequests.defaultName")}
                  </p>
                  <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mt-0.5">
                    {t("friendRequests.wantToBeFriends")}
                  </p>
                </div>

                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() =>
                      handleAction(req.id, acceptFriendRequest, "acceptError")
                    }
                    disabled={processingId === req.id}
                    className="w-11 h-11 flex items-center justify-center bg-zinc-900 text-white rounded-2xl hover:bg-emerald-500 transition-all shadow-lg active:scale-90 disabled:opacity-50"
                  >
                    {processingId === req.id ? (
                      <Loader2 size={18} className="animate-spin" />
                    ) : (
                      <Check size={20} />
                    )}
                  </button>
                  <button
                    onClick={() =>
                      handleAction(req.id, deleteFriendRequest, "declineError")
                    }
                    disabled={processingId === req.id}
                    className="w-11 h-11 flex items-center justify-center bg-white text-zinc-400 border border-zinc-100 rounded-2xl hover:text-rose-500 hover:bg-rose-50 transition-all active:scale-90 disabled:opacity-50"
                  >
                    {processingId === req.id ? (
                      <Loader2 size={18} className="animate-spin" />
                    ) : (
                      <Trash2 size={18} />
                    )}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-6 sm:hidden border-t border-zinc-100">
          <button
            onClick={onClose}
            className="w-full py-4 bg-zinc-900 text-white rounded-[24px] font-black uppercase tracking-widest text-xs active:scale-[0.98] transition-transform"
          >
            {t("common.close")}
          </button>
        </div>
      </div>
    </div>
  );
}

export default FriendRequestsModal;
