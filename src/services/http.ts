import { clearSession, getAccessToken } from "./session";

const rawApiBaseUrl = String(import.meta.env.VITE_API_BASE_URL ?? "").trim();
export const API_BASE_URL = rawApiBaseUrl.replace(/\/$/, "");

export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

export interface PagedResult<T> {
  list: T[];
  page: number;
  pageSize: number;
  total: number;
}

export class ApiError extends Error {
  code: number;
  data: unknown;

  constructor(code: number, message: string, data: unknown = null) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.data = data;
  }
}

interface RequestOptions {
  url: string;
  method?: "GET" | "POST" | "PUT" | "DELETE";
  data?: Record<string, unknown> | string;
  authRequired?: boolean;
  timeout?: number;
  cacheTtl?: number;
  skipCache?: boolean;
}

const DEFAULT_CACHE_TTL = 15000;

let isRedirectingToLogin = false;
const responseCache = new Map<string, { expiresAt: number; value: unknown }>();
const inflightRequests = new Map<string, Promise<unknown>>();

const buildCacheKey = (method: string, url: string, token: string, data?: Record<string, unknown> | string) => {
  const serializedData = typeof data === "string" ? data : JSON.stringify(data ?? {});
  return `${method}:${url}:${token}:${serializedData}`;
};

const readCache = <T>(cacheKey: string) => {
  const cached = responseCache.get(cacheKey);
  if (!cached) {
    return null;
  }

  if (cached.expiresAt <= Date.now()) {
    responseCache.delete(cacheKey);
    return null;
  }

  return cached.value as T;
};

export const clearRequestCache = () => {
  responseCache.clear();
  inflightRequests.clear();
};

export const invalidateRequestCache = (matcher?: string | RegExp) => {
  if (!matcher) {
    clearRequestCache();
    return;
  }

  responseCache.forEach((_, key) => {
    const matched = typeof matcher === "string" ? key.includes(matcher) : matcher.test(key);
    if (matched) {
      responseCache.delete(key);
      inflightRequests.delete(key);
    }
  });
};

const redirectToLogin = () => {
  if (isRedirectingToLogin) {
    return;
  }

  const pages = getCurrentPages();
  const currentRoute = pages[pages.length - 1]?.route ?? "";
  if (currentRoute === "pages/login/index" || currentRoute === "pages/register/index") {
    return;
  }

  isRedirectingToLogin = true;
  uni.showToast({
    title: "登录状态已失效，请重新登录",
    icon: "none",
  });

  setTimeout(() => {
    uni.reLaunch({
      url: "/pages/login/index",
    });
    isRedirectingToLogin = false;
  }, 250);
};

export const request = async <T>({
  url,
  method = "GET",
  data,
  authRequired = false,
  timeout = 10000,
  cacheTtl = DEFAULT_CACHE_TTL,
  skipCache = false,
}: RequestOptions): Promise<T> => {
  const token = getAccessToken();
  const shouldCache = method === "GET" && !skipCache;
  const cacheKey = buildCacheKey(method, url, token, data);

  if (shouldCache) {
    const cached = readCache<T>(cacheKey);
    if (cached !== null) {
      return cached;
    }

    const inflight = inflightRequests.get(cacheKey);
    if (inflight) {
      return inflight as Promise<T>;
    }
  }

  const requestPromise = new Promise<T>((resolve, reject) => {
    if (!API_BASE_URL) {
      reject(new ApiError(-1, "缺少接口地址配置，请检查环境变量"));
      return;
    }

    uni.request({
      url: `${API_BASE_URL}${url}`,
      method,
      data,
      timeout,
      header: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      success: (response) => {
        const payload = response.data as Partial<ApiResponse<T>> | undefined;

        if (!payload || typeof payload.code !== "number") {
          reject(new ApiError(-1, "接口返回格式不正确", response.data));
          return;
        }

        if (payload.code !== 0) {
          const isAuthError = payload.code === 40003 || payload.code === 40004;
          if (isAuthError) {
            clearSession();
            clearRequestCache();
            if (authRequired) {
              redirectToLogin();
            }
          }

          reject(new ApiError(payload.code, payload.message ?? "请求失败", payload.data ?? null));
          return;
        }

        if (shouldCache) {
          responseCache.set(cacheKey, {
            value: payload.data as T,
            expiresAt: Date.now() + Math.max(cacheTtl, 0),
          });
        }

        resolve(payload.data as T);
      },
      fail: (error) => {
        reject(new ApiError(-1, error.errMsg || "网络请求失败"));
      },
    });
  });

  if (!shouldCache) {
    return requestPromise;
  }

  inflightRequests.set(cacheKey, requestPromise);
  return requestPromise.finally(() => {
    inflightRequests.delete(cacheKey);
  });
};
