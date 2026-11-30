import { useState } from 'react';
import { membersApi } from '../api/members.js';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import Dialog from '../components/Dialog.jsx';
import { RecordForm } from '../components/Form.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Pagination from '../components/Pagination.jsx';
import SearchBar from '../components/SearchBar.jsx';
import { Empty, ErrorState, Loading } from '../components/States.jsx';
import { useToast } from '../components/Toast.jsx';
import { memberFields } from '../features/memberFields.js';
import { useAsync } from '../hooks/useAsync.js';

export default function MembersPage() {
  const toast = useToast();
  const [search, setSearch] = useState({ name: '', department: '', sort: 'name,asc', page: 0 });
  const { data, error, loading, reload } = useAsync(() => membersApi.list(search), [search]);
  const [editing, setEditing] = useState(null); // {} = 새 회원, member = 수정
  const [removing, setRemoving] = useState(null);

  async function save(body) {
    if (editing.id) await membersApi.update(editing.id, body);
    else await membersApi.create(body);
    toast(editing.id ? '회원 정보를 수정했습니다.' : '회원을 등록했습니다.');
    setEditing(null);
    reload();
  }

  async function remove() {
    await membersApi.remove(removing.id);
    toast('회원을 삭제했습니다.');
    // 마지막 항목을 지우면 이전 페이지로 이동
    if (data.content.length === 1 && search.page > 0) setSearch((s) => ({ ...s, page: s.page - 1 }));
    else reload();
  }

  return (
    <>
      <PageHeader eyebrow="Members" title="회원" areas={['members']}>
        <button type="button" className="btn btn-solid" onClick={() => setEditing({})}>회원 등록</button>
      </PageHeader>

      <SearchBar
        onSearch={(form) => setSearch((s) => ({
          ...s, page: 0, name: form.get('name').trim(), department: form.get('department').trim(),
        }))}
        onReset={() => setSearch((s) => ({ ...s, page: 0, name: '', department: '' }))}
      >
        <input name="name" aria-label="이름 검색" placeholder="이름 (일부 입력 가능)" />
        <input name="department" aria-label="학부 검색" placeholder="학부 (정확한 이름)" />
        <select aria-label="정렬" value={search.sort} onChange={(e) => setSearch((s) => ({ ...s, page: 0, sort: e.target.value }))}>
          <option value="name,asc">이름순</option>
          <option value="studentNumber,asc">학번순</option>
          <option value="id,desc">최근 등록순</option>
        </select>
      </SearchBar>

      {error ? <ErrorState error={error} onRetry={reload} /> : !data || loading ? <Loading /> : data.content.length === 0 ? (
        <Empty title="조건에 맞는 회원이 없습니다" />
      ) : (
        <>
          <p className="result-count">총 <b>{data.totalElements}</b>명</p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>이름</th><th>학번</th><th>학부</th><th>연락처</th><th><span className="sr-only">관리</span></th></tr>
              </thead>
              <tbody>
                {data.content.map((m) => (
                  <tr key={m.id}>
                    <td data-label="이름"><strong>{m.name}</strong></td>
                    <td data-label="학번" className="num">{m.studentNumber}</td>
                    <td data-label="학부">{m.department}</td>
                    <td data-label="연락처">{m.email || '-'}<small>{m.phoneNumber}</small></td>
                    <td className="row-actions">
                      <button type="button" className="btn-text" onClick={() => setEditing(m)}>수정</button>
                      <button type="button" className="btn-text" onClick={() => setRemoving(m)}>삭제</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={data.number} totalPages={data.totalPages} onChange={(page) => setSearch((s) => ({ ...s, page }))} />
        </>
      )}

      {editing && (
        <Dialog title={editing.id ? '회원 수정' : '회원 등록'} onClose={() => setEditing(null)}>
          <RecordForm initial={editing} fields={memberFields} submitLabel="저장" onSubmit={save} onCancel={() => setEditing(null)} />
        </Dialog>
      )}
      {removing && (
        <ConfirmDialog title="회원 삭제" message={`${removing.name} (${removing.studentNumber}) 회원을 삭제할까요?`}
          onConfirm={remove} onClose={() => setRemoving(null)} />
      )}
    </>
  );
}
