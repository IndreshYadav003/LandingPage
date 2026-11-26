import axios from "axios";
import apiBaseUrl from "./apiBaseUrl";

const api = axios.create({
  baseURL: apiBaseUrl || undefined,
  headers: {
    "Content-Type": "application/json",
  },
});

export default api;