import { query, request, toPage } from './client.js';
import { isReal } from './config.js';
import { mockAttendances } from './mock/attendances.js';

const realAttendances = {
  list: async (activityId, { page = 0, size = 100 } = {}) =>
    toPage(await request(`/activities/${activityId}/attendances${query({ page, size })}`)),
  create: (activityId, body) => request(`/activities/${activityId}/attendances`, { method: 'POST', body }),
  update: (id, body) => request(`/attendances/${id}`, { method: 'PUT', body }),
  remove: (id) => request(`/attendances/${id}`, { method: 'DELETE' }),
};

export const attendancesApi = isReal('attendances') ? realAttendances : mockAttendances;
