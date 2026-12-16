import axios from "axios";
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true,
});
let refreshing = null;
api.interceptors.response.use(
  (r) => r,
  async (error) => {
    const { config, response } = error;
    const isAuthCall =
      config?.url?.startsWith("/auth/") || config?.url?.startsWith("/client/");
    if (response?.status === 401 && config && !config._retry && !isAuthCall) {
      config._retry = true;
      try {
        refreshing ||= api
          .post("/auth/token/refresh")
          .finally(() => (refreshing = null));
        await refreshing;
        return api(config);
      } catch {
        window.dispatchEvent(new Event("auth:expired"));
      }
    }
    return Promise.reject(error);
  },
);
// Backend errors are shaped { error: "..." }.
export const errMsg = (e) =>
  e?.response?.data?.error ||
  e?.response?.data?.message ||
  (e?.response
    ? `Request failed (${e.response.status})`
    : "Cannot reach the server. Check your connection.");
export default api;
