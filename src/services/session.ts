import type { UserProfile } from "../types/user";

export const ACCESS_TOKEN_KEY = "accessToken";
export const USER_INFO_KEY = "userInfo";

export const getAccessToken = (): string => {
  const token = uni.getStorageSync(ACCESS_TOKEN_KEY);
  return typeof token === "string" ? token : "";
};

export const setAccessToken = (token: string) => {
  uni.setStorageSync(ACCESS_TOKEN_KEY, token);
};

export const getStoredUserInfo = (): UserProfile | null => {
  const userInfo = uni.getStorageSync(USER_INFO_KEY);
  if (!userInfo || typeof userInfo !== "object") {
    return null;
  }

  const profile = userInfo as Record<string, unknown>;
  if (
    typeof profile.id !== "number" ||
    typeof profile.account !== "string" ||
    typeof profile.nickname !== "string" ||
    typeof profile.avatar !== "string" ||
    typeof profile.bio !== "string"
  ) {
    return null;
  }

  return profile as unknown as UserProfile;
};

export const setStoredUserInfo = (userInfo: UserProfile) => {
  uni.setStorageSync(USER_INFO_KEY, userInfo);
};

export const clearSession = () => {
  uni.removeStorageSync(ACCESS_TOKEN_KEY);
  uni.removeStorageSync(USER_INFO_KEY);
};
