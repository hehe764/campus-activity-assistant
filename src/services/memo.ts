import { invalidateRequestCache, request } from "./http";
import type { MemoItem } from "../types/memo";

const invalidateMemoCache = (id?: string) => {
  invalidateRequestCache("/memos");
  if (id) {
    invalidateRequestCache(`/memos/${id}`);
  }
};

export const getMemoList = async (options: { skipCache?: boolean } = {}) => {
  const data = await request<{ list: MemoItem[] }>({
    url: "/memos",
    authRequired: true,
    cacheTtl: 8000,
    skipCache: options.skipCache,
  });

  return data.list;
};

export const getMemoDetail = async (id: string, options: { skipCache?: boolean } = {}) => {
  return request<MemoItem>({
    url: `/memos/${id}`,
    authRequired: true,
    cacheTtl: 8000,
    skipCache: options.skipCache,
  });
};

export const createMemo = async (payload: { title: string; content: string }) => {
  const result = await request<MemoItem>({
    url: "/memos",
    method: "POST",
    data: payload,
    authRequired: true,
  });

  invalidateMemoCache();
  return result;
};

export const updateMemo = async (id: string, payload: { title: string; content: string }) => {
  const result = await request<MemoItem>({
    url: `/memos/${id}`,
    method: "PUT",
    data: payload,
    authRequired: true,
  });

  invalidateMemoCache(id);
  return result;
};

export const saveMemo = async (payload: { id?: string; title: string; content: string }) => {
  if (payload.id) {
    return updateMemo(payload.id, {
      title: payload.title,
      content: payload.content,
    });
  }

  return createMemo({
    title: payload.title,
    content: payload.content,
  });
};

export const deleteMemo = async (id: string) => {
  const result = await request<null>({
    url: `/memos/${id}`,
    method: "DELETE",
    authRequired: true,
  });

  invalidateMemoCache(id);
  return result;
};
