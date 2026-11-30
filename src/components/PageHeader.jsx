import { isReal } from '../api/config.js';

const LABEL = { members: '회원', activities: '활동', attendances: '출석', attachments: '파일' };

export default function PageHeader({ eyebrow, title, areas = [], children }) {
  const mocked = areas.filter((area) => !isReal(area)).map((area) => LABEL[area]);
  return (
    <header className="page-header">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        {mocked.length > 0 && (
          <p className="mock-note">가짜 데이터 · {mocked.join(', ')} (새로고침하면 초기화)</p>
        )}
      </div>
      {children && <div className="page-actions">{children}</div>}
    </header>
  );
}
