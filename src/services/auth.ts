import { clearRequestCache, request } from "./http";
import {
  clearSession,
  getAccessToken,
  getStoredUserInfo,
  setAccessToken,
  setStoredUserInfo,
} from "./session";
import type { AuthPayload, UserProfile } from "../types/user";

const guestProfile: UserProfile = {
  id: 0,
  account: "",
  nickname: "游客同学",
  avatar: "游",
  bio: "先逛逛活动也没问题，登录后会同步你的收藏、最近浏览和备忘录内容。",
};

export const isAuthenticated = (): boolean => {
  return Boolean(getAccessToken());
};

export const getDisplayProfile = (): UserProfile => {
  return getStoredUserInfo() ?? guestProfile;
};

export const loginAccount = async (payload: { account: string; password: string }) => {
  const data = await request<AuthPayload>({
    url: "/auth/login",
    method: "POST",
    data: payload,
  });

  setAccessToken(data.accessToken);
  setStoredUserInfo(data.userInfo);
  clearRequestCache();
  return data;
};

export const registerAccount = async (payload: {
  account: string;
  password: string;
  nickname: string;
}) => {
  const data = await request<AuthPayload>({
    url: "/auth/register",
    method: "POST",
    data: payload,
  });

  setAccessToken(data.accessToken);
  setStoredUserInfo(data.userInfo);
  clearRequestCache();
  return data;
};

export const fetchCurrentUser = async (options: { skipCache?: boolean } = {}) => {
  const data = await request<UserProfile>({
    url: "/users/me",
    authRequired: true,
    cacheTtl: 10000,
    skipCache: options.skipCache,
  });

  setStoredUserInfo(data);
  return data;
};

export const logoutAccount = async () => {
  try {
    if (isAuthenticated()) {
      await request<null>({
        url: "/auth/logout",
        method: "POST",
        authRequired: true,
      });
    }
  } finally {
    clearSession();
    clearRequestCache();
  }
};

export const clearAuthState = () => {
  clearSession();
  clearRequestCache();
};
