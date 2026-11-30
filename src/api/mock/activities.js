import { fail, nextId, paginate, reply } from './utils.js';

let activities = [
  { id: 1, title: '개강 총회', description: '학기 운영 계획과 역할을 공유합니다.', activityDate: '2026-09-04', location: '느헤미야홀 201호', reportContent: '학기 일정과 담당 역할을 확정했습니다.' },
  { id: 2, title: 'React 입문 스터디', description: '컴포넌트와 state를 실습합니다.', activityDate: '2026-09-18', location: '뉴턴홀 308호', reportContent: '' },
  { id: 3, title: '가을 MT', description: '1박 2일 친목 활동', activityDate: '2026-10-09', location: '경주', reportContent: '' },
  { id: 4, title: 'API 설계 워크숍', description: 'REST 설계와 DTO를 함께 검토합니다.', activityDate: '2026-11-06', location: '오석관 101호', reportContent: '' },
  { id: 5, title: '프로젝트 중간 발표', description: '팀별 진행 상황 발표', activityDate: '2026-11-27', location: '느헤미야홀 201호', reportContent: '' },
  { id: 6, title: '종강 총회', description: '학기 활동 회고', activityDate: '2026-12-11', location: '', reportContent: '' },
];

const byDateDesc = (a, b) => (b.activityDate || '').localeCompare(a.activityDate || '');
const notFound = () => fail(404, 'ACTIVITY_NOT_FOUND', '활동을 찾을 수 없습니다.');

export const mockActivities = {
  list: ({ title = '', page = 0, size = 9 } = {}) =>
    reply(paginate(activities.filter((a) => a.title.includes(title)).sort(byDateDesc), page, size)),
  get: (id) => {
    const found = activities.find((a) => a.id === id);
    return found ? reply(found) : notFound();
  },
  create: (body) => {
    const activity = { ...body, id: nextId(activities) };
    activities = [...activities, activity];
    return reply(activity);
  },
  update: (id, body) => {
    if (!activities.some((a) => a.id === id)) return notFound();
    activities = activities.map((a) => (a.id === id ? { ...body, id } : a));
    return reply({ ...body, id });
  },
  remove: (id) => {
    activities = activities.filter((a) => a.id !== id);
    return reply(null);
  },
};
