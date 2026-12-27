import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "/api/v1";

const api = axios.create({
  baseURL: API_BASE_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("streamtube_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const userApi = {
  signup: (formData) => api.post("/user/signup", formData),
  login: (credentials) => api.post("/user/login", credentials),
  getMe: () => api.get("/user/me"),
  updateProfile: (formData) => api.put("/user/update-profile", formData),
  subscribe: (channelId) => api.post("/user/subscribe", { channelId }),
  unsubscribe: (channelId) => api.post("/user/unsubscribe", { channelId }),
};

export const videoApi = {
  getAll: () => api.get("/video/all"),
  getMyVideos: () => api.get("/video/myVideos"),
  getByCategory: (category) =>
    api.get(`/video/category/${encodeURIComponent(category)}`),
  getByTag: (tag) => api.get(`/video/tags/${encodeURIComponent(tag)}`),
  getById: (id) => api.get(`/video/${id}`),
  upload: (formData, onUploadProgress) =>
    api.post("/video/upload", formData, { onUploadProgress }),
  update: (id, formData) => api.post(`/video/update/${id}`, formData),
  remove: (id) => api.delete(`/video/delete/${id}`),
  like: (videoId) => api.post("/video/like", { videoId }),
  dislike: (videoId) => api.post("/video/disliked", { videoId }),
};

export const commentApi = {
  getByVideo: (videoId) => api.get(`/comment/comment/${videoId}`),
  create: (video_id, commentText) =>
    api.post("/comment/newComment", { video_id, commentText }),
  update: (commentId, commentText) =>
    api.put(`/comment/${commentId}`, { commentText }),
  remove: (commentId) => api.delete(`/comment/${commentId}`),
};

export const getErrorMessage = (error, fallback = "Something went wrong") => {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    fallback
  );
};

export default api;
