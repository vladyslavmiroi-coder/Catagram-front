import api from "./axios";

export async function createUser(userData) {
  const response = await api.post("/users", userData);
  return response.data;
}

export async function getUserById(id) {
  const response = await api.get(`/users/${id}`);
  return response.data;
}

export async function searchUsersByUsername(username) {
  const response = await api.get(
    `/users/search/byUsername?username=${username}`,
  );

  return response.data;
}

export async function getAllUsers() {
  const response = await api.get("/users");
  return response.data;
}

export async function updateUser(userData) {
  const response = await api.put("/users", userData);
  return response.data;
}

export async function deleteUser(id) {
  const response = await api.delete(`/users/${id}`);
  return response.data;
}

export async function updateUserAvatar(userId, imageFile) {
  const formData = new FormData();

  formData.append("image", imageFile);

  const response = await api.post(`/users/${userId}/avatar`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
}
