import api from "../lib/axios";
import apiBaseUrl from "../lib/apiBaseUrl";

const getAuthHeaders = () => {
  if (typeof window === "undefined") {
    return {};
  }

  const token = window.localStorage.getItem("token");

  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const getPopularProjects = async () => {
  if (!apiBaseUrl) {
    throw new Error("NEXT_PUBLIC_API_BASE_URL is missing");
  }

  const response = await api.get("/api/projects/popular", {
    params: {
      "query[latitude]": 12.97,
      "query[longitude]": 77.59,
      "query[radius]": 50000,
      "pagination[page]": 1,
      "pagination[perPage]": 10,
    },
    headers: getAuthHeaders(),
  });

  return response.data;
};

api.interceptors.response.use(
  (response) => {
    console.log("Response Recived");
    return response;
  },
  (error) => {
    console.log("Api Error", error);
    return Promise.reject(error);
  }
);