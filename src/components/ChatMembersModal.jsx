import React, { useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { X, Search, Crown, User, ArrowRight, Users } from "lucide-react";

function ChatMembersModal({ isOpen, onClose, members, ownerId }) {
  const { t } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");

  if (!isOpen) return null;

  const filteredMembers = members.filter((m) =>
    m.userReadDTO.username.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const modalContent = (
    <div className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-md rounded-t-[40px] sm:rounded-[48px] overflow-hidden shadow-2xl border-t sm:border border-white/20 flex flex-col h-[92vh] sm:h-auto max-h-[92vh] sm:max-h-[85vh] animate-in slide-in-from-bottom-10 sm:slide-in-from-bottom-0 duration-300">
        <div className="w-12 h-1.5 bg-zinc-200 rounded-full mx-auto mt-3 sm:hidden shrink-0" />

        <div className="p-5 sm:p-8 border-b border-sky-50 flex items-center justify-between bg-white shrink-0">
          <div>
            <h3 className="text-xl sm:text-2xl font-black text-zinc-800 tracking-tight flex items-center gap-2 uppercase">
              {t("chatMembersModal.title")}{" "}
              <Users size={24} className="text-sky-500" />
            </h3>
            <p className="text-[10px] sm:text-xs text-zinc-400 font-bold uppercase tracking-widest mt-1">
              {t("chatMembersModal.total")}: {members.length}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-zinc-100 text-zinc-500 hover:bg-rose-50 hover:text-rose-500 flex items-center justify-center transition-all shadow-sm active:scale-90"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-4 sm:p-6 bg-white shrink-0">
          <div className="relative group">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 group-focus-within:text-sky-500 transition-colors"
              size={18}
            />
            <input
              type="text"
              placeholder={t("chatMembersModal.search")}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-11 pr-4 py-3.5 sm:py-4 bg-sky-50/50 border border-transparent focus:border-sky-400 focus:bg-white rounded-2xl outline-none transition-all font-bold text-sm sm:text-base shadow-inner"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 min-h-0 custom-scrollbar">
          {filteredMembers.length > 0 ? (
            <div className="flex flex-col gap-2">
              {filteredMembers.map((m) => {
                const isLeader = m.userReadDTO.id === ownerId;

                return (
                  <Link
                    key={m.userReadDTO.id}
                    to={`/profile/${m.userReadDTO.id}`}
                    onClick={onClose}
                    className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-[24px] hover:bg-sky-50 active:bg-sky-100 transition-all group border border-transparent hover:border-sky-100"
                  >
                    <div
                      className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center overflow-hidden border-2 shadow-sm shrink-0 transition-transform group-hover:scale-105 ${
                        isLeader
                          ? "border-amber-400 bg-amber-50"
                          : "border-white bg-gradient-to-br from-sky-400 to-cyan-300"
                      }`}
                    >
                      {m.userReadDTO.avatarUrl ? (
                        <img
                          src={m.userReadDTO.avatarUrl}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="text-white">
                          {isLeader ? (
                            <Crown size={24} className="text-amber-500" />
                          ) : (
                            <User size={24} />
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p
                        className={`font-black text-base sm:text-lg truncate flex items-center gap-2 ${
                          isLeader
                            ? "text-amber-600"
                            : "text-zinc-800 group-hover:text-sky-600"
                        }`}
                      >
                        {m.userReadDTO.username}
                        {isLeader && (
                          <Crown
                            size={16}
                            className="fill-amber-500 shrink-0"
                          />
                        )}
                      </p>
                      <p className="text-[10px] sm:text-xs text-zinc-400 font-black uppercase tracking-widest">
                        {isLeader
                          ? t("chatMembersModal.leader")
                          : t("chatMembersModal.member")}
                      </p>
                    </div>

                    <ArrowRight
                      size={20}
                      className="opacity-0 group-hover:opacity-100 -translate-x-4 group-hover:translate-x-0 transition-all text-sky-400 shrink-0"
                    />
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="py-20 text-center flex flex-col items-center gap-4">
              <div className="w-20 h-20 bg-zinc-50 rounded-[28px] flex items-center justify-center text-zinc-200 shadow-inner">
                <Search size={40} />
              </div>
              <p className="text-zinc-400 font-black uppercase tracking-widest text-xs">
                {t("chatMembersModal.empty")}
              </p>
            </div>
          )}
        </div>

        <div className="p-6 sm:p-8 bg-white border-t border-sky-50 mb-safe shrink-0">
          <button
            onClick={onClose}
            className="w-full py-4 sm:py-5 bg-zinc-900 text-white rounded-[24px] sm:rounded-[28px] font-black uppercase text-sm tracking-[0.2em] hover:bg-sky-600 active:scale-[0.98] transition-all shadow-xl shadow-zinc-200"
          >
            {t("chatMembersModal.close")}
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.getElementById("modal-root"));
}

export default ChatMembersModal;
