import axios from "axios";
import { getStoredAccessToken } from "../lib/authToken";
import { API_BASE_URL } from "./config";

const ANALYTICS_API = `${API_BASE_URL}/api/analytics`;

axios.defaults.withCredentials = true;

const authHeader = () => ({
  headers: {
    Authorization: `Bearer ${getStoredAccessToken()}`,
  },
});

const getVisitorId = () => {
  const storageKey = "fashion-blog-visitor-id";
  const storedVisitorId = window.localStorage.getItem(storageKey);

  if (storedVisitorId) {
    return storedVisitorId;
  }

  const visitorId =
    window.crypto?.randomUUID?.() ||
    `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  window.localStorage.setItem(storageKey, visitorId);
  return visitorId;
};

export const recordPageView = async (postId) => {
  const response = await axios.post(`${ANALYTICS_API}/page-view`, {
    postId,
    visitorId: getVisitorId(),
  });

  return response.data;
};

export const getMonthlyReaders = async () => {
  const response = await axios.get(
    `${ANALYTICS_API}/monthly-readers`,
    authHeader()
  );

  return response.data;
};