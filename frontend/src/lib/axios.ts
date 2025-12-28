import { userAuthStore } from "@/store/useAuthStore";
import axios from "axios";
const api = axios.create({
    baseURL: import.meta.env.MODE==='development' ? "http://localhost:5001/api" : "api",
    withCredentials: true,
    
});
api.interceptors.request.use((config) => {
    const {accessToken} = userAuthStore.getState();
    if(accessToken){
        config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
});
export default api;