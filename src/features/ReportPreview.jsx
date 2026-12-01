import { formatDate } from '../lib/format.js';

/** 보고서 본문을 읽기 좋은 문서 형태로 보여 준다. (회원 열람, 운영진 미리보기 공용) */
export default function ReportPreview({ activity, content }) {
  const text = (content ?? activity.reportContent ?? '').trim();
  // 빈 줄을 기준으로 문단을 나누고, 문단 안의 줄바꿈은 그대로 둔다.
  const paragraphs = text ? text.split(/\n\s*\n/) : [];

  return (
    <article className="report-sheet" aria-label={`${activity.title} 활동 보고서`}>
      <header className="report-sheet-head">
        <p className="report-sheet-eyebrow">Activity Report</p>
        <h2>{activity.title}</h2>
        <dl className="report-sheet-meta">
          <div><dt>일시</dt><dd>{formatDate(activity.activityDate)}</dd></div>
          <div><dt>장소</dt><dd>{activity.location || '장소 미정'}</dd></div>
        </dl>
      </header>
      {paragraphs.length > 0 ? (
        <div className="report-sheet-body">
          {paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
        </div>
      ) : (
        <p className="report-sheet-empty">아직 작성된 보고서가 없습니다.</p>
      )}
    </article>
  );
}
