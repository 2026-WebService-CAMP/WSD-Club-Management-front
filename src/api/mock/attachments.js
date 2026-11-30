import { fail, nextId, reply } from './utils.js';

// 파일 본문은 메모리에만 보관한다. 새로고침하면 사라진다.
let files = [];

export const mockAttachments = {
  list: (activityId) =>
    reply(files.filter((f) => f.activityId === activityId).map(({ blob, activityId: _, ...meta }) => meta)),
  upload: (activityId, selected) => {
    const added = [];
    selected.forEach((file) => {
      const item = {
        id: nextId(files),
        activityId,
        originalFilename: file.name,
        contentType: file.type || 'application/octet-stream',
        fileSize: file.size,
        blob: file,
      };
      files = [...files, item];
      added.push({ id: item.id, originalFilename: item.originalFilename, contentType: item.contentType, fileSize: item.fileSize });
    });
    return reply(added);
  },
  download: (id) => {
    const found = files.find((f) => f.id === id);
    return found ? Promise.resolve(found.blob) : fail(404, 'ATTACHMENT_NOT_FOUND', '파일을 찾을 수 없습니다.');
  },
};
