import { query, request, toPage } from './client.js';
import { isReal } from './config.js';
import { mockMembers } from './mock/members.js';

const realMembers = {
  list: async ({ name, department, page = 0, size = 10, sort } = {}) =>
    toPage(await request(`/members${query({ name, department, page, size, sort })}`)),
  create: (body) => request('/members', { method: 'POST', body }),
  update: (id, body) => request(`/members/${id}`, { method: 'PUT', body }),
  remove: (id) => request(`/members/${id}`, { method: 'DELETE' }),
};

export const membersApi = isReal('members') ? realMembers : mockMembers;
