import Layout from "../layouts/Layout";
import ChatSidebar from "../components/ChatSidebar";
import ChatWindow from "../components/ChatWindow";
import { useState, useEffect } from "react";
import { getChatsByUserId, getChatById } from "../api/chatApi";
import { getFriendshipsByUserId } from "../api/friendshipApi";
import { useAuth } from "../context/AuthContext";

function MainPage() {
  const { user, t } = useAuth();
  const [chats, setChats] = useState([]);
  const [friends, setFriends] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [loading, setLoading] = useState(true);

  const [isSidebarVisible, setIsSidebarVisible] = useState(true);

  const fetchData = async () => {
    if (!user?.id) return;
    try {
      setLoading(true);

      const [chatsData, friendships] = await Promise.all([
        getChatsByUserId(user.id),
        getFriendshipsByUserId(user.id).catch(() => []),
      ]);

      setChats(chatsData);
      setFriends(friendships.map((f) => f.friend));

      if (chatsData.length > 0 && !selectedChat) {
        const fullChat = await getChatById(chatsData[0].id);
        setSelectedChat(fullChat);
      }
    } catch (error) {
      console.error("Помилка при завантаженні даних:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user?.id]);

  const handleSelectChat = async (chat) => {
    try {
      const fullChat = await getChatById(chat.id);
      setSelectedChat(fullChat);

      if (window.innerWidth < 768) {
        setIsSidebarVisible(false);
      }

      if (!chats.some((c) => c.id === chat.id)) {
        const updatedChats = await getChatsByUserId(user.id);
        setChats(updatedChats);
      }
    } catch (error) {
      console.error("Помилка деталей чату:", error);
      setSelectedChat(chat);
    }
  };

  const handleBackToSidebar = () => {
    setIsSidebarVisible(true);
  };

  if (loading) {
    return (
      <Layout>
        <div className="w-full max-w-7xl h-[92vh] flex items-center justify-center rounded-[36px] bg-white/70 backdrop-blur-2xl">
          <div className="text-center">
            <div className="text-5xl animate-bounce mb-4">🐾</div>
            <p className="text-zinc-500 text-xl font-medium">
              {t("main.loading")}
            </p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="w-full max-w-7xl h-[92vh] flex gap-0 md:gap-6 relative overflow-hidden">
        <div
          className={`
          ${isSidebarVisible ? "flex" : "hidden"} 
          md:flex w-full md:w-[380px] lg:w-[400px] h-full shrink-0
        `}
        >
          <ChatSidebar
            chats={chats}
            friends={friends}
            selectedChat={selectedChat}
            onSelectChat={handleSelectChat}
            refreshChats={fetchData}
          />
        </div>

        <div
          className={`
          ${!isSidebarVisible ? "flex" : "hidden"} 
          md:flex flex-1 h-full
        `}
        >
          <ChatWindow
            chat={selectedChat}
            onChatUpdated={fetchData}
            onBack={handleBackToSidebar}
          />
        </div>
      </div>
    </Layout>
  );
}

export default MainPage;
