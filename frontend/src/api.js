import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000/api/v1",
  timeout: 15000,
});
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = "Bearer " + token;
  return config;
});
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      error.response?.status === 401 &&
      error.config.url.startsWith("/emp/")
    ) {
      localStorage.removeItem("token");
      window.dispatchEvent(new Event("session-expired"));
    }
    return Promise.reject(error);
  },
);
export function errorMessage(error) {
  if (!error.response)
    return "Cannot reach the server. Please check your connection and try again.";
  const details = error.response.data.error?.details;
  if (details?.length) return details.map((item) => item.message).join(". ");
  return (
    error.response.data.error?.message ||
    "Something went wrong. Please try again."
  );
}
export const imageUrl = (picture) =>
  picture ? new URL(picture, api.defaults.baseURL).href : "";
export default api;
