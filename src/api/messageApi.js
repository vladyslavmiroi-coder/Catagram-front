import api from "./axios";

export async function createMessage(createDto) {
  const response = await api.post("/messages", createDto);
  return response.data;
}

export async function getMessageById(id) {
  const response = await api.get(`/messages/${id}`);
  return response.data;
}

export async function updateMessage(updateDto) {
  const response = await api.put("/messages", updateDto);
  return response.data;
}

export async function deleteMessage(id) {
  const response = await api.delete(`/messages/${id}`);
  return response.data;
}

export async function softDeleteMessage(id) {
  const response = await api.patch(`/messages/${id}/soft-delete`);
  return response.data;
}

export async function getMessagesByChatId(chatId) {
  const response = await api.get(`/messages/chat/${chatId}`);
  return response.data;
}
