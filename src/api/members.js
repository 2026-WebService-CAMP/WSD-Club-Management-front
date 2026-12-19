import { query, request, toPage } from './client.js';

export const membersApi = {
  list: async ({ name, department, page = 0, size = 10, sort } = {}) =>
    toPage(await request(`/members${query({ name, department, page, size, sort })}`)),
  create: (body) => request('/members', { method: 'POST', body }),
  update: (id, body) => request(`/members/${id}`, { method: 'PUT', body }),
  changeRole: (member) => request(`/members/${member.id}/role`, {
    method: 'PATCH', body: { clubAdmin: !member.clubAdmin, email: member.email },
  }),
  remove: (id) => request(`/members/${id}`, { method: 'DELETE' }),
};
