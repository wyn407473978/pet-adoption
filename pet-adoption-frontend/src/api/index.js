import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3001/api/v1";

const client = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: { "Content-Type": "application/json" },
});

client.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = "Bearer " + token;
  return config;
});

client.interceptors.response.use(
  (res) => res.data,
  (err) => {
    if (err.response && err.response.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    const msg = err.response && err.response.data && err.response.data.message || err.message || "请求失败";
    return Promise.reject(msg);
  }
);

export const sendSmsCode = (phone, type) => client.post("/auth/sms/send", { phone, type });
export const login = (data) => client.post("/auth/login", data);
export const register = (data) => client.post("/auth/register", data);
export const getMe = () => client.get("/auth/me");
export const updateProfile = (data) => client.put("/user/profile", data);
export const getPetList = (params) => client.get("/pets", { params });
export const getPetDetail = (id) => client.get("/pets/" + id);
export const createPet = (data) => client.post("/pets", data);
export const updatePet = (id, data) => client.put("/pets/" + id, data);
export const patchPetStatus = (id, status) => client.patch("/pets/" + id + "/status", { status });
export const getMyPets = () => client.get("/me/pets");
export const submitApplication = (petId, data) => client.post("/pets/" + petId + "/applications", data);
export const getMyApplications = (params) => client.get("/me/applications", { params });
export const getApplicationDetail = (id) => client.get("/applications/" + id);
export const reviewApplication = (id, data) => client.patch("/applications/" + id, data);
export const confirmApplication = (id) => client.post("/applications/" + id + "/confirm");
export const addFavorite = (petId) => client.post("/favorites", { petId });
export const removeFavorite = (petId) => client.delete("/favorites/" + petId);
export const getMyFavorites = () => client.get("/me/favorites");
export const getConversations = () => client.get("/conversations");
export const getMessages = (conversationId) => client.get("/conversations/" + conversationId + "/messages");
export const sendMessage = (conversationId, content) => client.post("/conversations/" + conversationId + "/messages", { content });
export default client;