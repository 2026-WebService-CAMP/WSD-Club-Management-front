import { ApiError } from '../client.js';

/** 실제 네트워크처럼 약간 지연시키고, 원본이 바뀌지 않도록 복사해 반환 */
export const reply = (data) =>
  new Promise((resolve) => setTimeout(() => resolve(data === null ? null : structuredClone(data)), 180));

export const fail = (status, code, message) =>
  new Promise((_, reject) => setTimeout(() => reject(new ApiError(status, code, message)), 180));

export function paginate(items, page, size) {
  return {
    content: items.slice(page * size, page * size + size),
    number: page,
    totalElements: items.length,
    totalPages: Math.ceil(items.length / size),
  };
}

export const nextId = (items) => items.reduce((max, item) => Math.max(max, item.id), 0) + 1;
