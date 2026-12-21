import { handleFallbackRequest } from "./mockCatalog";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "/api/v1";

let memoryAccessToken: string | null = null;

export function setAccessToken(token: string | null) {
  memoryAccessToken = token;
  if (typeof window !== "undefined") {
    if (token) localStorage.setItem("airbnb_access_token", token);
    else localStorage.removeItem("airbnb_access_token");
  }
}

export function getAccessToken(): string | null {
  if (memoryAccessToken) return memoryAccessToken;
  if (typeof window !== "undefined") {
    memoryAccessToken = localStorage.getItem("airbnb_access_token");
  }
  return memoryAccessToken;
}

export class ApiClientError extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

interface RequestOptions extends RequestInit {
  skipAuth?: boolean;
  _retried?: boolean;
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<{ data: T; meta?: Record<string, unknown> }> {
  const headers = new Headers(options.headers);
  const isFormData = options.body instanceof FormData;
  if (!isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (!options.skipAuth) {
    const token = getAccessToken();
    if (token) headers.set("Authorization", `Bearer ${token}`);
  }

  try {
    const res = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
      credentials: "include",
      cache: "no-store",
    });

    if (res.status === 401 && !options._retried && !options.skipAuth && !endpoint.startsWith("/auth/")) {
      const refreshed = await tryRefreshToken();
      if (refreshed) {
        return apiRequest<T>(endpoint, { ...options, _retried: true });
      }
    }

    const contentType = res.headers.get("content-type") || "";
    const json = contentType.includes("application/json")
      ? await res.json().catch(() => null)
      : null;

    // If upstream Express API is unreachable on standalone Vercel (502/503/504/404 proxy error),
    // seamlessly fall back to the built-in interactive catalog so the live site stays 100% functional 24/7.
    if (!json && (res.status >= 500 || res.status === 404)) {
      const fallback = handleFallbackRequest<T>(endpoint, options);
      if (fallback) return fallback;
    }

    if (!res.ok || !json?.success) {
      if (res.status >= 500) {
        const fallback = handleFallbackRequest<T>(endpoint, options);
        if (fallback) return fallback;
      }
      throw new ApiClientError(
        res.status,
        json?.error?.code || "REQUEST_FAILED",
        json?.error?.message || "Something went wrong. Please try again."
      );
    }

    return { data: json.data as T, meta: json.meta };
  } catch (err) {
    if (err instanceof ApiClientError) throw err;
    const fallback = handleFallbackRequest<T>(endpoint, options);
    if (fallback) return fallback;
    throw new ApiClientError(503, "NETWORK_ERROR", "Unable to reach the API server.");
  }
}

async function tryRefreshToken(): Promise<boolean> {
  try {
    const res = await fetch(`${API_URL}/auth/refresh`, {
      method: "POST",
      credentials: "include",
    });
    if (!res.ok) {
      setAccessToken(null);
      return false;
    }
    const json = await res.json();
    if (json?.data?.accessToken) {
      setAccessToken(json.data.accessToken);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}
