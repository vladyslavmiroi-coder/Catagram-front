import { useState, useEffect, useRef } from "react";
import { getMessagesByChatId, updateMessage } from "../api/messageApi";
import { getChatMembersByChatId, createChatMember } from "../api/chatMemberApi";
import { useAuth } from "../context/AuthContext";
import { Client } from "@stomp/stompjs";
import {
  Users,
  Settings,
  Plus,
  X,
  Send,
  Check,
  MessageSquare,
  VolumeX,
  ShieldAlert,
  Edit3,
  ArrowLeft, // Додано
} from "lucide-react";
import toast from "react-hot-toast";

import ChatMessage from "./ChatMessage";
import ChatModal from "./ChatModal";
import ChatMembersModal from "./ChatMembersModal";
import Countdown from "./Countdown";

function ChatWindow({ chat, onChatUpdated, onBack }) {
  // Додано onBack
  const { user, t } = useAuth();
  const [messages, setMessages] = useState([]);
  const [members, setMembers] = useState([]);
  const [text, setText] = useState("");
  const [isMember, setIsMember] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isMembersModalOpen, setIsMembersModalOpen] = useState(false);
  const [myMemberData, setMyMemberData] = useState(null);
  const [editingMessage, setEditingMessage] = useState(null);

  const messagesEndRef = useRef(null);
  const stompClientRef = useRef(null);
  const inputRef = useRef(null);

  const isOwner = chat?.ownerId === user?.id;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const loadData = async () => {
    if (!chat?.id || !user?.id) return;
    try {
      const membersRes = await getChatMembersByChatId(chat.id);
      const membersList = membersRes.data;
      setMembers(membersList);

      const me = membersList.find((m) => m.userReadDTO.id === user.id);
      setMyMemberData(me);
      setIsMember(!!me);

      if (me) {
        const historyData = await getMessagesByChatId(chat.id);
        setMessages(historyData);
      } else {
        setMessages([]);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleStartEdit = (msg) => {
    setEditingMessage(msg);
    setText(msg.content);
    inputRef.current?.focus();
  };

  const handleCancelEdit = () => {
    setEditingMessage(null);
    setText("");
  };

  const handleJoinChat = async () => {
    toast.dismiss();
    try {
      await createChatMember({ chatId: chat.id, userId: user.id });
      await loadData();
      if (onChatUpdated) onChatUpdated();
      toast.success(t("chatWindow.alerts.success"), { id: "join-success" });
    } catch (error) {
      toast.error(t("chatWindow.joinError"), { id: "join-error" });
    }
  };

  useEffect(() => {
    loadData();

    const client = new Client({
      brokerURL: "ws://localhost:8080/ws-catagram",
      reconnectDelay: 5000,
      onConnect: () => {
        client.subscribe("/user/queue/messages", (stompMessage) => {
          if (stompMessage.body) {
            const receivedMessage = JSON.parse(stompMessage.body);
            if (Number(receivedMessage.chatId) === Number(chat.id)) {
              setMessages((prev) => {
                const messageExists = prev.some(
                  (msg) => msg.id === receivedMessage.id,
                );
                if (messageExists) {
                  return prev.map((msg) =>
                    msg.id === receivedMessage.id ? receivedMessage : msg,
                  );
                }
                return [...prev, receivedMessage];
              });
            }
          }
        });
      },
    });

    client.activate();
    stompClientRef.current = client;
    return () => client.deactivate();
  }, [chat?.id, user?.id]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e) => {
    if (e) e.preventDefault();
    if (!text.trim()) return;

    const isAdmin = user?.roles?.some(
      (role) => role === "ADMIN" || role === "ROLE_ADMIN",
    );
    const isMessageOwner = editingMessage?.senderId === user?.id;

    if (editingMessage) {
      if (isMessageOwner || isAdmin) {
        try {
          const updateDto = {
            id: Number(editingMessage.id),
            content: text.trim(),
          };
          await updateMessage(updateDto);
          handleCancelEdit();
        } catch (error) {}
      } else {
        handleCancelEdit();
      }
    } else {
      if (!isMember || !stompClientRef.current?.connected) return;

      const createDto = {
        chatId: Number(chat.id),
        content: text.trim(),
        senderId: Number(user.id),
        senderUsername: user.username,
        senderLanguageCode: user.languageCode,
      };
      stompClientRef.current.publish({
        destination: "/app/chat/sendMessage",
        body: JSON.stringify(createDto),
      });
      setText("");
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
    if (e.key === "Escape" && editingMessage) {
      handleCancelEdit();
    }
  };

  const now = new Date();
  const isBanned =
    myMemberData?.bannedUntil && new Date(myMemberData.bannedUntil) > now;
  const isMuted =
    myMemberData?.mutedUntil && new Date(myMemberData.mutedUntil) > now;

  if (!chat) {
    return (
      <div className="flex-1 rounded-[36px] bg-white/70 flex flex-col items-center justify-center text-zinc-500 p-6 text-center">
        {/* Кнопка повернення для порожнього стану на мобілці */}
        <button
          onClick={onBack}
          className="md:hidden absolute top-6 left-6 p-3 bg-white rounded-full shadow-sm"
        >
          <ArrowLeft size={24} />
        </button>
        <MessageSquare className="w-12 h-12 mb-4 opacity-20" />
        <p className="font-medium">{t("chatWindow.selectChat")}</p>
      </div>
    );
  }

  if (isBanned) {
    return (
      <div className="flex-1 rounded-[36px] bg-white/90 backdrop-blur-xl flex flex-col items-center justify-center p-6 sm:p-12 text-center border border-red-100">
        <button
          onClick={onBack}
          className="md:hidden absolute top-6 left-6 p-3 bg-white rounded-full shadow-sm"
        >
          <ArrowLeft size={24} />
        </button>
        <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center text-red-500 mb-6 shadow-inner">
          <ShieldAlert size={40} />
        </div>
        <h2 className="text-2xl sm:text-3xl font-black text-zinc-800 uppercase tracking-tight mb-2">
          {t("chatWindow.banned.title")}
        </h2>
        <div className="px-4 py-1 bg-red-500 text-white rounded-full text-[10px] font-black uppercase mb-6">
          {chat.name}
        </div>
        <div className="max-w-sm w-full bg-zinc-50 border border-zinc-100 p-6 rounded-[28px]">
          <p className="text-[9px] font-black uppercase text-zinc-400 mb-1">
            {t("chatWindow.banned.reason")}:
          </p>
          <p className="text-zinc-700 font-bold mb-4">
            {myMemberData.bannedReason || t("chatWindow.banned.noReason")}
          </p>
          <div className="h-px bg-zinc-200 mb-4" />
          <p className="text-[9px] font-black uppercase text-zinc-400 mb-1">
            {t("chatWindow.banned.until")}:
          </p>
          <div className="text-2xl font-mono font-black text-red-500">
            <Countdown targetDate={myMemberData.bannedUntil} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 rounded-none sm:rounded-[36px] border-none sm:border border-white/50 bg-white/70 backdrop-blur-2xl shadow-xl flex flex-col overflow-hidden h-full">
      <header className="px-4 sm:px-6 py-4 border-b border-sky-100 flex items-center justify-between bg-white/40">
        <div className="flex items-center gap-2 sm:gap-4 overflow-hidden">
          {/* Кнопка НАЗАД для мобілки */}
          <button
            onClick={onBack}
            className="md:hidden p-2 -ml-2 text-zinc-600 hover:bg-sky-50 rounded-full transition-colors"
          >
            <ArrowLeft size={24} />
          </button>

          <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl bg-gradient-to-br from-sky-500 to-cyan-400 flex items-center justify-center text-white border-2 border-white shadow-lg shrink-0 overflow-hidden">
            {chat.avatarUrl ? (
              <img
                src={chat.avatarUrl}
                alt=""
                className="w-full h-full object-cover"
              />
            ) : (
              <MessageSquare size={24} />
            )}
          </div>
          <div className="flex flex-col overflow-hidden">
            <h2 className="font-bold text-base sm:text-xl text-zinc-800 truncate">
              {chat.name}
            </h2>
            <p className="text-xs text-zinc-400 truncate">
              {t("chatWindow.membersCount")}: {members.length}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {isMember && (
            <button
              onClick={() => setIsMembersModalOpen(true)}
              className="w-10 h-10 rounded-xl bg-white border border-sky-50 hover:bg-sky-50 transition-all flex items-center justify-center text-zinc-600"
            >
              <Users size={20} />
            </button>
          )}
          {isOwner && (
            <button
              onClick={() => setIsEditModalOpen(true)}
              className="w-10 h-10 rounded-xl bg-white border border-sky-50 hover:bg-sky-50 transition-all flex items-center justify-center text-zinc-600"
            >
              <Settings size={20} />
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-4 sm:p-6 flex flex-col gap-2 custom-scrollbar">
        {messages.map((m) => (
          <ChatMessage
            key={m.id}
            message={m}
            isMe={m.senderId === user?.id}
            isSenderOwner={m.senderId === chat.ownerId}
            chatOwnerId={chat.ownerId}
            currentUser={user}
            t={t}
            onEditClick={handleStartEdit}
          />
        ))}
        <div ref={messagesEndRef} />
      </main>

      <footer className="p-4 sm:p-5 border-t border-sky-100 bg-white/40 backdrop-blur-md">
        {isMember ? (
          <div className="flex flex-col gap-2">
            {isMuted ? (
              <div className="flex items-center gap-4 p-4 bg-amber-50 border border-amber-100 rounded-2xl animate-in slide-in-from-bottom-2">
                <VolumeX className="text-amber-600 shrink-0" />
                <div className="flex flex-col">
                  <span className="text-[9px] font-black uppercase text-amber-600 tracking-wider">
                    {t("chatWindow.muted.label")}
                  </span>
                  <p className="text-xs text-amber-800 font-medium">
                    {t("chatWindow.muted.reason")}:{" "}
                    <span className="font-bold">
                      {myMemberData.mutedReason}
                    </span>
                    .{t("chatWindow.muted.remaining")}:{" "}
                    <span className="font-bold">
                      <Countdown targetDate={myMemberData.mutedUntil} />
                    </span>
                  </p>
                </div>
              </div>
            ) : (
              <>
                {editingMessage && (
                  <div className="flex items-center justify-between px-4 py-2 bg-sky-50 rounded-xl border border-sky-100 animate-in slide-in-from-bottom-2">
                    <div className="flex items-center gap-3 overflow-hidden">
                      <Edit3 size={16} className="text-sky-600 shrink-0" />
                      <div className="flex flex-col overflow-hidden">
                        <span className="text-[9px] font-black uppercase text-sky-600 tracking-wider">
                          {t("chatWindow.labels.edited")}
                        </span>
                        <span className="text-xs text-zinc-500 truncate font-medium">
                          {editingMessage.content}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={handleCancelEdit}
                      className="p-1 hover:bg-sky-200 rounded-full text-sky-600"
                    >
                      <X size={16} />
                    </button>
                  </div>
                )}
                <form
                  onSubmit={handleSendMessage}
                  className="flex items-center gap-2 sm:gap-3"
                >
                  <button
                    type="button"
                    className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl bg-sky-100 hover:bg-sky-200 transition flex items-center justify-center text-sky-600 shrink-0"
                  >
                    <Plus size={24} />
                  </button>
                  <input
                    ref={inputRef}
                    type="text"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={t("chatWindow.inputPlaceholder")}
                    className="flex-1 bg-white text-zinc-700 px-4 sm:px-6 py-3 sm:py-4 rounded-xl sm:rounded-2xl outline-none border border-sky-100 focus:border-sky-400 transition-all font-medium shadow-inner text-sm sm:text-base"
                  />
                  <button
                    type="submit"
                    disabled={!text.trim()}
                    className={`h-12 sm:h-14 px-4 sm:px-8 rounded-xl sm:rounded-2xl font-black shadow-xl transition-all uppercase text-[10px] sm:text-xs tracking-tighter flex items-center justify-center gap-2 ${
                      editingMessage
                        ? "bg-sky-500 text-white"
                        : "bg-zinc-900 text-white disabled:opacity-50"
                    }`}
                  >
                    <span className="hidden sm:inline">
                      {editingMessage
                        ? t("chatWindow.actions.edit")
                        : t("chatWindow.sendBtn")}
                    </span>
                    {editingMessage ? <Check size={18} /> : <Send size={18} />}
                  </button>
                </form>
              </>
            )}
          </div>
        ) : (
          <button
            onClick={handleJoinChat}
            className="w-full py-4 sm:py-5 rounded-2xl sm:rounded-[28px] bg-zinc-900 text-white font-black uppercase tracking-widest transition-all hover:bg-zinc-800"
          >
            {t("chatWindow.joinBtn")}
          </button>
        )}
      </footer>

      {isEditModalOpen && (
        <ChatModal
          onClose={() => setIsEditModalOpen(false)}
          initialData={chat}
          onChatSaved={onChatUpdated}
        />
      )}
      {isMembersModalOpen && (
        <ChatMembersModal
          isOpen={isMembersModalOpen}
          onClose={() => setIsMembersModalOpen(false)}
          members={members}
          ownerId={chat.ownerId}
        />
      )}
    </div>
  );
}

export default ChatWindow;
