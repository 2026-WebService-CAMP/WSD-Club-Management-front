// 실행 중인 백엔드의 회원 API가 프론트엔드가 기대하는 대로 응답하는지 확인한다.
// 사용법: npm run check:api                (백엔드 직접: http://localhost:8080)
//         BASE_URL=http://localhost:5173 npm run check:api   (Vite 프록시 경유)
// 임시 회원 1명을 만들고 마지막에 삭제한다.
const base = process.env.BASE_URL || 'http://localhost:8080';
const studentNumber = `CHECK-${Date.now()}`;
const body = { studentNumber, name: '연동확인', department: '테스트학부', email: 'check@example.com', phoneNumber: '' };
let failed = 0;
let createdId = null;

async function call(method, path, payload) {
  const response = await fetch(`${base}/api${path}`, {
    method,
    headers: payload ? { 'Content-Type': 'application/json' } : {},
    body: payload ? JSON.stringify(payload) : undefined,
  });
  const text = await response.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  return { status: response.status, data };
}

function expect(label, ok, detail) {
  if (!ok) failed += 1;
  console.log(`${ok ? '통과' : '실패'}  ${label}${ok ? '' : `  → ${JSON.stringify(detail)}`}`);
}

try {
  const list = await call('GET', '/members?size=1&sort=name,asc');
  const meta = list.data?.page ?? list.data;
  expect('목록 200, Page 형태', list.status === 200 && Array.isArray(list.data?.content) && typeof meta?.totalElements === 'number', list);

  const created = await call('POST', '/members', body);
  createdId = created.data?.id ?? null;
  expect('등록 201', created.status === 201 && createdId !== null, created);

  const found = await call('GET', `/members?name=${encodeURIComponent('연동확인')}&department=${encodeURIComponent('테스트학부')}`);
  expect('이름·학부 검색', found.data?.content?.some((m) => m.id === createdId), found);

  const duplicate = await call('POST', '/members', body);
  expect('중복 학번 409', duplicate.status === 409 && duplicate.data?.code === 'DUPLICATE_STUDENT_NUMBER', duplicate);

  const invalid = await call('POST', '/members', { ...body, name: '' });
  expect('빈 이름 400', invalid.status === 400 && invalid.data?.code === 'VALIDATION_ERROR', invalid);

  const updated = await call('PUT', `/members/${createdId}`, { ...body, name: '연동확인수정' });
  expect('수정 200', updated.status === 200 && updated.data?.name === '연동확인수정', updated);

  const removed = await call('DELETE', `/members/${createdId}`);
  expect('삭제 204', removed.status === 204, removed);

  const missing = await call('GET', `/members/${createdId}`);
  expect('삭제 후 404', missing.status === 404 && missing.data?.code === 'MEMBER_NOT_FOUND', missing);
  if (removed.status === 204) createdId = null;
} catch (error) {
  failed += 1;
  console.log(`실패  ${base} 에 연결할 수 없습니다: ${error.cause?.code ?? error.message}`);
} finally {
  if (createdId !== null) await call('DELETE', `/members/${createdId}`).catch(() => {});
}
console.log(failed ? `\n${failed}건 실패` : '\n모두 통과');
process.exitCode = failed ? 1 : 0;
