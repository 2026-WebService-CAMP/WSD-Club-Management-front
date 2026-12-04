import { request, requestBlob } from './client.js';

export const attachmentsApi = {
  list: (activityId) => request(`/activities/${activityId}/attachments`),
  upload: (activityId, files) => {
    const form = new FormData();
    files.forEach((file) => form.append('files', file)); // 서버의 @RequestParam("files")
    return request(`/activities/${activityId}/attachments`, { method: 'POST', body: form });
  },
  download: (id) => requestBlob(`/attachments/${id}/download`),
  remove: (id) => request(`/attachments/${id}`, { method: 'DELETE' }),
};
