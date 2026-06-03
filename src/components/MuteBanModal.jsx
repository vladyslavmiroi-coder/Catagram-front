import { useState } from "react";

function MuteBanModal({ isOpen, onClose, onSubmit, type, userName, t }) {
  const [reason, setReason] = useState("");
  const [until, setUntil] = useState("");

  if (!isOpen) return null;

  const quickTimes = [
    { label: "15m", value: 15 },
    { label: "1h", value: 60 },
    { label: "24h", value: 1440 },
    { label: "7d", value: 10080 },
  ];

  const handleQuickSelect = (mins) => {
    const date = new Date();
    date.setMinutes(date.getMinutes() + mins);
    setUntil(date.toISOString().slice(0, 16));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!until) return alert("Виберіть час!");
    onSubmit({ until: new Date(until).toISOString(), reason });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-[32px] w-full max-w-md overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
        <div
          className={`p-6 text-white ${type === "ban" ? "bg-red-500" : "bg-amber-500"}`}
        >
          <h3 className="text-xl font-black uppercase tracking-tight">
            {type === "ban"
              ? "🚫 " + t("chat.actions.banTitle")
              : "🔇 " + t("chat.actions.muteTitle")}
          </h3>
          <p className="text-sm opacity-90 font-medium">{userName}</p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
          <div>
            <label className="text-[10px] font-black uppercase text-zinc-400 ml-1">
              {t("chat.labels.until")}
            </label>
            <input
              type="datetime-local"
              value={until}
              onChange={(e) => setUntil(e.target.value)}
              className="w-full mt-1 px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-2xl focus:outline-none focus:border-sky-400 transition-all font-bold text-zinc-700"
              required
            />
            <div className="flex gap-2 mt-2">
              {quickTimes.map((t) => (
                <button
                  key={t.label}
                  type="button"
                  onClick={() => handleQuickSelect(t.value)}
                  className="px-3 py-1 bg-zinc-100 hover:bg-zinc-200 rounded-lg text-[10px] font-black text-zinc-500 transition-colors"
                >
                  +{t.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[10px] font-black uppercase text-zinc-400 ml-1">
              {t("chat.labels.reason")}
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Порушення правил..."
              className="w-full mt-1 px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-2xl focus:outline-none focus:border-sky-400 transition-all font-medium text-zinc-700 h-24 resize-none"
            />
          </div>

          <div className="flex gap-3 mt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-4 rounded-2xl font-black uppercase text-xs text-zinc-400 hover:bg-zinc-50 transition-colors"
            >
              {t("common.cancel")}
            </button>
            <button
              type="submit"
              className={`flex-1 py-4 rounded-2xl font-black uppercase text-xs text-white shadow-lg transition-transform active:scale-95 ${
                type === "ban"
                  ? "bg-red-500 shadow-red-100"
                  : "bg-amber-500 shadow-amber-100"
              }`}
            >
              {t("common.confirm")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default MuteBanModal;
