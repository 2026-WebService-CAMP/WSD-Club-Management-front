import { isReal } from '../config.js';
import { fail, nextId, paginate, reply } from './utils.js';

// 실제 회원 API를 쓸 때는 가짜 회원 기준의 초기 기록을 넣지 않는다.
let records = isReal('members')
  ? []
  : ['출석', '출석', '지각', '결석', '출석', '공결'].map((status, i) => ({ id: i + 1, activityId: 5, memberId: i + 1, status }));

const notFound = () => fail(404, 'ATTENDANCE_NOT_FOUND', '출석 기록을 찾을 수 없습니다.');

export const mockAttendances = {
  list: (activityId, { page = 0, size = 100 } = {}) =>
    reply(paginate(records.filter((r) => r.activityId === activityId), page, size)),
  create: (activityId, { memberId, status }) => {
    if (records.some((r) => r.activityId === activityId && r.memberId === memberId)) {
      return fail(409, 'ATTENDANCE_ALREADY_EXISTS', '해당 회원의 활동 출석 기록이 이미 존재합니다.');
    }
    const record = { id: nextId(records), activityId, memberId, status };
    records = [...records, record];
    return reply(record);
  },
  update: (id, { status }) => {
    const found = records.find((r) => r.id === id);
    if (!found) return notFound();
    records = records.map((r) => (r.id === id ? { ...r, status } : r));
    return reply({ ...found, status });
  },
  remove: (id) => {
    if (!records.some((r) => r.id === id)) return notFound();
    records = records.filter((r) => r.id !== id);
    return reply(null);
  },
};
