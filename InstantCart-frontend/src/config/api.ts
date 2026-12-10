import axios, { type InternalAxiosRequestConfig } from "axios";

const BASE_URL = import.meta.env.VITE_BASE_URL;

declare module "axios" {
  interface InternalAxiosRequestConfig {
    _retry?: boolean;
  }
}

export type AuthScope = "customer" | "delivery";

const clientOptions = {
  baseURL: BASE_URL,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
};

// Main instance (has the refresh interceptor)
const api = axios.create(clientOptions);

// Plain instance for refresh calls (no interceptors, so no recursion)
const refreshApi = axios.create(clientOptions);

const REFRESH_ENDPOINT: Record<AuthScope, string> = {
  customer: "/api/auth/refresh",
  delivery: "/api/delivery/auth/refresh",
};

export const SESSION_EXPIRED_EVENT: Record<AuthScope, string> = {
  customer: "auth:session-expired",
  delivery: "delivery:session-expired",
};

const AUTH_ENDPOINTS = new Set([
  "/api/auth/login",
  "/api/auth/register",
  "/api/auth/verify-registration",
  "/api/auth/refresh",
  "/api/auth/logout",
  "/api/delivery/auth/login",
  "/api/delivery/auth/refresh",
  "/api/delivery/auth/logout",
]);

// One in-flight refresh per scope; concurrent 401s share it.
const inFlight: Record<AuthScope, Promise<boolean> | null> = {
  customer: null,
  delivery: null,
};

const getPath = (config: InternalAxiosRequestConfig): string =>
  (config.url ?? "").split("?")[0].replace(/\/+$/, "");

const getScope = (config: InternalAxiosRequestConfig): AuthScope =>
  getPath(config).startsWith("/api/delivery/") ? "delivery" : "customer";

const skipsRefresh = (config: InternalAxiosRequestConfig): boolean => {
  const path = getPath(config);
  const method = (config.method ?? "get").toLowerCase();

  if (AUTH_ENDPOINTS.has(path)) return true;

  return (
    method === "get" &&
    (path === "/api/products" ||
      path.startsWith("/api/products/") ||
      path === "/api/categories")
  );
};

const refreshSession = (scope: AuthScope): Promise<boolean> => {
  if (!inFlight[scope]) {
    inFlight[scope] = refreshApi
      .post(REFRESH_ENDPOINT[scope])
      .then(() => true)
      .catch(() => false)
      .finally(() => {
        inFlight[scope] = null;
      });
  }
  return inFlight[scope]!;
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config as InternalAxiosRequestConfig | undefined;

    if (
      !original ||
      error.response?.status !== 401 ||
      original._retry ||
      skipsRefresh(original)
    ) {
      return Promise.reject(error);
    }

    original._retry = true;
    const scope = getScope(original);

    if (await refreshSession(scope)) {
      return api(original);
    }

    window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT[scope]));
    return Promise.reject(error);
  }
);

export default api;