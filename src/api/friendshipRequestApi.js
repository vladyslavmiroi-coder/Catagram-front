import api from "./axios";

export async function createFriendRequest(friendRequestData) {
  const response = await api.post("/friendRequests", friendRequestData);
  return response.data;
}

export async function getFriendRequestById(id) {
  const response = await api.get(`/friendRequests/${id}`);
  return response.data;
}

export async function getFriendRequestsByUserId(userId) {
  const response = await api.get(`/friendRequests/user/${userId}`);
  return response.data;
}

export async function deleteFriendRequest(id) {
  const response = await api.delete(`/friendRequests/${id}`);
  return response.data;
}

export async function acceptFriendRequest(id) {
  const response = await api.patch(`/friendRequests/${id}/accept`);
  return response.data;
}
