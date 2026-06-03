import api from "./axios";

export const createChatMember = async (data) => {
  return await api.post("/chatMembers", data);
};

export const getChatMemberById = async (id) => {
  return await api.get(`/chatMembers/${id}`);
};

export const getChatMembersByChatId = async (chatId) => {
  return await api.get(`/chatMembers/chat/${chatId}`);
};

export const deleteChatMemberById = async (id) => {
  return await api.delete(`/chatMembers/${id}`);
};

export const deleteChatMemberByChatAndUser = async (chatId, userId) => {
  return await api.delete(`/chatMembers/chat/${chatId}/user/${userId}`);
};

export const muteChatMember = async (chatId, userId, until, reason) => {
  return await api.post(`/chatMembers/chat/${chatId}/user/${userId}/mute`, {
    until,
    reason,
  });
};

export const banChatMember = async (chatId, userId, until, reason) => {
  return await api.post(`/chatMembers/chat/${chatId}/user/${userId}/ban`, {
    until,
    reason,
  });
};
