import { fail, nextId, paginate, reply } from './utils.js';

// 전부 가상의 데이터
const departments = ['AI컴퓨터전자공학부', '경영경제학부', '콘텐츠융합디자인학부', '상담심리사회복지학부'];
let members = Array.from({ length: 14 }, (_, i) => ({
  id: i + 1,
  studentNumber: String(99900001 + i),
  name: `테스트회원 ${String(i + 1).padStart(2, '0')}`,
  department: departments[i % departments.length],
  email: `member${i + 1}@example.com`,
  phoneNumber: `010-0000-${String(i + 1).padStart(4, '0')}`,
}));

const duplicated = (studentNumber, id) => members.some((m) => m.studentNumber === studentNumber && m.id !== id);

export const mockMembers = {
  list: ({ name = '', department = '', page = 0, size = 10 } = {}) => {
    const found = members.filter((m) => m.name.includes(name) && (!department || m.department === department));
    return reply(paginate(found, page, size));
  },
  create: (body) => {
    if (duplicated(body.studentNumber)) return fail(409, 'DUPLICATE_STUDENT_NUMBER', '이미 사용 중인 학번입니다.');
    const member = { ...body, id: nextId(members) };
    members = [...members, member];
    return reply(member);
  },
  update: (id, body) => {
    if (!members.some((m) => m.id === id)) return fail(404, 'MEMBER_NOT_FOUND', '회원을 찾을 수 없습니다.');
    if (duplicated(body.studentNumber, id)) return fail(409, 'DUPLICATE_STUDENT_NUMBER', '이미 사용 중인 학번입니다.');
    members = members.map((m) => (m.id === id ? { ...body, id } : m));
    return reply({ ...body, id });
  },
  remove: (id) => {
    members = members.filter((m) => m.id !== id);
    return reply(null);
  },
};
