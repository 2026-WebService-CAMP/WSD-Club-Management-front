import { query, request, toPage } from './client.js';
import { isReal } from './config.js';
import { mockActivities } from './mock/activities.js';

const realActivities = {
  list: async ({ title, page = 0, size = 9, sort = 'activityDate,desc' } = {}) =>
    toPage(await request(`/activities${query({ title, page, size, sort })}`)),
  get: (id) => request(`/activities/${id}`),
  create: (body) => request('/activities', { method: 'POST', body }),
  update: (id, body) => request(`/activities/${id}`, { method: 'PUT', body }), // 전체 필드 전송
  remove: (id) => request(`/activities/${id}`, { method: 'DELETE' }),
};

export const activitiesApi = isReal('activities') ? realActivities : mockActivities;
