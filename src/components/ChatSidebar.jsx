import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useState, useEffect, useCallback } from "react";
import { searchUsersByUsername } from "../api/userApi";
import { searchChatsByName } from "../api/chatApi";
import {
  createFriendRequest,
  getFriendRequestsByUserId,
} from "../api/friendshipRequestApi";
import { getFriendshipsByUserId } from "../api/friendshipApi";
import {
  Bell,
  Plus,
  Search,
  MessageSquare,
  Users,
  UserPlus,
  Cat,
  Loader2,
  Clock,
} from "lucide-react";
import FriendRequestsModal from "./FriendRequestsModal";
import { useMediaQuery } from "../hooks/useMediaQuery";
import CreateChatModal from "./ChatModal";

function ChatSidebar({ chats = [], selectedChat, onSelectChat, refreshChats }) {
  const { user, t } = useAuth();
  const [activeTab, setActiveTab] = useState("chats");
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [friends, setFriends] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showRequests, setShowRequests] = useState(false);
  const [showCreateChat, setShowCreateChat] = useState(false);
  const [requestCount, setRequestCount] = useState(0);

  const fetchFriends = useCallback(async () => {
    if (user?.id) {
      try {
        const data = await getFriendshipsByUserId(user.id);
        setFriends(data);
      } catch (err) {
        console.error(err);
      }
    }
  }, [user?.id]);

  const fetchRequestCount = useCallback(async () => {
    if (user?.id) {
      try {
        const data = await getFriendRequestsByUserId(user.id);
        setRequestCount(data.length);
      } catch (err) {
        console.error(err);
      }
    }
  }, [user?.id]);

  useEffect(() => {
    fetchFriends();
    fetchRequestCount();
  }, [fetchFriends, fetchRequestCount]);

  useEffect(() => {
    if (searchTerm.trim().length < 2) {
      setSearchResults([]);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      setIsSearching(true);
      try {
        if (activeTab === "friends") {
          const data = await searchUsersByUsername(searchTerm);
          setSearchResults(data.filter((u) => u.id !== user?.id));
        } else {
          const data = await searchChatsByName(searchTerm);
          setSearchResults(data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsSearching(false);
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm, activeTab, user?.id]);

  const handleSendRequest = async (e, receiverId) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await createFriendRequest({ senderId: user.id, receiverId });
      alert(t("sidebar.requestSent"));
    } catch (err) {
      alert(t("sidebar.requestError"));
    }
  };

  const formatTime = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const localFilteredChats = chats.filter((chat) =>
    chat.name?.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const isGlobalSearch = searchTerm.trim().length >= 2;
  const displayList = isGlobalSearch
    ? searchResults
    : activeTab === "chats"
      ? localFilteredChats
      : friends;

  return (
    <div className="relative w-full rounded-[48px] sm:w-[380px] md:w-[400px] border-r border-sky-100 bg-white/80 backdrop-blur-xl flex flex-col h-full transition-all duration-300">
      <div className="p-6">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-2xl font-black bg-gradient-to-r from-sky-600 to-cyan-500 bg-clip-text text-transparent tracking-tighter">
            CATAGRAM
          </h1>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowRequests(true)}
              className="relative p-2.5 bg-sky-50 rounded-2xl text-sky-600 hover:bg-sky-100 transition-all active:scale-95 group"
            >
              <Bell
                size={22}
                className="group-hover:rotate-12 transition-transform"
              />
              {requestCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-white animate-pulse">
                  {requestCount}
                </span>
              )}
            </button>

            <Link
              to={`/profile/${user?.id}`}
              className="w-11 h-11 rounded-2xl border-2 border-sky-100 overflow-hidden hover:border-sky-400 transition-all active:scale-95 shadow-sm"
            >
              {user?.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt="me"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-sky-100 flex items-center justify-center text-sky-500">
                  <Cat size={20} />
                </div>
              )}
            </Link>
          </div>
        </div>
        <p className="text-zinc-400 text-xs font-bold uppercase tracking-widest">
          {t("sidebar.subtitle")}
        </p>
      </div>

      <div className="px-6 pb-4">
        <div className="relative group">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 group-focus-within:text-sky-500 transition-colors"
            size={18}
          />
          <input
            type="text"
            placeholder={
              activeTab === "chats"
                ? t("sidebar.searchChats")
                : t("sidebar.searchFriends")
            }
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-zinc-50 text-zinc-700 pl-12 pr-10 py-4 rounded-2xl outline-none border border-transparent focus:border-sky-300 focus:bg-white transition-all shadow-inner font-medium text-sm"
          />
          {isSearching && (
            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-sky-500">
              <Loader2 size={18} className="animate-spin" />
            </div>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex px-6 gap-2 mb-6">
        {[
          {
            id: "chats",
            icon: <MessageSquare size={16} />,
            label: t("sidebar.tabChats"),
          },
          {
            id: "friends",
            icon: <Users size={16} />,
            label: t("sidebar.tabFriends"),
          },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              setActiveTab(tab.id);
              setSearchTerm("");
              setSearchResults([]);
            }}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl font-black text-xs uppercase tracking-wider transition-all ${
              activeTab === tab.id
                ? "bg-zinc-900 text-white shadow-lg shadow-zinc-200"
                : "text-zinc-400 hover:bg-sky-50"
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto px-4 pb-24 space-y-1 custom-scrollbar">
        {displayList.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-zinc-300 opacity-60">
            <Cat size={48} strokeWidth={1} />
            <p className="text-sm font-medium italic mt-4">
              {activeTab === "chats"
                ? t("sidebar.noChats")
                : t("sidebar.noFriends")}
            </p>
          </div>
        ) : (
          displayList.map((item) => {
            if (activeTab === "chats") {
              const isJoined = chats.some((c) => c.id === item.id);
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectChat(item)}
                  className={`w-full flex items-center gap-4 rounded-[28px] p-4 transition-all duration-200 group ${
                    selectedChat?.id === item.id
                      ? "bg-sky-500 text-white shadow-lg shadow-sky-200"
                      : "hover:bg-sky-50"
                  }`}
                >
                  <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center overflow-hidden shrink-0 shadow-sm border border-white/30">
                    {item.avatarUrl ? (
                      <img
                        src={item.avatarUrl}
                        className="w-full h-full object-cover"
                        alt=""
                      />
                    ) : (
                      <Cat
                        size={24}
                        className={
                          selectedChat?.id === item.id
                            ? "text-white"
                            : "text-sky-500"
                        }
                      />
                    )}
                  </div>
                  <div className="flex-1 text-left min-w-0">
                    <div className="flex justify-between items-center mb-0.5">
                      <h3
                        className={`font-black text-sm truncate ${selectedChat?.id === item.id ? "text-white" : "text-zinc-800"}`}
                      >
                        {item.name}
                      </h3>
                      {isJoined && (
                        <div
                          className={`flex items-center gap-1 text-[10px] font-bold ${selectedChat?.id === item.id ? "text-sky-100" : "text-zinc-400"}`}
                        >
                          <Clock size={10} />
                          {formatTime(item.updatedAt)}
                        </div>
                      )}
                    </div>
                    <p
                      className={`text-xs truncate font-medium ${selectedChat?.id === item.id ? "text-sky-50" : "text-zinc-500"}`}
                    >
                      {isJoined
                        ? item.description || "..."
                        : t("sidebar.joinChat")}
                    </p>
                  </div>
                </button>
              );
            } else {
              const isFriendship = !!item.friendId;
              const displayId = isFriendship
                ? item.userId === user?.id
                  ? item.friendId
                  : item.userId
                : item.id;
              const displayName = isFriendship
                ? item.friendName
                : item.username;
              const displayImg = isFriendship
                ? item.friendImage
                : item.avatarUrl;
              const alreadyFriend = friends.some(
                (f) => f.userId === displayId || f.friendId === displayId,
              );

              return (
                <div
                  key={isFriendship ? `f-${item.id}` : `u-${item.id}`}
                  className="group p-1"
                >
                  <div className="flex items-center gap-4 rounded-[28px] p-3 hover:bg-zinc-50 transition-all border border-transparent hover:border-zinc-100">
                    <Link
                      to={`/profile/${displayId}`}
                      className="w-14 h-14 rounded-2xl bg-orange-100 flex items-center justify-center text-orange-500 overflow-hidden shrink-0 shadow-sm group-hover:scale-105 transition-transform"
                    >
                      {displayImg ? (
                        <img
                          src={displayImg}
                          className="w-full h-full object-cover"
                          alt=""
                        />
                      ) : (
                        <Cat size={24} />
                      )}
                    </Link>
                    <div className="flex-1 text-left min-w-0">
                      <h3 className="font-black text-zinc-800 text-sm truncate uppercase tracking-tight">
                        {displayName}
                      </h3>
                      <p className="text-[10px] text-sky-500 font-black uppercase tracking-widest">
                        {alreadyFriend
                          ? t("sidebar.friendStatus")
                          : t("sidebar.newUserStatus")}
                      </p>
                    </div>
                    {isGlobalSearch && !alreadyFriend && (
                      <button
                        onClick={(e) => handleSendRequest(e, displayId)}
                        className="p-3 rounded-xl bg-sky-500 text-white hover:bg-sky-600 active:scale-90 transition shadow-md"
                      >
                        <UserPlus size={18} />
                      </button>
                    )}
                    {!isGlobalSearch && (
                      <div className="w-2 h-2 rounded-full bg-emerald-400 shrink-0 shadow-[0_0_8px_rgba(52,211,153,0.6)] animate-pulse" />
                    )}
                  </div>
                </div>
              );
            }
          })
        )}
      </div>

      {activeTab === "chats" && (
        <div className="absolute bottom-8 right-8">
          <button
            onClick={() => setShowCreateChat(true)}
            className="w-14 h-14 bg-zinc-900 text-white rounded-2xl shadow-2xl hover:bg-sky-600 hover:scale-110 active:scale-95 transition-all flex items-center justify-center group"
          >
            <Plus
              size={28}
              className="group-hover:rotate-90 transition-transform duration-300"
            />
          </button>
        </div>
      )}

      {showCreateChat && (
        <CreateChatModal
          onClose={() => setShowCreateChat(false)}
          onChatSaved={(newChat) => {
            refreshChats();
            onSelectChat(newChat);
          }}
        />
      )}

      {showRequests && (
        <FriendRequestsModal
          userId={user?.id}
          onClose={() => setShowRequests(false)}
          onFriendAccepted={() => {
            fetchFriends();
            fetchRequestCount();
          }}
        />
      )}
    </div>
  );
}

export default ChatSidebar;
