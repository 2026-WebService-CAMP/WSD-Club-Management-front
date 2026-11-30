import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { activitiesApi } from '../api/activities.js';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import Dialog from '../components/Dialog.jsx';
import { RecordForm } from '../components/Form.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { ErrorState, Loading } from '../components/States.jsx';
import { useToast } from '../components/Toast.jsx';
import { activityFields, toActivityRequest } from '../features/activityFields.js';
import AttendancePanel from '../features/AttendancePanel.jsx';
import FilePanel from '../features/FilePanel.jsx';
import ReportPanel from '../features/ReportPanel.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { formatDate } from '../lib/format.js';

const TABS = ['출석', '보고서', '첨부파일'];

export default function ActivityDetailPage() {
  const { activityId } = useParams();
  // 활동이 바뀌면 탭·입력 상태를 새로 시작한다.
  return <ActivityDetail key={activityId} id={Number(activityId)} />;
}

function ActivityDetail({ id }) {
  const toast = useToast();
  const navigate = useNavigate();
  const { data: activity, error, reload } = useAsync(() => activitiesApi.get(id), [id]);
  const [tab, setTab] = useState(TABS[0]);
  const [reportDraft, setReportDraft] = useState(null); // 탭을 옮겨도 작성 중인 글 유지
  const [editing, setEditing] = useState(false);
  const [removing, setRemoving] = useState(false);

  if (error) {
    return (
      <>
        <Link to="/activities" className="btn-text">← 활동 목록</Link>
        <ErrorState error={error} onRetry={reload} />
      </>
    );
  }
  if (!activity) return <Loading />;

  async function save(body) {
    const latest = await activitiesApi.get(id);
    await activitiesApi.update(id, toActivityRequest(latest, body));
    await reload();
    setEditing(false);
    toast('활동을 수정했습니다.');
  }

  async function remove() {
    await activitiesApi.remove(id);
    toast('활동을 삭제했습니다.');
    navigate('/activities');
  }

  return (
    <>
      <Link to="/activities" className="btn-text back">← 활동 목록</Link>
      <PageHeader eyebrow={formatDate(activity.activityDate)} title={activity.title}
        areas={['activities', 'attendances', 'attachments']}>
        <button type="button" className="btn btn-line" onClick={() => setEditing(true)}>수정</button>
        <button type="button" className="btn btn-line" onClick={() => setRemoving(true)}>삭제</button>
      </PageHeader>

      <dl className="facts">
        <div><dt>장소</dt><dd>{activity.location || '장소 미정'}</dd></div>
        <div><dt>내용</dt><dd>{activity.description || '내용이 없습니다.'}</dd></div>
      </dl>

      <div className="tabs" role="tablist" aria-label="활동 관리">
        {TABS.map((name) => (
          <button key={name} type="button" role="tab" aria-selected={tab === name} onClick={() => setTab(name)}>{name}</button>
        ))}
      </div>
      <div role="tabpanel" aria-label={tab}>
        {tab === '출석' && <AttendancePanel activityId={id} />}
        {tab === '보고서' && <ReportPanel activity={activity} draft={reportDraft} onDraftChange={setReportDraft} onSaved={reload} />}
        {tab === '첨부파일' && <FilePanel activityId={id} />}
      </div>

      {editing && (
        <Dialog title="활동 수정" onClose={() => setEditing(false)}>
          <RecordForm initial={activity} fields={activityFields} submitLabel="저장" onSubmit={save} onCancel={() => setEditing(false)} />
        </Dialog>
      )}
      {removing && (
        <ConfirmDialog title="활동 삭제" message={`‘${activity.title}’ 활동을 삭제할까요?`} onConfirm={remove} onClose={() => setRemoving(false)} />
      )}
    </>
  );
}
