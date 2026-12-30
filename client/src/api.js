import axios from "axios";

// Local development uses Vite's /api proxy. In production set VITE_API_URL
// to the deployed backend URL, for example https://your-api.onrender.com/api.
const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "/api",
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem("ownerToken");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

export default api;
