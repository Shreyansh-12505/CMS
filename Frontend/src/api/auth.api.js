import api from "./axios";

export async function loginRequest({ identifier, password }) {
  const response = await api.post("/auth/login", {
    username: identifier,
    email: identifier,
    password,
  });
  return response.data;
}

export async function registerRequest({ username, email, password }) {
  const response = await api.post("/auth/register", {
    username,
    email,
    password,
  });
  return response.data;
}

export async function getMeRequest() {
  const response = await api.get("/auth/me");
  return response.data.show;
}

export async function refreshTokenRequest() {
  const response = await api.post("/auth/refresh");
  return response.data;
}

export async function logoutRequest() {
  const response = await api.post("/auth/logout");
  return response.data;
}

