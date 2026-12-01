import { useState } from 'react';
import { Link } from 'react-router-dom';
import { attendancesApi } from '../api/attendances.js';
import { fetchAll } from '../api/client.js';
import { membersApi } from '../api/members.js';
import { Empty, ErrorState, Loading } from '../components/States.jsx';
import { useToast } from '../components/Toast.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { ATTENDANCE_STATUSES } from '../lib/constants.js';

async function loadSheet(activityId) {
  const [members, records] = await Promise.all([
    fetchAll((page, size) => membersApi.list({ page, size, sort: 'name,asc' })),
    fetchAll((page, size) => attendancesApi.list(activityId, { page, size })),
  ]);
  return { members, byMember: Object.fromEntries(records.map((r) => [r.memberId, r])) };
}

export default function AttendancePanel({ activityId, readOnly = false }) {
  const toast = useToast();
  const { data, error, loading, reload } = useAsync(() => loadSheet(activityId), [activityId]);
  const [changes, setChanges] = useState({}); // memberId → 저장된 기록(null이면 미체크)
  const [saving, setSaving] = useState({});
  const [filter, setFilter] = useState('전체');

  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (loading || !data) return <Loading />;
  if (data.members.length === 0) {
    return (
      <Empty title="등록된 회원이 없습니다">
        {!readOnly && <Link to="/members" className="btn btn-line">회원 등록하러 가기</Link>}
      </Empty>
    );
  }

  const recordOf = (memberId) => (memberId in changes ? changes[memberId] : data.byMember[memberId]);
  const statusOf = (memberId) => recordOf(memberId)?.status ?? '미체크';

  // 기록이 없으면 POST, 있으면 PUT. 같은 상태를 다시 누르면 DELETE(미체크로 되돌림).
  async function choose(member, status) {
    const record = recordOf(member.id);
    setSaving((prev) => ({ ...prev, [member.id]: true }));
    try {
      let next = null;
      if (!record) next = await attendancesApi.create(activityId, { memberId: member.id, status });
      else if (record.status !== status) next = await attendancesApi.update(record.id, { status });
      else await attendancesApi.remove(record.id);
      setChanges((prev) => ({ ...prev, [member.id]: next }));
    } catch (e) {
      toast(`${member.name}: ${e.message}`);
      if (e.status === 409 || e.status === 404) {
        setChanges({});
        reload();
      }
    } finally {
      setSaving((prev) => ({ ...prev, [member.id]: false }));
    }
  }

  const tabs = ['전체', ...ATTENDANCE_STATUSES, '미체크'];
  const count = (tab) => (tab === '전체' ? data.members.length : data.members.filter((m) => statusOf(m.id) === tab).length);
  const visible = data.members.filter((m) => filter === '전체' || statusOf(m.id) === filter);

  return (
    <section aria-label="출석">
      <div className="tally">
        {tabs.map((tab) => (
          <button key={tab} type="button" className="tally-item" aria-pressed={filter === tab} onClick={() => setFilter(tab)}>
            <span>{tab}</span>
            <b>{count(tab)}</b>
          </button>
        ))}
      </div>
      <p className="hint">
        {readOnly
          ? '출석 현황 열람 전용입니다. 출석 체크는 운영진이 합니다.'
          : '상태를 누르면 바로 저장됩니다. 선택된 상태를 다시 누르면 미체크로 돌아갑니다.'}
      </p>
      {visible.length === 0 ? (
        <Empty title={`${filter} 상태인 회원이 없습니다`} />
      ) : (
        <ul className="roster">
          {visible.map((member) => (
            <li key={member.id}>
              <div className="who">
                <strong>{member.name}</strong>
                <span>{readOnly ? member.department : `${member.studentNumber} · ${member.department}`}</span>
              </div>
              {readOnly ? (
                <span className="status-chip" data-status={statusOf(member.id)}>{statusOf(member.id)}</span>
              ) : (
              <div className="segment" role="group" aria-label={`${member.name} 출석 상태`}>
                {ATTENDANCE_STATUSES.map((status) => (
                  <button
                    key={status}
                    type="button"
                    data-status={status}
                    aria-pressed={statusOf(member.id) === status}
                    disabled={saving[member.id]}
                    onClick={() => choose(member, status)}
                  >
                    {status}
                  </button>
                ))}
              </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
