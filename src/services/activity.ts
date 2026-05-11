import { invalidateRequestCache, request } from "./http";
import type { PagedResult } from "./http";
import type { Activity, ActivityCategory } from "../types/activity";

export const activityCategories: ActivityCategory[] = ["全部", "讲座", "比赛", "社团"];

const invalidateActivityCache = () => {
  invalidateRequestCache("/activities");
  invalidateRequestCache("/users/me/favorites");
  invalidateRequestCache("/users/me/recent-activities");
};

interface ServiceRequestOptions {
  skipCache?: boolean;
}

export const getActivityList = async (
  category: ActivityCategory = "全部",
  options: ServiceRequestOptions = {},
) => {
  const query = category === "全部" ? "" : `?category=${encodeURIComponent(category)}`;
  const data = await request<PagedResult<Activity>>({
    url: `/activities${query}`,
    cacheTtl: 20000,
    skipCache: options.skipCache,
  });

  return data.list;
};

export const getFeaturedActivity = async (options: ServiceRequestOptions = {}) => {
  return request<Activity>({
    url: "/activities/featured",
    cacheTtl: 20000,
    skipCache: options.skipCache,
  });
};

export const getActivityDetail = async (id: string, options: ServiceRequestOptions = {}) => {
  return request<Activity>({
    url: `/activities/${id}`,
    cacheTtl: 15000,
    skipCache: options.skipCache,
  });
};

export const favoriteActivity = async (id: string) => {
  const result = await request<{ activityId: string; isFavorite: boolean }>({
    url: `/activities/${id}/favorite`,
    method: "POST",
    authRequired: true,
  });

  invalidateActivityCache();
  return result;
};

export const unfavoriteActivity = async (id: string) => {
  const result = await request<{ activityId: string; isFavorite: boolean }>({
    url: `/activities/${id}/favorite`,
    method: "DELETE",
    authRequired: true,
  });

  invalidateActivityCache();
  return result;
};

export const toggleFavorite = async (id: string, isFavorite: boolean) => {
  return isFavorite ? unfavoriteActivity(id) : favoriteActivity(id);
};

export const getFavoriteActivities = async (options: ServiceRequestOptions = {}) => {
  const data = await request<PagedResult<Activity>>({
    url: "/users/me/favorites",
    authRequired: true,
    cacheTtl: 8000,
    skipCache: options.skipCache,
  });

  return data.list;
};

export const clearFavoriteActivities = async () => {
  const result = await request<null>({
    url: "/users/me/favorites",
    method: "DELETE",
    authRequired: true,
  });

  invalidateRequestCache("/users/me/favorites");
  invalidateRequestCache("/activities");
  return result;
};

export const markActivityViewed = async (activityId: string) => {
  const result = await request<null>({
    url: "/users/me/recent-activities",
    method: "POST",
    data: { activityId },
    authRequired: true,
  });

  invalidateRequestCache("/users/me/recent-activities");
  return result;
};

export const getRecentActivities = async (options: ServiceRequestOptions = {}) => {
  const data = await request<{ list: Activity[] }>({
    url: "/users/me/recent-activities",
    authRequired: true,
    cacheTtl: 8000,
    skipCache: options.skipCache,
  });

  return data.list;
};

export const clearRecentActivities = async () => {
  const result = await request<null>({
    url: "/users/me/recent-activities",
    method: "DELETE",
    authRequired: true,
  });

  invalidateRequestCache("/users/me/recent-activities");
  return result;
};
