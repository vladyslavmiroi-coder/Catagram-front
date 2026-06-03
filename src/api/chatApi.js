import api from "./axios";

export async function createChat(createDto, avatarFile) {
  const formData = new FormData();

  formData.append(
    "chat",
    new Blob([JSON.stringify(createDto)], { type: "application/json" }),
  );

  if (avatarFile) {
    formData.append("avatarFile", avatarFile);
  }

  const response = await api.post("/chats", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
}

export async function getChatById(id) {
  const response = await api.get(`/chats/${id}`);
  return response.data;
}

export async function getAllChats() {
  const response = await api.get("/chats");
  return response.data;
}

export async function getChatsByUserId(userId) {
  const response = await api.get(`/chats/user/${userId}`);
  return response.data;
}

export async function searchChatsByName(name) {
  const response = await api.get(`/chats/search`, {
    params: { name },
  });
  return response.data;
}

export async function updateChat(updateDto, avatarFile) {
  const formData = new FormData();

  formData.append(
    "chat",
    new Blob([JSON.stringify(updateDto)], { type: "application/json" }),
  );

  if (avatarFile) {
    formData.append("avatarFile", avatarFile);
  }

  const response = await api.put("/chats", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
}

export async function deleteChat(id) {
  const response = await api.delete(`/chats/${id}`);
  return response.data;
}
