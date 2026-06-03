import { useState } from "react";
import { Link } from "react-router-dom";
import { softDeleteMessage } from "../api/messageApi";
import { muteChatMember, banChatMember } from "../api/chatMemberApi";
import MuteBanModal from "./MuteBanModal";
import {
  Pencil,
  Trash2,
  VolumeX,
  Ban,
  MoreVertical,
  User,
  Crown,
} from "lucide-react";
import { toast } from "react-hot-toast";

function ChatMessage({
  message,
  isMe,
  isSenderOwner,
  chatOwnerId,
  currentUser,
  t,
  onEditClick,
}) {
  const [showMenu, setShowMenu] = useState(false);
  const [modalConfig, setModalConfig] = useState({ isOpen: false, type: "" });

  const isMessageOwner = message.senderId === currentUser?.id;
  const isChatOwner = chatOwnerId === currentUser?.id;
  const isAdmin = currentUser?.roles?.some(
    (role) => role === "ADMIN" || role === "ROLE_ADMIN",
  );

  const canEdit =
    (isMessageOwner || isChatOwner || isAdmin) && !message.isDeleted;
  const canDelete =
    (isMessageOwner || isChatOwner || isAdmin) && !message.isDeleted;
  const canModerate = (isAdmin || isChatOwner) && !isMessageOwner;

  const handleSoftDelete = async () => {
    if (window.confirm(t("chatWindow.actions.confirmDelete"))) {
      try {
        await softDeleteMessage(message.id);
        setShowMenu(false);
        toast.success(t("chatWindow.alerts.deleted") || "Done!");
      } catch (error) {
        toast.error(t("chatWindow.errors.delete"));
      }
    }
  };

  const handleMuteBanSubmit = async (data) => {
    try {
      if (modalConfig.type === "mute") {
        await muteChatMember(
          message.chatId,
          message.senderId,
          data.until,
          data.reason,
        );
      } else {
        await banChatMember(
          message.chatId,
          message.senderId,
          data.until,
          data.reason,
        );
      }
      toast.success(t("chatWindow.alerts.success") || "Success!");
      setModalConfig({ isOpen: false, type: "" });
    } catch (error) {
      toast.error(error.response?.data?.message || "Error");
    }
  };

  return (
    <>
      <div
        className={`flex items-end gap-2 mb-3 animate-in fade-in slide-in-from-bottom-2 duration-300 ${
          isMe ? "flex-row-reverse" : "flex-row"
        }`}
      >
        {!isMe && (
          <Link to={`/profile/${message.senderId}`} className="shrink-0 mb-1">
            <div
              className={`w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center overflow-hidden border-2 transition-transform active:scale-95 ${
                isSenderOwner
                  ? "border-amber-400 shadow-sm"
                  : "border-white shadow-sm"
              }`}
            >
              {message.avatarUrl ? (
                <img
                  src={message.avatarUrl}
                  alt=""
                  className="w-full h-full object-cover"
                />
              ) : (
                <div
                  className={`w-full h-full flex items-center justify-center ${
                    isSenderOwner
                      ? "bg-amber-100 text-amber-600"
                      : "bg-sky-400 text-white"
                  }`}
                >
                  {isSenderOwner ? <Crown size={16} /> : <User size={18} />}
                </div>
              )}
            </div>
          </Link>
        )}

        <div
          className={`flex flex-col gap-1 w-full max-w-[85%] md:max-w-[70%] ${
            isMe ? "items-end" : "items-start"
          }`}
        >
          {!isMe && (
            <span
              className={`text-[10px] font-bold ml-1 uppercase tracking-wider opacity-70 ${
                isSenderOwner ? "text-amber-600" : "text-sky-600"
              }`}
            >
              {message.senderUsername || t("chatWindow.labels.unknownUser")}
            </span>
          )}

          <div className="relative group flex items-center gap-2 max-w-full">
            <div
              className={`relative px-4 py-2.5 shadow-sm transition-all break-words min-w-[60px] ${
                message.isDeleted
                  ? "bg-zinc-100 text-zinc-400 rounded-2xl border border-zinc-200"
                  : isMe
                    ? "bg-sky-500 text-white rounded-2xl rounded-tr-none"
                    : "bg-white text-zinc-800 rounded-2xl rounded-tl-none border border-sky-50"
              }`}
            >
              <p
                className={`text-sm md:text-base leading-relaxed whitespace-pre-wrap ${
                  message.isDeleted ? "italic opacity-70" : "font-medium"
                }`}
              >
                {message.isDeleted
                  ? t("chatWindow.labels.deleted")
                  : message.content}
              </p>

              <div
                className={`flex items-center gap-1.5 mt-1 justify-end opacity-60 text-[9px] font-bold uppercase ${
                  isMe ? "text-sky-50" : "text-zinc-400"
                }`}
              >
                {!message.isDeleted && message.isEdited && (
                  <span>{t("chatWindow.labels.edited")}</span>
                )}
                <span>
                  {new Date(message.createdAt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
            </div>

            {(canEdit || canDelete || canModerate) && !message.isDeleted && (
              <div
                className={`relative z-50 flex items-center ${isMe ? "order-first" : "order-last"}`}
              >
                <button
                  onClick={() => setShowMenu(!showMenu)}
                  className="p-1.5 rounded-full hover:bg-black/5 text-zinc-400 transition-colors"
                >
                  <MoreVertical size={16} />
                </button>

                {showMenu && (
                  <>
                    <div
                      className="fixed inset-0 z-[50]"
                      onClick={() => setShowMenu(false)}
                    />
                    <div
                      className={`absolute bottom-full mb-2 z-[60] bg-white rounded-xl shadow-xl border border-zinc-100 py-1.5 w-40 overflow-hidden ${
                        isMe ? "right-0" : "left-0"
                      }`}
                    >
                      {canEdit && (
                        <button
                          onClick={() => {
                            onEditClick(message);
                            setShowMenu(false);
                          }}
                          className="w-full px-4 py-2.5 text-left text-xs font-bold hover:bg-sky-50 text-zinc-700 flex items-center gap-3"
                        >
                          <Pencil size={14} className="text-sky-500" />
                          {t("chatWindow.actions.edit")}
                        </button>
                      )}

                      {canModerate && (
                        <>
                          <button
                            onClick={() => {
                              setModalConfig({ isOpen: true, type: "mute" });
                              setShowMenu(false);
                            }}
                            className="w-full px-4 py-2.5 text-left text-xs font-bold hover:bg-amber-50 text-amber-600 flex items-center gap-3"
                          >
                            <VolumeX size={14} />
                            {t("chatWindow.actions.mute") || "MUTE"}
                          </button>
                          <button
                            onClick={() => {
                              setModalConfig({ isOpen: true, type: "ban" });
                              setShowMenu(false);
                            }}
                            className="w-full px-4 py-2.5 text-left text-xs font-bold hover:bg-red-50 text-red-500 flex items-center gap-3"
                          >
                            <Ban size={14} />
                            {t("chatWindow.actions.ban") || "BAN"}
                          </button>
                          <div className="h-[1px] bg-zinc-100 my-1" />
                        </>
                      )}

                      {canDelete && (
                        <button
                          onClick={handleSoftDelete}
                          className="w-full px-4 py-2.5 text-left text-xs font-bold hover:bg-red-50 text-red-500 flex items-center gap-3"
                        >
                          <Trash2 size={14} />
                          {t("chatWindow.actions.delete")}
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <MuteBanModal
        isOpen={modalConfig.isOpen}
        type={modalConfig.type}
        userName={message.senderUsername}
        onClose={() => setModalConfig({ isOpen: false, type: "" })}
        onSubmit={handleMuteBanSubmit}
        t={t}
      />
    </>
  );
}

export default ChatMessage;
