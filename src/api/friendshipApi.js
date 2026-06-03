import api from "./axios";

export async function createFriendship(friendshipData) {
  const response = await api.post("/friendships", friendshipData);
  return response.data;
}

export async function getFriendshipById(id) {
  const response = await api.get(`/friendships/${id}`);
  return response.data;
}

export async function getFriendshipsByUserId(userId) {
  const response = await api.get(`/friendships/user/${userId}`);
  return response.data;
}

export async function deleteFriendship(id) {
  const response = await api.delete(`/friendships/${id}`);
  return response.data;
}
