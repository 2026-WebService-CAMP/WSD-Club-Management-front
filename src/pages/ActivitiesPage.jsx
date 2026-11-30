import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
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

export default function ActivitiesPage() {
  const toast = useToast();
  const navigate = useNavigate();
  const [search, setSearch] = useState({ title: '', page: 0 });
  const { data, error, loading, reload } = useAsync(() => activitiesApi.list(search), [search]);
  const [creating, setCreating] = useState(false);

  async function create(body) {
    const created = await activitiesApi.create(toActivityRequest({ reportContent: '' }, body));
    toast('활동을 등록했습니다.');
    navigate(`/activities/${created.id}`);
  }

  return (
    <>
      <PageHeader eyebrow="Activities" title="활동" areas={['activities']}>
        <button type="button" className="btn btn-solid" onClick={() => setCreating(true)}>활동 등록</button>
      </PageHeader>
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

      {creating && (
        <Dialog title="활동 등록" onClose={() => setCreating(false)}>
          <RecordForm fields={activityFields} submitLabel="등록" onSubmit={create} onCancel={() => setCreating(false)} />
        </Dialog>
      )}
    </>
  );
}
