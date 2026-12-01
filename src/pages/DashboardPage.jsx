import { Link } from 'react-router-dom';
import { activitiesApi } from '../api/activities.js';
import { membersApi } from '../api/members.js';
import PageHeader from '../components/PageHeader.jsx';
import { Empty, ErrorState, Loading } from '../components/States.jsx';
import ActivityCard from '../features/ActivityCard.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { useAuth } from '../auth/AuthContext.jsx';

function Figure({ label, to, query }) {
  const { data, error, loading, reload } = query;
  return (
    <div className="figure">
      <Link to={to} className="figure-label">{label} <span aria-hidden="true">→</span></Link>
      {error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : (
        <strong className="figure-number">{loading && !data ? '··' : data.totalElements}</strong>
      )}
    </div>
  );
}

export default function DashboardPage() {
  // 한쪽 API가 실패해도 다른 영역은 보이도록 따로 조회한다.
  const members = useAsync(() => membersApi.list({ size: 1 }), []);
  const activities = useAsync(() => activitiesApi.list({ size: 4 }), []);
  const { isAdmin } = useAuth();

  return (
    <>
      <PageHeader eyebrow={isAdmin ? 'Manager · Overview' : 'Member · Overview'} title="동아리의 오늘" areas={['members', 'activities']}>
        {isAdmin && (
          <>
            <Link to="/activities?new=1" className="btn btn-solid">+ 활동 등록</Link>
            <Link to="/members?new=1" className="btn btn-line">+ 회원 등록</Link>
          </>
        )}
      </PageHeader>
      <div className="figures">
        <Figure label="전체 회원" to="/members" query={members} />
        <Figure label="전체 활동" to="/activities" query={activities} />
      </div>
      <section>
        <div className="section-head">
          <h2>최근 활동</h2>
          <Link to="/activities" className="btn-text">모두 보기</Link>
        </div>
        {activities.error ? (
          <ErrorState error={activities.error} onRetry={activities.reload} />
        ) : !activities.data ? <Loading /> : activities.data.content.length === 0 ? (
          <Empty title="등록된 활동이 없습니다" />
        ) : (
          <div className="plates plates-row">
            {activities.data.content.map((a) => <ActivityCard key={a.id} activity={a} />)}
          </div>
        )}
      </section>
    </>
  );
}
