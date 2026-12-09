import axios, { AxiosError } from "axios";
import type { AuthResponse, LinkItem, LinkStatsResponse } from "../types";

export const TOKEN_STORAGE_KEY = "linked_token";
export const USER_STORAGE_KEY = "linked_user";
export const AUTH_EXPIRED_EVENT = "linked:auth-expired";

const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/+$/, "");

/**
 * Backend root origin used for short-link redirects (`GET /:shortCode`),
 * derived by stripping a trailing `/api` path from `VITE_API_URL`.
 */
export const BACKEND_ORIGIN = API_BASE_URL.replace(/\/api$/i, "");

export function getShortUrl(shortCode: string): string {
  return `${BACKEND_ORIGIN}/${shortCode}`;
}

export function normalizeUrlInput(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function extractApiError(err: unknown, fallback = "Something went wrong"): string {
  if (axios.isAxiosError(err)) {
    const axiosErr = err as AxiosError<{ error?: string; message?: string }>;
    if (axiosErr.response?.data?.error) return axiosErr.response.data.error;
    if (axiosErr.response?.data?.message) return axiosErr.response.data.message;
    if (!axiosErr.response) return "Cannot reach the Linked API server. Check that the backend is running.";
  }
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || "";
    const isAuthEndpoint = requestUrl.includes("/auth/login") || requestUrl.includes("/auth/register");

    if (status === 401 && !isAuthEndpoint) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem(USER_STORAGE_KEY);
      window.dispatchEvent(new CustomEvent(AUTH_EXPIRED_EVENT));
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  async login(email: string, password: string): Promise<AuthResponse> {
    const { data } = await api.post<AuthResponse>("/auth/login", { email, password });
    return data;
  },
  async register(email: string, password: string): Promise<AuthResponse> {
    const { data } = await api.post<AuthResponse>("/auth/register", { email, password });
    return data;
  },
};

export const linksApi = {
  async list(): Promise<LinkItem[]> {
    const { data } = await api.get<LinkItem[]>("/links");
    return data;
  },
  async create(originalUrl: string): Promise<LinkItem> {
    const { data } = await api.post<LinkItem>("/links", { originalUrl });
    return data;
  },
  async update(id: string, originalUrl: string): Promise<LinkItem> {
    const { data } = await api.put<LinkItem>(`/links/${id}`, { originalUrl });
    return data;
  },
  async getStats(shortCode: string): Promise<LinkStatsResponse> {
    const { data } = await api.get<LinkStatsResponse>(`/links/${shortCode}/stats`);
    return data;
  },
};

export default api;
