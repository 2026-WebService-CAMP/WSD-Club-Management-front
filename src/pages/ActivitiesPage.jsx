import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { activitiesApi } from '../api/activities.js';
import Dialog from '../components/Dialog.jsx';
import { RecordForm } from '../components/Form.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Pagination from '../components/Pagination.jsx';
import SearchBar from '../components/SearchBar.jsx';
import { Empty, ErrorState, Loading } from '../components/States.jsx';
import { useToast } from '../components/Toast.jsx';
import ActivityCard from '../features/ActivityCard.jsx';
import { activityFields, toActivityRequest } from '../features/activityFields.js';
import { useAsync } from '../hooks/useAsync.js';
import { useAuth } from '../auth/AuthContext.jsx';

export default function ActivitiesPage() {
  const toast = useToast();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState({ title: '', page: 0 });
  const { data, error, loading, reload } = useAsync(() => activitiesApi.list(search), [search]);
  // 대시보드의 "활동 등록"(?new=1)으로 들어오면 등록 창을 바로 연다. (운영진만)
  const [creating, setCreating] = useState(() => isAdmin && params.get('new') === '1');
  const closeCreator = () => {
    setCreating(false);
    if (params.has('new')) setParams({}, { replace: true });
  };

  async function create(body) {
    const created = await activitiesApi.create(toActivityRequest({ reportContent: '' }, body));
    toast('활동을 등록했습니다.');
    navigate(`/activities/${created.id}`);
  }

  return (
    <>
      <PageHeader eyebrow="Activities" title="활동" areas={['activities']}>
        {isAdmin && <button type="button" className="btn btn-solid" onClick={() => setCreating(true)}>활동 등록</button>}
      </PageHeader>
      {!isAdmin && <p className="readonly-note">활동을 누르면 보고서를 미리 볼 수 있습니다.</p>}
      <SearchBar
        onSearch={(form) => setSearch({ page: 0, title: form.get('title').trim() })}
        onReset={() => setSearch({ page: 0, title: '' })}
      >
        <input name="title" aria-label="제목 검색" placeholder="활동 제목" />
      </SearchBar>

      {error ? <ErrorState error={error} onRetry={reload} /> : !data || loading ? <Loading /> : data.content.length === 0 ? (
        <Empty title="조건에 맞는 활동이 없습니다" />
      ) : (
        <>
          <p className="result-count">총 <b>{data.totalElements}</b>건</p>
          <div className="plates">
            {data.content.map((a) => <ActivityCard key={a.id} activity={a} />)}
          </div>
          <Pagination page={data.number} totalPages={data.totalPages} onChange={(page) => setSearch((s) => ({ ...s, page }))} />
        </>
      )}

      {isAdmin && creating && (
        <Dialog title="활동 등록" onClose={closeCreator}>
          <RecordForm fields={activityFields} submitLabel="등록" onSubmit={create} onCancel={closeCreator} />
        </Dialog>
      )}
    </>
  );
}
