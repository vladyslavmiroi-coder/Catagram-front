import api from "./axios";

export async function getUserProfileById(userId) {
  const response = await api.get(`/user/profile/${userId}`);

  return response.data;
}

export async function updateUserProfile(userId, data) {
  const response = await api.patch(`/user/profile/${userId}`, data);

  return response.data;
}
